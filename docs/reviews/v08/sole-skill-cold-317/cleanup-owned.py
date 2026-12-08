from pathlib import Path
import os,json,socket,shutil,datetime
base=Path('/home/nvidia/ping/productive-ui');D=base/'docs/reviews/v08/sole-skill-cold-317';E=base/'evidence/v08/sole-skill-cold-317';A=base/'.artifacts/sole-skill-cold-317'
owned=[]
for p in Path('/proc').iterdir():
 if not p.name.isdigit() or int(p.name)==os.getpid():continue
 try:
  args=(p/'cmdline').read_bytes().split(b'\0');args=[a.decode(errors='replace') for a in args if a];comm=(p/'comm').read_text().strip()
  profile=any(a.startswith('--user-data-dir='+str(A)+'/') for a in args)
  controller=len(args)>1 and (args[1].startswith(str(D)+'/') or args[1].startswith('docs/reviews/v08/sole-skill-cold-317/'))
  display=comm=='Xvfb' and ':26417' in args
  if profile or controller or display:owned.append({'pid':int(p.name),'comm':comm,'args':args})
 except OSError:pass
ports=[]
for port in range(26400,26420):
 s=socket.socket();s.settimeout(.25)
 try:s.connect(('127.0.0.1',port));closed=False
 except OSError:closed=True
 finally:s.close()
 ports.append({'port':port,'closed':closed})
assert not owned,owned
assert all(x['closed'] for x in ports),ports
removed=[]
for p in A.iterdir():
 if p.is_dir() and (p.name.startswith('profile-') or p.name=='pw-downloads'):
  removed.append(p.name);shutil.rmtree(p)
result={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'ownedChromeServerControllerXvfbProcesses':owned,'ports':ports,'removedOwnedTemporaryDirectories':removed,'preserved':['first-source','final-source','original input','original files','native downloads and copies','raw first failures','browser traces','official source snapshots']}
(E/'cleanup.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));(A/'cleanup-receipt.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
guids={'641af557-6747-49d7-8d1c-c01852e2cd6f','bbb1a240-8ffb-4752-b5f5-fe6e269034c1','0b05de0b-61ee-457a-8775-24e7199750e2','28d5e137-7f2d-45e5-944b-43e887134087','97b8fb7b-d3af-4364-bb06-2ba19e949d0c'}
rows=[]
with (E/'runtime-events.jsonl').open() as f:
 for line in f:
  x=json.loads(line);v=x.get('value',{});guid=(v.get('guid') or v.get('completion',{}).get('guid')) if isinstance(v,dict) else None
  if guid in guids:rows.append(x)
(E/'final-native-download-events.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
print(json.dumps({'cleanup':result,'finalNativeEvents':len(rows)},ensure_ascii=False,indent=2))
