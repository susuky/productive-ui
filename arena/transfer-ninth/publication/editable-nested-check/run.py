START=__import__('datetime').datetime.now(__import__('datetime').timezone.utc).isoformat()
from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,tarfile,io,shutil,sys
ROOT=Path.cwd()
BASE=ROOT/'.artifacts/joint-iteration/transfer-ninth'
HERE=BASE/'publication/editable-nested-check'
WORK=HERE/'work'
assert not WORK.exists()
WORK.mkdir(parents=True)
PUBLIC=WORK/'arena/transfer-ninth'
REF=subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip()
manifest=json.loads((BASE/'publication/editable-sources.json').read_text())
ids=['j17','j24']
paths=['LICENSE']
for rid in ids:
    prefix='arena/transfer-ninth/firsts/'+rid+'/'
    paths.append(prefix+'delivery.json')
    paths.extend(prefix+x for x in (manifest['runs'][rid]['copyFromFirst'] if rid=='j24' else ['site']))
data=subprocess.check_output(['git','archive',REF,*paths])
with tarfile.open(fileobj=io.BytesIO(data)) as t:t.extractall(WORK,filter='data')
PUBLIC.mkdir(parents=True,exist_ok=True)
for task in ['translate','svg']:
    shutil.copytree(BASE/'inputs'/task,PUBLIC/'inputs'/task,ignore=shutil.ignore_patterns('node_modules','__pycache__'))
(PUBLIC/'identity-reveal.json').write_text(json.dumps([{'id':x,'task':'translate' if x=='j17' else 'svg'} for x in ids],indent=2)+'\n')
p=PUBLIC/'publication';(p/'public-rebuild').mkdir(parents=True)
shutil.copy2(BASE/'publication/editable-sources.json',p/'editable-sources.json')
shutil.copy2(BASE/'preparation/public-rebuild/package.json',p/'public-rebuild/package.json')
shutil.copy2(BASE/'publication/prepare-editable-draft.py',PUBLIC/'prepare-editable.py')
rows=[]
for rid in ids:
    out=WORK/'editable'/rid
    cp=subprocess.run([sys.executable,str(PUBLIC/'prepare-editable.py'),rid,'--output',str(out)],capture_output=True,text=True)
    (HERE/(rid+'-prepare.log')).write_text(cp.stdout+cp.stderr)
    row={'id':rid,'prepareExitCode':cp.returncode,'sourceRevision':REF,'state':'failed','commands':[]}
    rows.append(row)
    if cp.returncode==0:
        instructions=json.loads(cp.stdout)
        for num,argv in enumerate(instructions['commands']):
            step=subprocess.run(argv,cwd=out,capture_output=True,text=True,timeout=90)
            (HERE/f'{rid}-step-{num}.log').write_text(step.stdout+step.stderr)
            row['commands'].append({'argv':argv,'exitCode':step.returncode})
            if step.returncode:break
        if all(x['exitCode']==0 for x in row['commands']):
            row['state']='built' if instructions['commands'] else 'copied-static'
            row['entryExists']=(out/'site/index.html').is_file()
    row['finishedAt']=datetime.now(timezone.utc).isoformat()
    (HERE/'result.json').write_text(json.dumps({'startedAt':START,'firstsRevision':REF,'originalInputs':'Frozen ninth-study inputs; not yet published.','builds':rows,'browserVerification':'pending'},indent=2)+'\n')
    print(json.dumps(row),flush=True)
    if row['state']=='failed':sys.exit(1)
