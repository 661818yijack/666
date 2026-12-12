from check import *
def lock():
 packets=json.loads((D/'packets.json').read_text())
 assert set(packets)=={f'r{i:02}' for i in range(1,17)}=={f.stem for f in D.glob('r*.txt')}
 data={}
 for slot,item in packets.items():
  s=(D/(slot+'.txt')).read_text()
  lines=[l.strip() for l in s.splitlines() if l.strip()]
  assert len(lines)==5
  for label,l in zip('AB',lines):
   z=re.fullmatch(label+r' \| success (met|unmet|unclear) \| failure (present|absent|unclear) \| excerpt “(.+)” \| reasoning (.+) \| next action (.+)',l)
   assert z and z[3] in item['text'].split('Answer '+label+'\n')[1].split('\nAnswer B\n')[0].split('\n\nComplete every')[0].replace('**',''),slot
  vote=lines[2].split(' | ')[1]
  effort=lines[4].split(' | ')[1]
  assert vote in ['A','B','both fail','tie','insufficient evidence'] and effort in ['A','B','equal','unclear']
  assert len(lines[3].split(' | ')[1].strip())>0 and lines[4].split(' | reason ')[1].strip()
  data[slot]=dict(response=h(s),packet=h(item['text']),vote=vote,effort=effort,attempt=1,observedViolations=[],valid=True)
 assert len(set(r['response'] for r in data.values()))==16
 return dict(readings=data,excluded=[],missing=[],invalid=[])
if __name__=='__main__':
 path=D/'lock.json'
 if path.exists():assert json.loads(path.read_text())==lock()
 else:path.write_text(dump(lock()))
 print('16 unique complete first readings')
