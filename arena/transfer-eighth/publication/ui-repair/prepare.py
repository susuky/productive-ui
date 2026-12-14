"""Reproduce the public prepare commands in a disposable project rooted here."""
from pathlib import Path
import json, tempfile, subprocess, shutil, shlex,re
root=Path.cwd().parents[3]
result=[]
def events(name):return list(map(json.loads,Path('events/'+name+'.jsonl').read_text().splitlines()))
def event(name,op):return next(x for x in events(name) if x['action']==op)
with tempfile.TemporaryDirectory(dir='.') as path:
 w=Path(path)
 (w/'arena').symlink_to(root/'arena',target_is_directory=True)
 (w/'scripts').mkdir()
 for script in ['arena-run.mjs','render-arena-directory.mjs']:
  shutil.copy(root/'scripts'/script,w/'scripts'/script)
 docs=w/'docs/arena';docs.mkdir(parents=True)
 for folder in ['runs','v08']:
  (docs/folder).symlink_to(root/'docs/arena'/folder,target_is_directory=True)
 shutil.copy(root/'docs/arena/index.html',docs/'index.html')
 for task,op in [('central-320-b','conditions-cue-desk'),('central-320-b','switched-tool-loans'),('central-320-b','switched-sql-workspaces'),('deep-320-b','run-tool-loans')]:
  obs=event(task,op)
  cmd=shlex.split(obs['ops'])
  p=subprocess.run(cmd,cwd=w,text=True,capture_output=True)
  info={'source':task,'event':op,'command':obs['ops'],'code':p.returncode,'out':p.stdout,'err':p.stderr}
  result.append(info)
  assert p.returncode==0,info
  selected=obs['selector'].split(' · ')[0]
  expected=json.load(open(docs/'runs'/(selected+'.json')))
  work=w/'.artifacts/arena'/cmd[cmd.index('--id')+1]
  meta=json.load(open(work/'run.json'))
  info.update({'selected':selected,'run':meta,'guide':(work/'guide/GUIDE.md').is_file(),'startingPage':(work/'candidate'/meta['entry']).is_file() if 'index.html'!=meta['entry'] else 'new build'})
  for k in ['arm','task','skillSource','skillRevision','condition']:assert meta.get(k)==expected.get(k),(k,meta.get(k),expected.get(k))
  if meta['condition']=='no-skill':assert not info['guide']
  else:assert info['guide'] and (work/'guide/references').is_dir()
  assert (work/'candidate/TASK.md').is_file()
  print(meta['condition'],meta['arm'],meta['task'],info['guide'])
  shutil.rmtree(work)
 a=subprocess.run(['node','scripts/render-arena-directory.mjs'],cwd=w,text=True,capture_output=True)
 assert a.returncode==0,a.stderr
 def aliases(path):
  return [(arm,search[-74:]) for arm,search in re.findall(r'data-skill="(oil-ui|productive-ui)" data-search="([^"]*)"',path.read_text())]
 before,after=aliases(root/'docs/arena/index.html'),aliases(docs/'index.html')
 print(a.stdout, 'rendered aliases',after)
 assert len(after)==2 and before==after
 output={'prepared':result,'directory':{'output':a.stdout,'updatedAliases':after,'staticMatchesRenderer':before==after}}
 Path('events/cli.json').write_text(json.dumps(output,indent=2,ensure_ascii=False)+'\n')
