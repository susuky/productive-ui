# Actual App.tsx changed again after preparation; retain the first prepared evidence.
attempt=repo/'evidence/v08/release-integration-49/kanso-prepared-attempt-1'
assert not attempt.exists()
shutil.copytree(k49integratedEvidence,attempt)
changes=[]
for name in k49allPaths:
 current=(k40actual/name).read_bytes()
 if current==k49integratedBefore[name]:continue
 paths=[k49integration/(suffix+'-'+Path(name).name) for suffix in ['after-latest','before-latest','current-latest']]
 for path,value in zip(paths,[k49integratedAfter[name],k49integratedBefore[name],current]):path.write_bytes(value)
 result=subprocess.run(['git','merge-file','-p',*map(str,paths)],capture_output=True)
 assert result.returncode==0,(name,result.stdout.decode(),result.stderr.decode())
 delta=''.join(difflib.unified_diff(k49integratedBefore[name].decode().splitlines(True),current.decode().splitlines(True),fromfile='prepared/'+name,tofile='current/'+name))
 changes.append({'path':name,'concurrentPatch':delta,'method':'three-way-merge'})
 k49integratedBefore[name]=current;k49integratedAfter[name]=result.stdout
for name in k49allPaths:
 for kind,value in [('source-before',k49integratedBefore[name]),('source-after',k49integratedAfter[name])]:
  (k49integratedEvidence/kind/name).write_bytes(value)
(k49integratedEvidence/'source.patch').write_text(''.join(''.join(difflib.unified_diff(k49integratedBefore[name].decode().splitlines(True),k49integratedAfter[name].decode().splitlines(True),fromfile='a/'+name,tofile='b/'+name)) for name in k49allPaths))
write_json(k49integratedEvidence/'concurrent-source-refresh.json',{'at':datetime.now(timezone.utc).isoformat(),'changes':changes,'originalPreparedAttempt':'../kanso-prepared-attempt-1'})
print('REFRESHED_CURRENT_SOURCE',changes,flush=True)
exec(compile((k49doc/'06-integrate-actual.py').read_text(),'06-integrate-actual.py','exec'))
