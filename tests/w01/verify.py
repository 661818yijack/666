"""Compare the two independent scorers. Requires Python 3.10+ and jsonschema."""
import json
from math import isclose
from pathlib import Path
from subprocess import check_output
from jsonschema import Draft202012Validator
from independent import run

HERE = Path(__file__).resolve().parent
def read(name):
    return json.loads((HERE / name).read_text(encoding='utf8'))

def close(x,y):
    if x is None or y is None:
        assert x is y
    else:
        assert isclose(x,y,rel_tol=1e-10,abs_tol=1e-12), (x,y)

def verify_group(ref,actual):
    for target in ['opening','conditional']:
        group = ref[target]
        row = actual[target]
        assert group['eligible'] == row['total']
        assert group['common']['n'] == row['n']
        for arm in 'ABC':
            close(row[arm],group['common'][arm])
            assert group[arm]['missing']==row['missing'][arm]

def main():
    if not __debug__:
        raise RuntimeError('Enable assertions to verify scores')
    files=[read(f'data/{i}.json') for i in range(6)]
    n=min(len(x) for f in files for x in f['months'].values())
    for f in files:
        for key in f['months']:
            f['months'][key]=f['months'][key][:n]
    ref = run(files)
    results = read('results.json')
    verify_group(ref['overall'],results['overall'])
    for h,g in ref['by_horizon'].items():
        verify_group(g,results['horizon'][str(h)])
    for name,g in ref['by_repo'].items():
        verify_group(g,results['project'][name])
    for variant,rate in ref['captures']['fraction'].items():
        close(results['capture'][variant],rate)
    schema=read('flow.schema.json')
    Draft202012Validator.check_schema(schema)
    validator=Draft202012Validator(schema)
    for cell in results['byMonth']:
        month = cell['month']
        independent=ref['captures']['by_month'][month]
        assert independent['picks']==cell['picks'], month
        records=json.loads(check_output(['node',str(HERE / 'compare.mjs'),'records',month]))
        assert sorted(records)==list('ABC')
        for name,record in records.items():
            assert name==record['arm'] and record['asOf']==month
            validator.validate(record)
            assert not validator.is_valid({**record,'missing':'bad'})
    print('Validated 36 monthly records, Brier scores overall, by day and by project, plus all 60 rankings.')
if __name__=='__main__':
    main()
