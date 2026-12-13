from links import *
from shutil import copy2,copytree
import shlex
checkout=O/'practice'; checkout.mkdir(exist_ok=True)
new=checkout/'scripts';new.mkdir(exist_ok=True)
inputs=['scripts/arena-run.mjs','arena/run.example.json','arena/competitors.json','arena/domain-protocol.json',*['arena/'+k+'/protocol.json' for k in ['confirmation','third-cohort','fourth-cohort','transfer-cohort','transfer-second','transfer-third','transfer-fourth']]]
for k in inputs:
    t=checkout/k;t.parent.mkdir(parents=True,exist_ok=True);copy2(k,t)
source=Path('arena/transfer-fourth')
def compare(x,y):
    m=[f.relative_to(x) for f in x.rglob('*') if f.is_file()]
    return len(m),set(m)=={f.relative_to(y) for f in y.rglob('*') if f.is_file()} and all((x/f).read_bytes()==(y/f).read_bytes() for f in m)
result=[]
for task in read(O/'navigation/navigation-1440.json')['prepare']:
    n=task['task'];src=source/'inputs'/n;dst=checkout/src;copytree(src,dst,dirs_exist_ok=True)
    prompt=task['prompt'];cmd=task['commands'][1];argv=shlex.split(cmd['command'])
    assert argv==['node','scripts/arena-run.mjs','prepare','--task',n,'--arm','productive-ui','--id','productive-ui-'+n+'-1','--cohort',n+'-local']
    folder=checkout/'.artifacts/arena'/argv[8];log=checkout/(n+'.txt')
    if not folder.exists():
        z=subprocess.run(argv,cwd=checkout,text=True,capture_output=True,check=True);log.write_text(z.stdout+z.stderr)
    info=read(folder/'run.json');project=checkout/info['candidate'];count,same=compare(src,project)
    d=dict(task=n,command=cmd,promptMatches=prompt.strip()==(src/'TASK.md').read_text().strip(),relativePrompt=info['prompt']==str(src/'TASK.md'),relativeCandidate=project==folder/'candidate',starterFiles=count,same=same,entry=info['entry'],hasEntry=(project/info['entry']).is_file(),practice=info['split']=='public-practice' and info['status']=='prepared',budget=info['budget'],generation=info['generation'],method=cmd['method'].split(' ',1)[1],replay=[])
    d['reviewExists']=Path(d['method']).exists() and 'REVIEW.md' in log.read_text()
    for i in (1,2,3):
        q=source/'reviews'/n/f'group-{i}';d['replay'].append({'group':i,'review':(q/'review.md').exists(),'replay.sh':(q/'replay.sh').exists()})
    result.append(d)
dest=O/'practice-replay-map'
if not dest.exists():
    z=subprocess.run(['python3','-B',str(source/'prepare-replay.py'),'map-rounds','--output',str(dest)],text=True,capture_output=True,check=True)
    (O/'practice-replay-map.txt').write_text(z.stdout+z.stderr)
mapping=read(source/'identity-reveal.json');comp=read(dest/'comparison.json');entries=[e for g in comp['groups'] for e in g['entries']];builds={v['alias']:v['id'] for v in mapping if v['task']=='map-rounds'}
replay=dict(all12=all(e['state']=='ready' and (dest/e['entry']).is_file() and compare(source/'firsts'/builds[e['alias']]/'site',dest/e['alias'])[1] for e in entries) and len(entries)==12,original=compare(source/'inputs/map-rounds',dest/'original'),task=(dest/'TASK.md').read_bytes()==(source/'inputs/map-rounds/TASK.md').read_bytes(),review=(dest/'REVIEW.md').is_file(),groups=len(comp['groups']))
write('prepare.json',dict(tasks=result,anonymousMap=replay));print([(v['task'],v['same'],v['practice'],v['reviewExists'],v['replay']) for v in result],replay)
