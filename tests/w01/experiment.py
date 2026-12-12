"""W01 research only. Run in tests/w01 with assertions enabled."""
import json, hashlib, subprocess, copy, math
from datetime import datetime
from pathlib import Path
from jsonschema import Draft202012Validator as Validator
if not __debug__: raise RuntimeError('assertions required')
def read(p): return json.loads(Path(p).read_bytes())
def save(p,x): Path(p).write_text(json.dumps(x,indent=2)+'\n')
def node(*args): return subprocess.check_output(['node',*args])
for p,h in read('inputs.json')['files'].items():
    assert hashlib.sha256(Path(p).read_bytes()).hexdigest()==h
assert node('compare.mjs')==Path('results.json').read_bytes()
subprocess.run(['python3','-B','verify.py'],check=True)
cfg=read('protocol.json')
days=cfg['horizons']
repos=cfg['repos']
def month(i): return f'{2025+i//12}-{i%12+1:02}'
def stamp(s): return datetime.fromisoformat(s.replace('Z','+00:00'))
def age(row):
    _,o,c=row
    return (stamp(c)-stamp(o)).total_seconds()/86400 if c else math.inf
data=[read(f'data/{i}.json')['months'] for i in range(6)]
assert len({(j,r[0]) for j,d in enumerate(data) for rows in d.values() for r in rows})==3780
assert all(len(rows)==30 for d in data for rows in d.values())
def unified(t):
    out=dict(arm='U',asOf=month(t),previous=month(t-1) if t else None,direction='forward',
        event='No recorded closure by age in days',source='GitHub issues',latest=month(t-4),
        earliest=month(t-9),rankBy='survivalAt60',recentMass=.5,basis='frequency',scenarios=[])
    for repo,d in zip(repos,data):
        groups=[list(map(age,d[month(t-4)])),[age(r) for k in range(t-9,t-4) for r in d[month(k)]]]
        links=[]
        parents=list(map(len,groups))
        prev=1
        for i,end in enumerate(days):
            hits=[sum(a>end for a in g) for g in groups]
            mass=sum(n/len(g) for n,g in zip(hits,groups))/2
            links.append(dict(id=f'{repo}/{i+1}',parent=links[-1]['id'] if links else repo,
                scenario=repo,when=[days[i-1] if i else 0,end],weight=mass/prev if prev else None,
                why='Blend cumulative frequencies before conditioning' if prev else 'No supported parent',
                sampleSize=parents,occurrences=hits))
            parents,prev=hits,mass
        out['scenarios'].append(dict(id=repo,links=links))
    return out
U=list(map(unified,range(12)))
save('unified.json',U)
# B oracle is separately executed using the frozen JS decoder and ranker.
B=json.loads(node('--input-type=module','-e',"""
import {forecast} from './compare.mjs'
import {loadData,months,rank} from './flow.mjs'
const data=loadData()
console.log(JSON.stringify(months.map((m,i)=>{
 const f=forecast(data,i)
 return [f.records.B,f.decoded.B,rank(f.priorities.B,6)]
})))
"""))
schema=read('flow.schema.json')
defs=copy.deepcopy(schema['$defs'])
u=defs['B']
p=u['properties']
p['arm']={'const':'U'}
p['basis']={'const':'frequency'}
u['required'].append('basis')
l=defs['evidenceLink']
q=l['properties']
q['scenario']=q['id']
q['sampleSize']=q.pop('latest')
q['occurrences']=q.pop('older')
del q['level'],q['fromOpening']
l['required']=list(q)
for key in 'impact cost duration dependencies alternatives tags assumptions stopReason'.split(): q[key]={}
u['$defs']=dict(weight=defs['weight'],evidenceLink=l)
u['$schema']=schema['$schema']
save('unified.schema.json',u)
validators={'B':Validator(schema),'U':Validator(u)}
Validator.check_schema(u)
def counts(x):
    if 'latest' in x: return list(zip(x['latest'],x['older']))
    return x['occurrences'],x['sampleSize']
def close(a,b): return a==b or (None not in (a,b) and abs(a-b)<=1e-12)
def semantic(r):
    t=int(r['asOf'][-2:])-1
    if not 0<=t<12 or [r[k] for k in ('asOf','previous','latest','earliest')]!=[month(t),month(t-1) if t else None,month(t-4),month(t-9)]: return False
    for repo,s in zip(repos,r['scenarios']):
        if s['id']!=repo:return False
        parent,prev,expected=repo,1,[30,150]
        for i,x in enumerate(s['links']):
            if (x['id']!=f'{repo}/{i+1}' or x['parent']!=parent or x.get('scenario',repo)!=repo
                or x.get('level',i+1)!=i+1 or x['when']!=[days[i-1] if i else 0,days[i]]):return False
            hits,n=counts(x)
            if list(n)!=list(expected) or any(a>b for a,b in zip(hits,n)):return False
            mass=(hits[0]/30+hits[1]/150)/2
            if not close(x['weight'],mass/prev if prev else None) or not close(x.get('fromOpening',mass),mass):return False
            parent,prev,expected=x['id'],mass,hits
    return True
