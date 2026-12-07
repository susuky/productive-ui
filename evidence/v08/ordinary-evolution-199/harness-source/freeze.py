import difflib
changed=[]
patch=[]
preimages=[]
for rel in source_files:
 baseline=W/'baseline'/rel
 candidate=W/'candidate'/rel
 current=ROOT/rel
 same=current.read_bytes()==baseline.read_bytes()
 preimages.append({'path':rel,'currentEquals197Preimage':same,'baselineBytes':baseline.stat().st_size,'candidateBytes':candidate.stat().st_size})
 assert same,'Concurrent canonical source change: '+rel
 for variant in ['baseline','candidate']:
  dst=E/'frozen-source'/variant/rel
  dst.parent.mkdir(parents=True,exist_ok=True)
  shutil.copyfile(W/variant/rel,dst)
  assert dst.read_bytes()==(W/variant/rel).read_bytes()
  dst.chmod(0o444)
 if baseline.read_bytes()!=candidate.read_bytes():
  changed.append(rel)
  patch.extend(difflib.unified_diff(baseline.read_text().splitlines(True),candidate.read_text().splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
assert len(changed)==7
(E/'implementation.patch').write_text(''.join(patch))
(E/'source-preimages.json').write_text(json.dumps(preimages,ensure_ascii=False,indent=2))
for src in W.glob('*.py'):
 dst=E/'harness-source'/src.name;dst.parent.mkdir(exist_ok=True);shutil.copyfile(src,dst)
for server in servers:server.shutdown();server.server_close()
servers=[]
pw.stop()
ports=[]
for port in [24420,24421,24422,24423]:
 sock=socket.socket()
 try:sock.bind(('127.0.0.1',port));ports.append({'port':port,'free':True})
 except OSError:ports.append({'port':port,'free':False})
 finally:sock.close()
profile_dirs=[str(p) for p in (W/'profiles').iterdir()] if (W/'profiles').exists() else []
usage=shutil.disk_usage('/')
assert usage.used/usage.total<.8
assert not profile_dirs
inspection=[
'stillwork-baseline-cold.png','stillwork-candidate-cold.png','stillwork-baseline-transfer.png','stillwork-candidate-transfer.png',
'stillwork-baseline-matched-original-document.png','stillwork-candidate-matched-original-document.png',
'manri-baseline-matched-after-one-undo.png','manri-candidate-matched-after-one-undo.png',
'stillwork-text2x-cold-filled.png','stillwork-text2x-transfer.png','manri-text2x-after-native-undo.png',
'stillwork-phone320short-cold-filled.png','stillwork-phone320short-transfer.png','manri-phone320short-after-native-undo.png',
'chrome200-native-zoom-control.png','stillwork-chrome200-transfer-settled.png','manri-chrome200-after-undo-settled.png']
assert all((E/f).is_file() for f in inspection)
freeze={'frozenAt':datetime.now(timezone.utc).isoformat(),'taskId':'2defcf954d99468084867bce8cac9583','role':'implementation builder after independently sealed ordinary-cold-197','candidates':{'Stillwork':53,'MANRI':20},'priorInputs':{'Stillwork':52,'MANRI':19,'BookshopUnchanged':16},'changedFiles':changed,'sourceFilesBound':source_files,'snapshotMethod':'direct byte-for-byte copies; direct comparisons; no hashes/checksums/fingerprints','currentCanonicalStillEquals197Preimages':True,'candidateRoot':str(W/'candidate'),'patch':'implementation.patch','originalNativeInputs':'original-inputs/','completeDiffFiles':sorted(p.name for p in E.glob('*complete-differences.json')),'personallyInspectedScreens':inspection,'nativeUndoSystem':'browser native; no custom system introduced','wholeBrowserRestart':{'oldPid':3680149,'coldPid':3719479,'oldExitedBeforeLaunch':True,'sourceServersStopped':True,'offlineBeforeFirstNavigation':True},'nativeChrome200':{'outer':[1440,900],'innerBefore':[1440,813],'innerAfter':[720,406],'dprBefore':1,'dprAfter':2},'descendantText2x':{'rootBefore':'16px','rootAfter':'16px','actualNodeMeasurements':'observations.jsonl'},'phoneViewport':[320,450],'ownedPorts':ports,'remainingOwnedProfiles':profile_dirs,'diskUsedPercent':usage.used/usage.total*100,'scoring':'none; sealed 197 scores preserved','canonicalPromotion':'parent task','driverStatus':'running only to seal output; EOF and final exit record follow'}
(E/'freeze.json').write_text(json.dumps(freeze,ensure_ascii=False,indent=2))
record('freeze',freeze)
print('PATCH_BEGIN')
print(''.join(patch))
print('PATCH_END')
