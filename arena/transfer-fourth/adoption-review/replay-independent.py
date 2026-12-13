#!/usr/bin/env python3
"""Run the unchanged public preparer on a small copy without saved screenshots."""
import sys,os,tempfile,shutil,subprocess,json
from pathlib import Path as P
here=P(__file__).resolve().parent
public=P(sys.argv[1]).resolve()
out=P(sys.argv[2]).resolve()
out.mkdir(parents=True,exist_ok=False)
with tempfile.TemporaryDirectory(dir=out) as tmp:
 root=P(tmp)/'public';root.mkdir()
 for name in ('protocol.json','identity-reveal.json','prepare-replay.py'):shutil.copy2(public/name,root/name)
 for name in ('inputs','judging'):shutil.copytree(public/name,root/name)
 for ident in json.loads((root/'identity-reveal.json').read_text()):
  rid=ident['id'];d=root/'firsts'/rid;d.mkdir(parents=True)
  shutil.copy2(public/'firsts'/rid/'capture.json',d/'capture.json')
  (d/'site').symlink_to(public/'firsts'/rid/'site',target_is_directory=True)
 blind=P(tmp)/'prepared';blind.mkdir()
 for task in ('curve-desk','checkin-desk','map-rounds'):
  r=subprocess.run([sys.executable,'-B',root/'prepare-replay.py',task,'--output',blind/task],text=True,check=True,capture_output=True)
  print(r.stdout.splitlines()[0],flush=True)
  c=json.loads((blind/task/'comparison.json').read_text())
  assert all(e['state']=='ready' for g in c['groups'] for e in g['entries'])
  shutil.copy2(blind/task/'comparison.json',out/(task+'.json'))
 subprocess.run(['node',here/'operate.cjs',blind,out],check=True)
 subprocess.run([sys.executable,'-B',here/'own.py',out],env={**os.environ,'BLIND':str(blind)},check=True)