def validate(r):
    ok=validators[r['arm']].is_valid(r)
    return [ok,ok and semantic(r)]
checks={}
for arm,records in [('B',[b[0] for b in B]),('U',U)]:
    assert all(validate(r)==[True,True] for r in records)
    tests={}
    for case in ['self','reverse','impossible','negative','range','missing','wrongWeight','missingParent','unknownWithSupport','zeroThenUnknown','zeroInsteadOfUnknown']:
        r=copy.deepcopy(records[0])
        links=r['scenarios'][0]['links']
        x=links[0]
        if case=='self':x['parent']=x['id']
        if case=='reverse':x['when'].reverse()
        if case=='impossible':x['latest' if arm=='B' else 'occurrences'][0]=31
        if case=='negative':x['latest' if arm=='B' else 'occurrences'][0]=-1
        if case=='range':x['weight']=1.1
        if case=='missing':del x['why']
        if case=='wrongWeight':x['weight']=.123
        if case=='missingParent':x['parent']='absent'
        if case=='unknownWithSupport':x['weight']=None
        if case.startswith('zero'):
            for i,y in enumerate(links):
                y['weight']=None if i else 0
                y['why']='No supported parent' if i else y['why']
                if arm=='B':y.update(latest=[0,0 if i else 30],older=[0,0 if i else 150],fromOpening=0)
                else:y.update(occurrences=[0,0],sampleSize=[0,0] if i else [30,150])
            if case=='zeroInsteadOfUnknown':links[1]['weight']=0
        tests[case]=validate(r)
        assert tests[case][1]==(case=='zeroThenUnknown')
    checks[arm]=tests
save('validation.json',checks)
def encode(a):
    return json.loads(subprocess.check_output(['node','-e',"""
const rows=JSON.parse(require('fs').readFileSync(0,'utf8'))
console.log(JSON.stringify(rows.map(x=>Buffer.byteLength(JSON.stringify(x)))))
"""],input=json.dumps(a).encode()))
sizes={k:encode(v) for k,v in [('B',[b[0] for b in B]),('U',U)]}
compact=copy.deepcopy(U)
for r in compact:
    for s in r['scenarios']:
        for x in s['links']: x['scenario']=repos.index(x['scenario'])
sizes['U_index_sensitivity']=encode(compact)
logs=[]
ranks=[]
last={}
loss=[[],[]]
captured=total=0
for t,(r,(b,decoded,order)) in enumerate(zip(U,B)):
    scores=[]
    outcomes=[]
    for j,s in enumerate(r['scenarios']):
        mass=1
        ages=list(map(age,data[j][month(t)]))
        outcomes.append(sum(min(a,60) for a in ages))
        for i,x in enumerate(s['links']):
            w=x['weight']
            mass=0 if mass==0 else None if w is None else mass*w
            ref=decoded[j][i]
            assert list(map(list,counts(b['scenarios'][j]['links'][i])))==list(counts(x))
            old=last.get(x['id'])
            last[x['id']]=w
            logs.append(dict(month=month(t),id=x['id'],depth=i+1,branches=len(['survival','closure']),closureLeaf=True,
                status='depth-limit' if i+1==len(days) else 'continue',change=None if None in (old,w) else w-old,
                Bstep=ref['weight'],Ustep=w,Bpath=ref['fromOpening'],Upath=mass,
                storedB=b['scenarios'][j]['links'][i]['fromOpening']))
            for a in ages:
                y=int(a>days[i])
                loss[0].append((y-mass)**2)
                if not i or a>days[i-1]:loss[1].append((y-w)**2)
        scores.append(mass)
    # Decimal from binary float matches JS toFixed for positive keys.
    from decimal import Decimal, ROUND_HALF_UP
    keys=[Decimal.from_float(x).quantize(Decimal('1e-12'),rounding=ROUND_HALF_UP) for x in scores]
    picks=sorted(range(6),key=lambda j:(-keys[j],j))
    top=sum(outcomes[j] for j in picks[:2])
    captured+=top
    total+=sum(outcomes)
    ranks.append(dict(month=month(t),B=order,U=picks,keys=list(map(str,keys)),captured=top,total=sum(outcomes)))
save('comparison.json',logs)
save('rankings.json',ranks)
ref=read('results.json')
summary=dict(bytes={k:sum(v) for k,v in sizes.items()},monthlyBytes=sizes,
             rankings=sum(x['B']==x['U'] for x in ranks),coverage=[ref['capture']['B'],captured/total],
             days=[captured,total],validation=checks)
for name,values in zip(['opening','conditional'],loss):
    summary[name]=[ref['overall'][name]['B'],math.fsum(values)/len(values),len(values)]
    assert close(*summary[name][:2]) and len(values)==ref['overall'][name]['n']
for a,b in [('Bstep','Ustep'),('Bpath','Upath'),('storedB','Upath')]:
    diff=[abs(x[a]-x[b]) for x in logs]
    summary[a]=dict(exact=diff.count(0),max=max(diff),outside=sum(d>1e-12 for d in diff))
    assert len(diff)==432 and max(diff)<=1e-12
assert summary['rankings']==12 and close(*summary['coverage'])
save('summary.json',summary)
print(summary)
