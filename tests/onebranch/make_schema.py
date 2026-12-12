import json
from pathlib import Path

def obj(**fields):
    return dict(type='object',properties=fields,required=list(fields),additionalProperties=False)
def arr(t,lo=1,hi=6):
    return dict(type='array',items=t,minItems=lo,maxItems=hi,uniqueItems=True)
def enum(*x):return dict(enum=x)
def nullable(x):return dict(anyOf=[x,dict(type='null')])
def integer(n):return dict(type='integer',minimum=0,maximum=n)
s=dict(type='string',pattern=r'\S')
ph=enum('Vision','Requirements','Use Cases')
stop=obj(code=enum('goal_reached','missing_evidence','no_feasible_action','insufficient_basis','blocked','repeated_state'),reason=s,support=s,remaining=s,resume=s)
common=dict(bp=integer(10000),why=s,uncertainty=s)
action=obj(action=s,**common)
action['properties']['bp']=nullable(integer(10000))
action['properties']['cost']=s
out=obj(category=enum('Best','Average','Worst'),change=s,phase=ph,**common)
context=dict(when=s,assumption=s)
normal=obj(**context,actions=arr(action),target=s,outcomes=arr(out,3,3))
unknown=obj(**context,actions=arr(action),stop=stop)
response=dict(oneOf=[normal,unknown,obj(stop=stop)])
state=obj(id=s,level=integer(6),parent=nullable(s),parentHash=nullable(s),scenario=s,phase=ph,incoming=nullable(obj(action=s,outcome=s)),assumptions=arr(s,0),hypothetical=dict(type='boolean'))
def identified(x):return obj(id=s,**{k:v for k,v in x['properties'].items() if k!='cost'})
cand=identified(action)
cand['properties']['cost']=s
transition=obj(parent=s,actions=arr(cand),selectedAction=s,outcomes=arr(identified(out),3,3),selectedOutcome=s,when=s,assumption=s,child=state)
schema={'$schema':'https://json-schema.org/draft/2020-12/schema','$defs':dict(response=response,state=state,transition=transition,stop=stop), '$ref':'#/$defs/response'}
Path(__file__).with_name('v1.schema.json').write_text(json.dumps(schema,indent=2)+'\n')

# v2 uses child depth, never a level claimed by the model.
import copy
v2=copy.deepcopy(schema)
defs=v2['$defs']
def distribution(item,names):
    item=copy.deepcopy(item)
    item['properties']['category']=enum(*names)
    a=arr(item,len(names),len(names))
    a['allOf']=[dict(contains=dict(properties=dict(category=dict(const=name))),minContains=1,maxContains=1) for name in names]
    return a
for key,names,levels in [('early',['Good','Average','Bad'],[1,2,3]),
                         ('late',['Best','Good','Average','Bad','Worst'],[4,5,6])]:
    response_at=copy.deepcopy(response)
    response_at['oneOf'][0]['properties']['outcomes']=distribution(out,names)
    defs[key]=response_at
    defs[key+'Transition']=distribution(identified(out),names)
    defs['transition'].setdefault('oneOf',[]).append(dict(properties=dict(
        child=dict(properties=dict(level=enum(*levels))),
        outcomes={'$ref':'#/$defs/'+key+'Transition'})))
del defs['transition']['properties']['outcomes']
defs['transition']['properties']['outcomes']={}
defs['response']=dict(anyOf=[{'$ref':'#/$defs/early'},{'$ref':'#/$defs/late'}])
Path(__file__).with_name('v2.schema.json').write_text(json.dumps(v2,indent=2)+'\n')
