from pathlib import Path
import json,shutil,socket,subprocess,contextlib,runpy,time
BASE=Path('/home/nvidia/ping/productive-ui')
ART=BASE/'.artifacts/kanso-evolution-77'
EV=BASE/'evidence/v08/kanso-evolution-77'
DOC=BASE/'docs/reviews/v08/kanso-evolution-77'
with (EV/'comparison-helper-replay-validation.log').open('w') as output:
 with contextlib.redirect_stdout(output):
  result=runpy.run_path(str(DOC/'compare-authored-complete.py'),run_name='complete_comparison_check')
assert not result['expected_differences']
ports={}
for port in [22977,22978,22979,22980,19544]:
 with socket.socket() as sock:
  sock.settimeout(.3)
  ports[str(port)]=sock.connect_ex(('127.0.0.1',port))==0
assert not any(ports[str(p)] for p in [22977,22978,22979,22980])
assert ports['19544']
names=['profile-transfer','workspace-before','profile-candidate','profile-source','workspace-source','profile-transfer-final','workspace-transfer','workspace-transfer-final']
removed=[]
for name in names:
 path=ART/name
 assert path.parent==ART
 pids=[]
 if name.startswith('profile'):
  for item in Path('/proc').glob('[0-9]*'):
   try:
    command=(item/'cmdline').read_bytes().replace(b'\0',b' ').decode(errors='replace')
    if '--user-data-dir='+str(path) in command and 'chrome' in command:pids.append(int(item.name))
   except OSError:pass
  assert not pids
 if path.exists():
  size=sum(p.stat().st_size for p in path.rglob('*') if p.is_file() and not p.is_symlink())
  shutil.rmtree(path)
  removed.append({'path':str(path),'logical_bytes_removed':size,'browser_pids':pids})
for name in ['.cache','.vite','.vite-temp']:
 path=ART/'candidate/node_modules'/name
 if path.is_dir() and not path.is_symlink():
  size=sum(p.stat().st_size for p in path.rglob('*') if p.is_file() and not p.is_symlink())
  shutil.rmtree(path)
  removed.append({'path':str(path),'logical_bytes_removed':size,'kind':'owned dependency cache'})
usage=shutil.disk_usage('/')
assert usage.used/usage.total<.8
commands=(EV/'worker-commands.jsonl').read_bytes().splitlines()
maxline=max(map(len,commands))
assert maxline<4096
cleanup={'at':time.time(),'removed':removed,'logical_bytes_removed':sum(p['logical_bytes_removed'] for p in removed),'kept_artifact_roots':[str(ART/n) for n in ['source-before','candidate','dist-final']],'retained_native_exports':['input-native-complete.zip','final-source-export.zip','transfer-after-whole-browser.zip'],'ports_listening':ports,'root_disk_used_fraction':usage.used/usage.total,'root_disk_available_bytes':usage.free,'worker_jsonl_max_line_bytes':maxline,'processes':[
 {'id':'1869a79eda2c4ab292ca451650b00ffa','kind':'final-source-runtime','outcome':'cancelled','exit_code':0,'has_more':False,'cursor':42},
 {'id':'10031808bcdf40909654e2ba1a4673c7','kind':'final-transfer-runtime','outcome':'cancelled','exit_code':0,'has_more':False,'cursor':42},
 {'id':'8f4f51db356e46a5aecc8d16aee1103d','kind':'preliminary-source-runtime','outcome':'cancelled','exit_code':0,'has_more':False,'cursor':42},
 {'id':'43b4af6bd828472eaf280ea2e5df4dab','kind':'preliminary-transfer-runtime','outcome':'cancelled','exit_code':0,'has_more':False,'cursor':42},
 {'id':'0fd0047030c54bdb916cfaf8356c45e4','kind':'worker1','outcome':'timed_out','exit_code':-9,'has_more':False,'cursor':213474},
 {'id':'aa266d2a1509413d8374171644c8717d','kind':'worker2','outcome':'closing-next'}]}
(EV/'resource-cleanup.json').write_text(json.dumps(cleanup,ensure_ascii=False,indent=2))
inventory={'evidence_files':sorted(p.name for p in EV.iterdir() if any(word in p.name for word in ['attempt','failed','failure','timeout'])),'source_patch_attempts':['apply-ui-changes.py','apply-ui-changes-corrected.py'],'command_log':'worker-commands.jsonl','transcripts':['worker-transcript-part1.txt','worker-transcript-part2.txt']}
(EV/'retained-attempts.json').write_text(json.dumps(inventory,ensure_ascii=False,indent=2))
print(json.dumps({'cleanup_removed_paths':len(removed),'removed_bytes':cleanup['logical_bytes_removed'],'ports':ports,'disk_used_fraction':cleanup['root_disk_used_fraction'],'worker_jsonl_max_line_bytes':maxline,'complete_comparison_pass':True,'retained_attempt_files':len(inventory['evidence_files'])}))
