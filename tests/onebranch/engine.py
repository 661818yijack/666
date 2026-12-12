"""Single-writer append-only branch. Python 3.11+, jsonschema 4."""
import hashlib,json,sys,subprocess,os,unicodedata,tempfile
from pathlib import Path
from jsonschema import Draft202012Validator as Validator
D=Path(__file__).resolve().parent
SC=json.loads((D/'v1.schema.json').read_text())
Validator.check_schema(SC)
PH=['Vision','Requirements','Use Cases']
ORDER=['Average','Best','Worst']
PLAN='d50200e71c7ddc342e9ab84cce03f821fa4ecdf1'
def require(ok,msg):
    if not ok: raise ValueError(msg)
def pack(x):return json.dumps(x,sort_keys=True,ensure_ascii=False,separators=(',',':'))
def digest(s):return hashlib.sha256(s.encode()).hexdigest()
def sha(x):return digest(pack(x))
def norm(s):return ' '.join(unicodedata.normalize('NFC',s).split())
def validate(t,x):
    errors=list(Validator(SC['$defs'][t]).iter_errors(x))
    if errors:
        e=errors[0]
        if e.context:
            # Surface failures in the intended union arm.
            arm=0 if not isinstance(x,dict) or 'stop' not in x else (1 if 'actions' in x else 2)
            e=next((z for z in e.context if z.schema_path[0]==arm),e)
        raise ValueError(t+' '+e.json_path+' '+e.message)
def unique(pairs):
    d=dict(pairs)
    require(len(d)==len(pairs),'duplicate JSON key')
    return d
def parse(raw):
    require(bool(raw.strip()),'empty response')
    return json.loads(raw,object_pairs_hook=unique,parse_constant=lambda x:require(False,'invalid number'))
def source(adapter):
    p=D.parent/'s02'
    q=parse((p/'requests.json').read_text())['V2']
    require([x['id'] for x in parse((p/'key.json').read_text()) if x['key']=='V2']==['EXP-006'],'case')
    return dict(run='EXP-006-forward-1',revision=PLAN,case='EXP-006',key='V2',request=q,
        requestHash=digest(q),sequence=PH,direction='forward',decision='open',schema='v1',schemaHash=sha(SC),
        basis='subjective',evidence=['V2 request only'],adapter=adapter,
        policy='v1 max positive bp, normalized UTF-8 action ascending, Average Best Worst')
def root(meta):
    return dict(id='s0',level=0,parent=None,parentHash=None,scenario=meta['request'],phase='Vision',
                incoming=None,assumptions=[],hypothetical=False)
def prompt(meta,states,feedback):
    s=states[-1]
    context=dict(request=meta['request'],state=s,parent=states[-2]['scenario'] if len(states)>1 else None,
                 priorChanges=[x['scenario'] for x in states[1:-2]],repair=feedback)
    return pack(context)+'\n'+INSTRUCTION
INSTRUCTION="""Explore only this state in one hypothetical workshop. Human decides. Fixed order Vision then Requirements then Use Cases. Do not invent story contents or observations. Stay in phase or advance one when ready. Requirements needs a provisional audience, intended outcome and risks. Use Cases needs draft requirements. Participants may take overlapping next actions. Estimate each subjectively in integer bp (10000=100%), without normalization. Pick highest positive, ties first normalized UTF8 text. Give outcomes ONLY for that target. At the same checkpoint Best=ready, Average=can proceed provisionally, Worst=blocked. Conditional bp total 10000. Each change must state the resulting situation and why. Give uncertainty and what could change each estimate. Return JSON only:
{"when":"shared horizon","assumption":"new premise","actions":[{"action":"...","bp":1,"why":"...","uncertainty":"..."}],"target":"exact chosen action","outcomes":[{"category":"Best","phase":"Vision","change":"...","bp":1,"why":"...","uncertainty":"..."}]}
Use 1-6 distinct actions and all three outcome categories. No other fields except optional action cost. If unsupported return {"stop":{"code":"missing_evidence","reason":"...","support":"...","remaining":"...","resume":"..."}} or use goal_reached, no_feasible_action, insufficient_basis, blocked or repeated_state. Unknown actions may supply null bp with actions, when, assumption and insufficient_basis stop instead of target and outcomes."""
def resolve(states,raw):
    s=states[-1]
    require(s['level']<6,'depth limit')
    r=parse(raw)
    validate('response',r)
    actions=sorted(r.get('actions',[]),key=lambda z:norm(z['action']))
    names=[norm(z['action']).casefold() for z in actions]
    require(len(names)==len(set(names)),'duplicate action')
    if 'stop' in r:
        code=r['stop']['code']
        require(code!='goal_reached' or s['phase']==PH[-1],'premature goal')
        if actions:
            require(code=='insufficient_basis' and (any(z['bp']==None for z in actions) or not any(z['bp'] for z in actions)),'unsupported stop')
        return dict(stop=r['stop'],proposal=r)
    require(all(type(z['bp'])==int for z in actions),'unknown action requires stop')
    for i,z in enumerate(actions): z['id']=s['id']+'.a'+str(i+1)
    a=max(actions,key=lambda z:z['bp'])
    require(a['bp']>0 and a['action']==r['target'],'wrong target or zero support')
    out=r['outcomes']
    require(sorted(z['category'] for z in out)==sorted(ORDER),'outcome categories')
    require(len({norm(z['change']).casefold() for z in out})==3,'duplicate change')
    require(all(type(z['bp'])==int for z in out) and sum(z['bp'] for z in out)==10000,'outcome total')
    for z in out:
        z['id']=a['id']+'.'+z['category']
        gap=PH.index(z['phase'])-PH.index(s['phase'])
        require(gap in (0,1) and not (gap and z['category']=='Worst'),'phase jump')
    best=max(out,key=lambda z:(z['bp'],-ORDER.index(z['category'])))
    require(norm(best['change']).casefold() not in {norm(x['scenario']).casefold() for x in states},'cycle')
    child=dict(id='s'+str(len(states)),parent=s['id'],parentHash=sha(s),level=len(states),phase=best['phase'],
        scenario=best['change'],hypothetical=True,assumptions=s['assumptions']+[r['assumption']],
        incoming=dict(action=a['id'],outcome=best['id']))
    tr=dict(parent=s['id'],actions=actions,selectedAction=a['id'],outcomes=out,selectedOutcome=best['id'],
            child=child,when=r['when'],assumption=r['assumption'])
    validate('transition',tr)
    return dict(transition=tr)
