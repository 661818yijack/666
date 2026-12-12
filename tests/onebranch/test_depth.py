import copy,tempfile,unittest
from test_engine import sample
from engine import source,root,resolve,run,pack,prompt,validate,Path
from replay import replay

def fixture(level):
    z=sample(level)
    labels=['Good','Average','Bad'] if level<=3 else ['Best','Good','Average','Bad','Worst']
    z['outcomes']=[dict(z['outcomes'][0],category=c,change=c+str(level),bp=n)
                   for c,n in zip(labels,[4000,4000,2000] if level<=3 else [2000]*5)]
    return z

class Depth(unittest.TestCase):
    def setUp(self):
        self.meta=source('test','v2')
        self.states=[root(self.meta)]
    def test_ties(self):
        for level in range(1,7):
            z=fixture(level)
            z['outcomes'].reverse()
            tr=resolve(self.states,pack(z),'v2')['transition']
            self.assertTrue(tr['selectedOutcome'].endswith('.Average'))
            self.states.append(tr['child'])
    def test_late_priority(self):
        for i in range(1,4):
            self.states.append(resolve(self.states,pack(fixture(i)),'v2')['transition']['child'])
        for expected,weights in [('Worst',[0,4000,0,2000,4000]),('Good',[0,5000,0,5000,0]),('Bad',[0,0,0,10000,0])]:
            z=fixture(4)
            for o,bp in zip(z['outcomes'],weights):o['bp']=bp
            tr=resolve(self.states,pack(z),'v2')['transition']
            self.assertTrue(tr['selectedOutcome'].endswith('.'+expected))
    def test_offline(self):
        with tempfile.TemporaryDirectory() as tmp:
            d=Path(tmp)
            run(d,version='v2')
            for i in range(1,7):run(d,reply=pack(fixture(i)))
            self.assertEqual(replay(d)['outcomes'],24)
            self.assertRaises(ValueError,run,d,version='v1')

def case(level,kind):
    def test(self):
        for i in range(1,level):
            self.states.append(resolve(self.states,pack(fixture(i)),'v2')['transition']['child'])
        z=fixture(level)
        oo=z['outcomes']
        if kind=='valid':
            msg=prompt(self.meta,self.states,None)
            self.assertIn(f'child level {level} ',msg)
            self.assertEqual('Worst=' in msg,level>=4)
            self.assertEqual('Best=' in msg,level>=4)
            tr=resolve(self.states,pack(z),'v2')['transition']
            self.assertEqual(tr['child']['level'],level)
            other=copy.deepcopy(tr)
            other['child']['level']=4 if level<=3 else 3
            self.assertRaises(ValueError,validate,'transition',other,'v2')
            return
        if kind=='missing':oo.pop()
        if kind=='duplicate':oo[0]['category']=oo[1]['category']
        if kind=='wrong':oo[0]['category']='Best' if level<=3 else 'Poor'
        if kind=='opposite':z=fixture(4 if level<=3 else 1)
        if kind=='mass':oo[0]['bp']-=1
        if kind!='mass':self.assertRaises(ValueError,validate,'response',z,'v2',level)
        self.assertRaises(ValueError,resolve,self.states,pack(z),'v2')
    return test
for level in (1,3,4,6):
    for kind in ('valid','missing','duplicate','wrong','opposite','mass'):
        setattr(Depth,f'test_L{level}_{kind}',case(level,kind))
if __name__=='__main__':unittest.main(verbosity=2)
