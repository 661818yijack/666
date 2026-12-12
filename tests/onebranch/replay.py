"""Read-only reconstruction. No call to controller selection or persistence."""
from engine import D,sha,digest,pack,validate,parse,source,root,prompt
import sys,unicodedata
from pathlib import Path
if not __debug__:raise RuntimeError('assertions required')
def replay(d):
    read=lambda name:(d/name).read_bytes().decode()
    data=parse(read('input.json'))
    version=data['meta']['schema']
    assert data['meta']==source(data['meta']['adapter'],version) and data['root']==root(data['meta']),'source'
    term=parse(read('terminal.json'))
    count=term['calls']
    assert 1<=count<=12
    assert {p.name for p in d.iterdir()}=={'terminal.json','input.json'}|{f'{i:02}.{suffix}' for i in range(1,count+1) for suffix in ['request','raw','json']}|{p.name for p in d.glob('*.error') if p.stem in {f'{i:02}' for i in range(1,count+1)}},'record set'
    states=[data['root']]
    prev=sha(data)
    actions=fail=tries=0
    errors=None
    history=[]
    normalize=lambda s:' '.join(unicodedata.normalize('NFC',s).split())
    for i in range(1,count+1):
        key=f'{i:02}.'
        msg=read(key+'request')
        raw=read(key+'raw')
        ev=parse(read(key+'json'))
        tries+=1
        level=len(states)-1
        assert level<6 and tries<=3
        assert ev['n']==i and ev['attempt']==tries and ev['state']==f's{level}'
        assert msg==prompt(data['meta'],states,errors) and ev['previous']==prev and ev['raw']==digest(raw) and ev['prompt']==digest(msg),'integrity'
        prev=sha(ev)
        errors=ev.get('error')
        if not ev['valid']:
            assert errors and not ('transition' in ev or 'stop' in ev)
            fail+=1
            continue
        assert not errors and not (d/(key+'error')).exists()
        r=parse(raw)
        validate('response',r,version,level+1)
        if 'stop' in r:
            assert i==count and r==ev['proposal'] and term['detail']==ev['stop']==r['stop'] and term['status']=='stopped'
            break
        t=ev['transition']
        validate('transition',t,version)
        assert t['parent']==f's{level}' and t['when']==r['when'] and t['assumption']==r['assumption']
        aa=sorted(r['actions'],key=lambda z:normalize(z['action']).encode())
        assert len({normalize(z['action']).casefold() for z in aa})==len(aa)
        for j,z in enumerate(aa,1):z['id']=f's{level}.a{j}'
        a=sorted(aa,key=lambda z:-z['bp'])[0]
        assert aa==t['actions'] and a['id']==t['selectedAction'] and r['target']==a['action'] and a['bp']>0
        oo=r['outcomes']
        priority=['Average','Best','Worst']
        if version=='v2':
            priority=['Average','Good','Bad'] if level<3 else priority+['Good','Bad']
        assert len(oo)==len(priority) and {z['category'] for z in oo}==set(priority) and sum(z['bp'] for z in oo)==10000
        for z in oo:z['id']=a['id']+'.'+z['category']
        w=min(oo,key=lambda z:(-z['bp'],priority.index(z['category'])))
        assert oo==t['outcomes'] and w['id']==t['selectedOutcome']
        p=states[-1]
        child=dict(id=f's{level+1}',level=level+1,parent=p['id'],parentHash=sha(p),phase=w['phase'],scenario=w['change'],
                   incoming=dict(action=a['id'],outcome=w['id']),assumptions=p['assumptions']+[r['assumption']],hypothetical=True)
        assert child==t['child'] and child['scenario'] not in [s['scenario'] for s in states]
        history.append([child['id'],a['id'],a['bp'],w['category'],w['bp']])
        states.append(child)
        actions+=len(aa)
        tries=0
    assert term['last']==states[-1]['id'] and term['level']==len(states)-1 and term['chain']==prev
    assert term['phase']==states[-1]['phase'] and term['progress']==(len(states)>1) and term['sequenceReached']==(states[-1]['phase']=='Use Cases')
    if term['status']=='complete':assert len(states)==7 and term['code']=='depth_limit'
    elif term['status']=='failed':assert tries==3 or count==12
    else:assert term['status']=='stopped' and 'stop' in ev
    return dict(states=len(states),calls=count,invalid=fail,actions=actions,outcomes=sum(5 if version=="v2" and i>=3 else 3 for i in range(len(history))),history=history,status=term['status'],terminalHash=sha(term))
if __name__=='__main__':print(pack(replay(Path(sys.argv[1]))))
