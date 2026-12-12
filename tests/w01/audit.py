"""Separate exact-count check. Does not import either forecast implementation."""
import json
from datetime import datetime
from fractions import Fraction as F
from pathlib import Path
from math import isclose
def read(p): return json.loads(Path(p).read_text())
if not __debug__: raise RuntimeError('assertions required')
def check(a,b): assert isclose(a,b,abs_tol=1e-12,rel_tol=0),(a,b)
def seconds(row):
    _,a,b=row
    parse=lambda s:datetime.fromisoformat(s.replace('Z','+00:00'))
    return int((parse(b)-parse(a)).total_seconds()) if b else 10**12
db=[read(f'data/{i}.json') for i in range(6)]
months=sorted(db[0]['months'])
assert len(months)==21
u,log,ranks=map(read,['unified.json','comparison.json','rankings.json'])
assert len(u)==len(ranks)==12 and len(log)==432
loss=[F(),F()]
n=[0,0]
total=got=k=0
for t,m in enumerate(months[9:]):
    assert u[t]['asOf']==ranks[t]['month']==m
    scores=[]
    actual=[]
    for j,d in enumerate(db):
        group=lambda keys:[seconds(r) for key in keys for r in d['months'][key]]
        older=group(months[t:t+5])
        recent=group([months[t+5]])
        obs=group([m])
        assert [len(older),len(recent),len(obs)]==[150,30,30]
        actual.append(sum(min(x,5184000) for x in obs))
        prev=300
        risk=30
        for i,h in enumerate((1,3,7,14,30,60)):
            count=lambda rows:sum(x>86400*h for x in rows)
            mass=5*count(recent)+count(older)
            hits=count(obs)
            row=log[k]
            x=u[t]['scenarios'][j]['links'][i]
            assert row['month']==m and row['id']==x['id']==d['repo']+'/'+str(i+1)
            assert x['occurrences']==[count(recent),count(older)]
            for a,(p,size,keys) in enumerate([(F(mass,300),30,['Bpath','Upath','storedB']),(F(mass,prev),risk,['Bstep','Ustep'])]):
                for key in keys:check(row[key],float(p))
                if a:check(x['weight'],float(p))
                loss[a]+=hits*(1-p)**2+(size-hits)*p**2
                n[a]+=size
            prev,risk=mass,hits
            k+=1
        scores.append(mass)
    order=sorted(range(6),key=lambda j:-scores[j])
    assert order==ranks[t]['B']==ranks[t]['U']
    got+=sum(actual[j] for j in order[:2])
    total+=sum(actual)
summary=read('summary.json')
result=dict(positions=k,orders=len(ranks),coverage=got/total,observations=n)
for i,name in enumerate(['opening','conditional']):
    result[name]=float(loss[i]/n[i])
    for value in summary[name][:2]:check(value,result[name])
    assert n[i]==summary[name][2]
for value in summary['coverage']:check(value,got/total)
for arm,tests in read('validation.json').items():
    assert len(tests)==11
    for case,pair in tests.items():
        assert pair==[case not in ('negative','range','missing'),case=='zeroThenUnknown']
print(json.dumps(result,indent=2))
