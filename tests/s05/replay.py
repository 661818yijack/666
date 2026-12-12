from lock import lock
from check import *
from collections import Counter
m=json.loads((D/'mapping.json').read_text())
assert h(dump(m))==(D/'mapping.sha256').read_text().strip()
o=run(m)
assert o==json.loads((D/'packets.json').read_text())
assert manifest==json.loads((D/'manifest.json').read_text())
l=lock()
assert l==json.loads((D/'lock.json').read_text())
rows={}
names=['ordinary','666']
for i,c in enumerate(k):
 key=c['key']
 votes=[]
 for slot,(case,first) in m['slots'].items():
  if case!=key: continue
  rec=l['readings'][slot]
  def decode(t):return names[first^(t=='B')] if t in ('A','B') else t
  votes.append(dict(slot=slot,first=names[first],vote=decode(rec['vote']),moreEffort=decode(rec['effort'])))
 assert len(votes)==2
 outcome=votes[0]['vote'] if votes[0]['vote']==votes[1]['vote'] else 'disagree'
 rows[key]=dict(group=c['label'],words=[a[i]['words'],b[i]['words']],readings=votes,outcome=outcome)
 print(key,rows[key])
# Independent regrouping by source answer identity, ignoring assignment labels
index={z['answer']:(z['key'],method) for method,src in zip(names,[a,b]) for z in src}
assert len(index)==16
audit={}
for slot,packet in o.items():
 answers=packet['text'].split('Answer A\n')[1].split('\n\nComplete every field.')[0].split('\nAnswer B\n')
 (key,A),(key2,B)=map(index.get,answers)
 assert key==key2 and A!=B
 raw=(D/(slot+'.txt')).read_text()
 choice=re.search(r'Usefulness \| (.+)',raw)[1].strip()
 result={'A':A,'B':B}.get(choice,choice)
 assert A not in audit.setdefault(key,{})
 audit[key][A]=result
assert len(audit)==8 and all(len(v)==2 for v in audit.values())
for key,pair in audit.items():
 assert pair=={x['first']:x['vote'] for x in rows[key]['readings']}
 assert rows[key]['outcome']==(pair['ordinary'] if len(set(pair.values()))==1 else 'disagree')
summary={g:dict(Counter(v['outcome'] for v in rows.values() if v['group']==g)) for g in ['Explore','Direct','Clarify']}
result=dict(cases=rows,groups=summary,positions=dict(Counter(v['vote'] for v in l['readings'].values())),effort=dict(Counter(z['moreEffort'] for v in rows.values() for z in v['readings'])))
print(summary,result['positions'],result['effort'])
path=D/'results.json'
if path.exists():assert json.loads(path.read_text())==result
else:path.write_text(dump(result))
