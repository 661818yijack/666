import json,hashlib,random,sys,copy,re
from pathlib import Path
assert __debug__
D=Path('tests/s05')
def h(s):return hashlib.sha256(s.encode()).hexdigest()
def dump(v):return json.dumps(v,ensure_ascii=False,indent=2)+'\n'
plan=Path('docs/research/s05-plan.md').read_text()
manifest=dict(re.findall(r'\]\(../../(tests/[^)]+)\) \| ([a-f0-9]{64})',plan))
assert len(manifest)==7
for p,d in manifest.items(): assert hashlib.sha256(Path(p).read_bytes()).hexdigest()==d
q,k,p,a,x,b,y=[json.loads(Path(f).read_bytes()) for f in manifest]
assert len(q)==len(k)==len(a)==len(b)==len(x['order'])==len(y['order'])==len(set(i['key'] for i in k))==8 and x['session']==y['session']
for ans,r in [(a,x),(b,y)]:
 for i,z,o in zip(k,ans,r['order']):
  assert i['key']==z['key']==o['key'] and i['id']==o['id'] and i['success'] and i['failure']
  u=q[i['key']]
  assert h(u)==o['userSha256'] and h(p['common']+('' if r==x else '\n'+p['addition'])+'\n\n'+u)==o['inputSha256']
  assert z['attempt']==1 and z['followUps']==z['observedToolCalls']==0 and 0<z['words']==sum(any(c.isalnum() for c in w) for w in z['answer'].split())<=300
def prepare(seed):
 rng=random.Random(seed)
 rows=[]
 for i in k:
  first=rng.randrange(2)
  for j in range(2): rows.append([i['key'],first^j])
 rng.shuffle(rows)
 return dict(seed=seed,slots={f'r{n:02}':v for n,v in enumerate(rows,1)})
def packets(m):
 out={}
 for slot,(key,f) in m['slots'].items():
  i=list(c['key'] for c in k).index(key)
  v=dict(request=q[key],success=k[i]['success'],failure=k[i]['failure'],answer_A=[a,b][f][i]['answer'],answer_B=[b,a][f][i]['answer'])
  s="Use only this material. No tools, workspace files, GitHub searches or consulting other agents. Reply concisely in the form below.\n"+plan.split('```text\n')[1].split('\n```')[0]
  for n,t in v.items():s=s.replace('{{'+n+'}}',t)
  out[slot]=dict(text=s,fields={n:h(t) for n,t in v.items()},sha256=h(s))
 return out
def check(m,out):
 assert m==prepare(m['seed']) and len(out)==len(m['slots'])==16 and set(out)==set(m['slots'])
 assert sorted(m['slots'].values())==sorted([[key,f] for key in q for f in (0,1)])
 for slot,(key,f) in m['slots'].items():
  s=out[slot]['text']
  assert h(s)==out[slot]['sha256'] and s.strip()
  left,right=s.split('\nAnswer A\n')[1].split('\nAnswer B\n')
  for j,t in enumerate([left,right.split('\n\nComplete every field.')[0]]):
   assert t==next(z['answer'] for z in (a,b)[j^f] if z['key']==key)
 assert out==packets(m)
def run(m):
 out=packets(m)
 check(m,out)
 for bad in ['missing','duplicate','swapped','empty']:
  o=copy.deepcopy(out)
  if bad=='missing':del o['r01']
  if bad=='duplicate':o['r02']=o['r01']
  if bad=='empty':o={}
  if bad=='swapped':
   key,f=m['slots']['r01']
   o['r01']=o[next(s for s,v in m['slots'].items() if v==[key,1-f])]
  try:check(m,o)
  except AssertionError:continue
  raise ValueError(bad)
 return out
if __name__=='__main__':
 m=json.loads((D/'mapping.json').read_text())
 out=run(m)
 assert h(dump(m))==(D/'mapping.sha256').read_text().strip()
 assert json.loads((D/'packets.json').read_text())==out
 print('7 files, 8 pairs, 16 slots, 4 negative checks passed')
