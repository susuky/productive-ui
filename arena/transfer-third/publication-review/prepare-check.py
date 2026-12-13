from pathlib import Path
from subprocess import run
import json,shutil,shlex
D=Path(__file__).resolve().parent
test=D/'local-prepare'
test.mkdir()
(test/'scripts').mkdir()
shutil.copy2('scripts/arena-run.mjs',test/'scripts')
for f in ['domain-protocol.json','confirmation/protocol.json','third-cohort/protocol.json','fourth-cohort/protocol.json','transfer-cohort/protocol.json','transfer-second/protocol.json','transfer-third/protocol.json','competitors.json','run.example.json']:
 p=Path('arena')/f
 (test/p).parent.mkdir(parents=True,exist_ok=True)
 shutil.copy2(p,test/p)
for part in ('inputs','judging'):shutil.copytree('arena/transfer-third/'+part,test/'arena/transfer-third'/part)
ui=json.loads((D/'ui.json').read_text())
outputs=[]
for c in ui['logs'][0]['run']:
 args=shlex.split(c['cmd'])
 assert args[:3]==['node','scripts/arena-run.mjs','prepare']
 proc=run(args,cwd=test,capture_output=True,text=True)
 assert proc.returncode==0,proc.stderr
 meta=test/'.artifacts/arena'/args[args.index('--id')+1]/'run.json'
 data=json.loads(meta.read_text())
 assert data['task']==c['t'] and data['arm']==c['arm'] and data['budget']=={'seconds':900,'enforced':False,'tokens':None}
 source=test/'arena/transfer-third/inputs'/c['t']
 for file in source.rglob('*'):
  if file.is_file(): assert file.read_bytes()==(meta.parent/'candidate'/file.relative_to(source)).read_bytes()
 assert (test/c['judge'].split(' ')[1]).exists()
 outputs.append(dict(cmd=c['cmd'],out=proc.stdout,task=c['t'],arm=c['arm'],metadata=data))
(D/'prepared.json').write_text(json.dumps(outputs,indent=2))
print('Runs from copied commands',len(outputs))