def write(path,text):
    # Atomic no-replace publication on one local filesystem.
    with tempfile.NamedTemporaryFile(dir=path.parent,delete=False) as f:
        f.write(text.encode())
        f.flush()
        os.fsync(f.fileno())
    try:os.link(f.name,path)
    finally:os.unlink(f.name)
def snapshot(d,adapter):
    src=source(adapter)
    path=d/'input.json'
    obj=dict(meta=src,root=root(src))
    validate('state',obj['root'])
    if not path.exists():write(path,pack(obj))
    require(path.read_text()==pack(obj),'source drift')
    return obj
def run(d,adapter='Work Mode chat JSON bridge',reply=None,command=None):
    d.mkdir(parents=True,exist_ok=True)
    init=snapshot(d,adapter)
    states=[init['root']]
    chain=sha(init)
    tries=0
    error=None
    for n in range(1,14):
        s=states[-1]
        if s['level']==6 or tries>=3 or n>12 or (d/'terminal.json').exists() and not (d/f'{n:02}.request').exists():
            break
        req=d/f'{n:02}.request'
        raw=d/f'{n:02}.raw'
        rec=d/f'{n:02}.json'
        msg=prompt(init['meta'],states,error)
        if not req.exists():
            require(reply is None,'unsolicited response')
            write(req,msg)
            if not command:return msg
            try:
                p=subprocess.run(command,input=msg.encode(),capture_output=True,timeout=120)
                reply=p.stdout.decode()
                if p.returncode:write(d/f'{n:02}.error','exit '+str(p.returncode))
            except (OSError,subprocess.TimeoutExpired,UnicodeError) as e:
                write(d/f'{n:02}.error',str(e))
                reply=''
        require(req.read_text()==msg,'template drift')
        if not raw.exists():
            if reply is None:return 'PENDING '+req.name+' (supply original response only)'
            write(raw,reply)
            reply=None
        text=raw.read_bytes().decode()
        tries+=1
        event=dict(n=n,attempt=tries,state=s['id'],previous=chain,prompt=digest(msg),raw=digest(text))
        try:
            err=d/f'{n:02}.error'
            if err.exists():raise ValueError(err.read_text())
            event.update(resolve(states,text))
            event['valid']=True
        except ValueError as e:event.update(valid=False,error=str(e))
        if not rec.exists():write(rec,pack(event))
        require(rec.read_text()==pack(event),'commit mismatch')
        chain=sha(event)
        error=event.get('error')
        if 'stop' in event:break
        if 'transition' in event:
            states.append(event['transition']['child'])
            tries=0
    require(reply is None,'extra reply')
    last=states[-1]
    terminal=dict(last=last['id'],chain=chain,level=last['level'],phase=last['phase'],calls=n if 'stop' in event else n-1,
        sequenceReached=last['phase']==PH[-1],progress=len(states)>1)
    if 'stop' in event:terminal.update(status='stopped',detail=event['stop'])
    elif last['level']==6:terminal.update(status='complete',code='depth_limit',reason='Six accepted consequences. No further expansion.',remaining='Workshop agreement and assumptions unverified',resume='Separate linked stage only')
    else:terminal.update(status='failed',reason=error or 'call budget')
    path=d/'terminal.json'
    if not path.exists():write(path,pack(terminal))
    require(path.read_text()==pack(terminal),'terminal mismatch')
    return pack(terminal)
if __name__=='__main__':
    mode=sys.argv[1]
    require(mode in ['next','reply','auto'],'mode')
    cmd=sys.argv[3:] if mode=='auto' else None
    require(mode!='auto' or cmd,'adapter command required')
    print(run(Path(sys.argv[2]),'command' if cmd else 'Work Mode chat JSON bridge',
              sys.stdin.buffer.read().decode() if mode=='reply' else None,cmd))
