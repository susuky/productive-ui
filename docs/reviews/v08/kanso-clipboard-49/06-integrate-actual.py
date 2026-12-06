assert all((k40actual/name).read_bytes()==k49integratedBefore[name] for name in k49allPaths), 'Owned files changed after prepared merge.'
k49allNames=subprocess.check_output(['git','ls-files','--cached','--others','--exclude-standard','-z'],cwd=k40actual).decode().split('\0')
k49allNames=sorted(set(name for name in k49allNames if name and (k40actual/name).is_file() and not (k40actual/name).is_symlink()))
k49unownedBefore={name:(k40actual/name).read_bytes() for name in k49allNames if name not in k49allPaths}
for name in k49allPaths:
 assert (k40actual/name).read_bytes()==k49integratedBefore[name]
 (k40actual/name).write_bytes(k49integratedAfter[name])
k49unownedChanges=[name for name,value in k49unownedBefore.items() if not (k40actual/name).exists() or (k40actual/name).read_bytes()!=value]
assert not k49unownedChanges,k49unownedChanges
k49build=repo/'.artifacts/kanso-clipboard-49/dist-integrated-actual'
k49buildHandle=(k49integratedEvidence/'actual-build.log').open('w')
k49buildProc=subprocess.Popen(['npm','run','build','--','--outDir',str(k49build)],cwd=k40actual,stdout=k49buildHandle,stderr=subprocess.STDOUT,start_new_session=True)
write_json(k49integratedEvidence/'source-integration.json',{'at':datetime.now(timezone.utc).isoformat(),'actualRepository':str(k40actual),'paths':k49allPaths,'actualFilesMatchedPreparedPreimage':True,'concurrentAppPropertyControlsRetained':b'<span className="record-property-controls"/>' in k49integratedAfter['src/App.tsx'],'unownedFilesCompared':len(k49unownedBefore),'unownedFilesChangedByIntegration':k49unownedChanges,'gitStage':False,'gitCommit':False,'backendSourceWritten':False,'databaseWrites':False,'buildPid':k49buildProc.pid})
print('KANSO49_SOURCE_INTEGRATED',{'files':len(k49allPaths),'unownedCompared':len(k49unownedBefore),'unownedChanged':k49unownedChanges,'buildPid':k49buildProc.pid},flush=True)
