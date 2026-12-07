import difflib, shutil, socket
changed = [
'apps/web/src/components/WorkoutForm.tsx',
'apps/web/src/pages/Plans.tsx',
'apps/web/src/lib/plan-schedule.ts',
'apps/web/src/lib/offline-backup.ts',
'apps/web/src/components/TrainingProgram.tsx',
'apps/web/src/components/TrainingProgram.css',
'apps/web/src/components/MediaAttachments.tsx',
'apps/web/src/components/MediaAttachments.css',
'apps/web/src/components/TodayOverview.tsx',
'apps/web/src/components/TodayWorkspace.css',
'apps/web/src/styles/shell.css',
'apps/web/src/components/ui.tsx']
initial_paths={f['path'] for f in inputs['files']}
parts=[]; manifest=[]
for rel in changed:
    new=(S/rel).read_text()
    existing=rel in initial_paths
    old=(EV/'preimages'/rel).read_text() if existing else ''
    assert old != new, rel
    patch=''.join(difflib.unified_diff(old.splitlines(keepends=True),new.splitlines(keepends=True),fromfile='a/'+rel if existing else '/dev/null',tofile='b/'+rel))
    parts.append('diff --git a/'+rel+' b/'+rel+'\n'+patch)
    manifest.append({'path':rel,'change':'modified' if existing else 'added','beforeBytes':len(old.encode()),'afterBytes':len(new.encode())})
(DOC/'frontend.patch').write_text(''.join(parts))
(EV/'changed-frontend-files.json').write_text(json.dumps(manifest,indent=2))
pr=subprocess.run(['patch','--dry-run','--batch','-R','-p1','-d',str(S),'-i',str(DOC/'frontend.patch')],text=True,capture_output=True,timeout=30)
(EV/'patch-reverse-dry-run.log').write_text(pr.stdout+pr.stderr)
print('PATCH_DRY_RUN',pr.returncode,pr.stdout,pr.stderr)
assert pr.returncode==0
before_edit=unpack_native(EV/'native/delivery-after-edit.atlas')
base_rows=[f for f in before_edit['records'] if f['type']=='record']
ids={f['value']['id'] for f in base_rows}
after_original=[f for f in delivery_plan['records'] if f['type']=='record' and f['value']['id'] in ids]
original_diff=all_differences(base_rows,after_original)
header_diff=all_differences([f for f in before_edit['records'] if f['type']!='record'],[f for f in delivery_plan['records'] if f['type']!='record'])
(EV/'native/delivery-after-plan-original-records-diff.json').write_text(json.dumps(original_diff,ensure_ascii=False,indent=2))
(EV/'native/delivery-after-plan-header-full-diff.json').write_text(json.dumps(header_diff,ensure_ascii=False,indent=2))
(EV/'native/delivery-edit-to-plan-complete-frames-diff.json').write_text(json.dumps(all_differences(before_edit['records'],delivery_plan['records']),ensure_ascii=False,indent=2))
assert original_diff==[]
print('ORIGINAL_RECORDS_AFTER_PLAN',len(base_rows),len(after_original),'FULL_DIFF',original_diff,'HEADER_DIFF',header_diff)
print('BUILD_ENTRY',delivery_entry,'TYPECHECK',deliverytype.poll())
assert deliverytype.poll()==0
close_browser('delivery')
pw.stop()
for name,proc in servers.items():
    if proc.poll() is None: stop_server(name)
for name,proc in servers.items():
    assert proc.poll() is not None, name
ports={}
for port in [24510,24511,24512,24513]:
    sock=socket.socket(); sock.settimeout(1)
    ports[str(port)]=sock.connect_ex(('127.0.0.1',port)); sock.close()
assert all(code!=0 for code in ports.values()),ports
check=subprocess.run(['pgrep','-af','[.]artifacts/atlas-evolution-208/profile-'],text=True,capture_output=True)
assert check.returncode==1,check.stdout
removed=[]
for name in ['oil-reference','before','current-before','candidate','final','delivery']:
    path=ART/('profile-'+name)
    if path.exists(): shutil.rmtree(path); removed.append(str(path))
disk=subprocess.run(['df','-h','/'],text=True,capture_output=True)
closeout={'time':datetime.now(timezone.utc).isoformat(),'buildEntry':delivery_entry,'source':str(S),'dist':str(ART/'delivery-dist'),'patch':str(DOC/'frontend.patch'),'frontendFiles':manifest,'typecheckExit':deliverytype.returncode,'patchReverseDryRunExit':pr.returncode,'originalRecordCount':len(base_rows),'originalRecordDiffAfterPlan':original_diff,'headerDiffAfterPlan':header_diff,'servers':{name:proc.returncode for name,proc in servers.items()},'privatePortConnectErrors':ports,'ownedChromePgrepExit':check.returncode,'removedProfiles':removed,'disk':disk.stdout,'driverExit':'quit next; final process completion recorded separately'}
(EV/'runtime-closeout.json').write_text(json.dumps(closeout,ensure_ascii=False,indent=2))
event('runtime-closeout',**{k:v for k,v in closeout.items() if k!='time'})
print('RUNTIME_CLOSED',json.dumps(closeout,ensure_ascii=False))
