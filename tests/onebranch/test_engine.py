import unittest,tempfile,copy
from engine import *
from replay import replay
def sample(i=0):
    def est(bp):return dict(bp=bp,why='fixture',uncertainty='fixture')
    return dict(when='checkpoint',assumption='p'+str(i),target='a',actions=[dict(action=j,**est(6000)) for j in 'ba'],
        outcomes=[dict(category=c,change=c+str(i),phase='Vision',**est(n)) for c,n in zip(['Best','Average','Worst'],[4500,4500,1000])])
class Tests(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.d=Path(tmp.name)
        self.s=[root(source('test'))]
    def test_boundary(self):
        d=self.d
        first=run(d)
        self.assertEqual(first,prompt(source('Work Mode chat JSON bridge'),self.s,None))
        for i in range(6):run(d,reply=pack(sample(i)))
        self.assertEqual(replay(d)['states'],7)
        self.assertEqual(replay(d)['history'][0][3],'Average')
        self.assertEqual(len(list(d.glob('*.request'))),6)
        self.assertRaises(ValueError,run,d,reply='extra')
        run(d)
    def test_recovery(self):
        d=self.d
        run(d)
        self.assertIn('PENDING',run(d))
        write(d/'01.raw',pack(sample()))
        run(d)
        self.assertTrue((d/'02.request').exists())
        self.assertRaises(FileExistsError,write,d/'01.raw','overwrite')
        (d/'01.json').write_text('{}')
        self.assertRaisesRegex(ValueError,'commit mismatch',run,d)
    def test_limit(self):
        run(self.d)
        for _ in range(3):run(self.d,reply='')
        self.assertEqual(replay(self.d)['invalid'],3)
        self.assertEqual(replay(self.d)['status'],'failed')
    def test_stops(self):
        for c in ['goal_reached','missing_evidence','no_feasible_action','insufficient_basis','blocked','repeated_state']:
            z=dict(stop=dict(code=c,reason='why',support='input',remaining='unknown',resume='ask'))
            s=copy.deepcopy(self.s)
            if c=='goal_reached':
                self.assertRaises(ValueError,resolve,s,pack(z))
                s[0]['phase']='Use Cases'
            self.assertEqual(resolve(s,pack(z))['stop']['code'],c)
        run(self.d)
        run(self.d,reply=pack(z))
        self.assertEqual(replay(self.d)['status'],'stopped')
    def test_unknown(self):
        z=sample()
        z['actions'][0]['bp']=None
        self.assertRaisesRegex(ValueError,'unknown',resolve,self.s,pack(z))
        del z['target'],z['outcomes']
        z['stop']=dict(code='insufficient_basis',reason='unknown',support='case',remaining='gap',resume='ask')
        self.assertIn('stop',resolve(self.s,pack(z)))
    def test_optional(self):
        z=sample()
        z['actions'][0].update(cost='time',bp=0)
        self.assertIn('transition',resolve(self.s,pack(z)))
    def test_command(self):
        cmd=[sys.executable,'-c','print('+repr(pack(sample()))+')']
        run(self.d,'command',command=cmd)
        self.assertEqual(replay(self.d)['invalid'],3)
    def test_empty(self):
        self.assertRaises(FileNotFoundError,replay,self.d)
        self.assertRaisesRegex(ValueError,'duplicate JSON',parse,'{"a":0,"a":1}')
    def test_repair(self):
        run(self.d)
        run(self.d,reply='bad')
        run(self.d,reply=pack(sample()))
        self.assertTrue((self.d/'03.request').exists())
    def test_replay_corruption(self):
        run(self.d)
        for i in range(6):run(self.d,reply=pack(sample(i)))
        for file in ['01.raw','01.request','02.json','terminal.json']:
            path=self.d/file
            orig=path.read_text()
            path.write_text(orig+'x')
            with self.assertRaises((AssertionError,ValueError)):replay(self.d)
            path.write_text(orig)
        write(self.d/'07.json','{}')
        self.assertRaisesRegex(AssertionError,'record set',replay,self.d)
    def test_absent_commit(self):
        run(self.d)
        for i in range(6):run(self.d,reply=pack(sample(i)))
        (self.d/'03.json').unlink()
        self.assertRaisesRegex(AssertionError,'record set',replay,self.d)
    def test_order(self):
        x=sample()
        y=copy.deepcopy(x)
        y['actions'].reverse()
        self.assertEqual(resolve(self.s,pack(x)),resolve(self.s,pack(y)))
    def test_non_average(self):
        for values,expected in [([7000,2000,1000],'Best'),([1000,2000,7000],'Worst')]:
            x=sample()
            for o,n in zip(x['outcomes'],values):o['bp']=n
            self.assertTrue(resolve(self.s,pack(x))['transition']['selectedOutcome'].endswith(expected))
def mutation(expr,pattern):
    def test(self):
        z=sample()
        expr(z)
        self.assertRaisesRegex(ValueError,pattern,resolve,self.s,pack(z))
    return test
for name,func,msg in [
 ('empty',lambda z:z.update(actions=[]),'response'),
 ('seven',lambda z:z.update(actions=z['actions']*4),'response'),
 ('dup',lambda z:z['actions'][0].update(action=' A '),'duplicate'),
 ('missing',lambda z:z.pop('when'),'required'),
 ('why',lambda z:z['actions'][0].update(why=' '),'response'),
 ('minus',lambda z:z['actions'][0].update(bp=-1),'response'),
 ('high',lambda z:z['actions'][0].update(bp=10001),'response'),
 ('optional',lambda z:z['actions'][0].update(cost=42),'response'),
 ('immutable',lambda z:z.update(level=2),'response'),
 ('target',lambda z:z.update(target='b'),'target'),
 ('unknown_category',lambda z:z['outcomes'][0].update(category='Good'),'response'),
 ('duplicate_category',lambda z:z['outcomes'][0].update(category='Worst'),'categories'),
 ('mass',lambda z:z['outcomes'][0].update(bp=4499),'total'),
 ('jump',lambda z:z['outcomes'][0].update(phase='Use Cases'),'phase'),
 ('cycle',lambda z:z['outcomes'][1].update(change=source('test')['request']),'cycle'),
 ('stop',lambda z:z.update(stop={ }),'response')]:
    setattr(Tests,'test_reject_'+name,mutation(func,msg))
def corrupt(field):
    def test(self):
        run(self.d)
        run(self.d,reply=pack(sample()))
        p=self.d/'01.json'
        z=parse(p.read_text())
        z['transition']['child'][field]='wrong'
        p.write_text(pack(z))
        self.assertRaisesRegex(ValueError,'commit mismatch',run,self.d)
    return test
for field in ['parent','id','level','incoming','scenario']:setattr(Tests,'test_tamper_'+field,corrupt(field))
if __name__=='__main__':
    suite=unittest.defaultTestLoader.loadTestsFromTestCase(Tests)
    require(suite.countTestCases()>0,'empty test set')
    result=unittest.TextTestRunner(verbosity=2).run(suite)
    sys.exit(0 if result.testsRun and result.wasSuccessful() else 1)
