import difflib,subprocess
selected_root=ART/'after';baseline_root=ART/'before'
source_out=EV/'source';source_out.mkdir(exist_ok=True)
changed=[];patch_parts=[];syntax=[]
for product,relative in paths.items():
 before_root=baseline_root/relative;after_root=selected_root/relative
 file_names=sorted({str(x.relative_to(before_root)) for x in before_root.rglob('*') if x.is_file()}|{str(x.relative_to(after_root)) for x in after_root.rglob('*') if x.is_file()})
 for name in file_names:
  before=before_root/name;after=after_root/name
  left=before.read_bytes() if before.exists() else b'';right=after.read_bytes() if after.exists() else b''
  if left==right:continue
  target_relative=str(Path(relative)/name)
  item={'product':product,'path':target_relative,'beforeBytes':len(left),'afterBytes':len(right),'newFile':not before.exists(),'deleted':not after.exists(),'sourceInput':'ec23cf7b4126dff07c93cacd9d7167ef501e0c45'}
  changed.append(item)
  if after.exists():
   target=source_out/target_relative;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(right)
  for line in difflib.unified_diff(left.decode().splitlines(keepends=True),right.decode().splitlines(keepends=True),fromfile='a/'+target_relative if before.exists()else'/dev/null',tofile='b/'+target_relative if after.exists()else'/dev/null'):
   patch_parts.append(line if line.endswith('\n') else line+'\n\\ No newline at end of file\n')
  if after.exists() and after.suffix=='.js':
   result=subprocess.run(['node','--check',str(after)],capture_output=True,text=True)
   syntax.append({'path':target_relative,'exitCode':result.returncode,'output':result.stdout+result.stderr})
(DOC/'source.patch').write_text(''.join(patch_parts))
manifest={'inputCommit':'ec23cf7b4126dff07c93cacd9d7167ef501e0c45','baseline':str(baseline_root.relative_to(ROOT)),'selected':str(selected_root.relative_to(ROOT)),'alternative':str((ART/'alternative-b').relative_to(ROOT)),'completeChangedFiles':str(source_out.relative_to(ROOT)),'patch':str((DOC/'source.patch').relative_to(ROOT)),'portablePackage':str((EV/'portable/bookshop-214-offline.zip').relative_to(ROOT)),'files':changed}
(DOC/'source-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
(DOC/'source-syntax.json').write_text(json.dumps(syntax,ensure_ascii=False,indent=2))
assert all(x['exitCode']==0 for x in syntax),syntax
print('SOURCE_PATCH_COMPLETE',len(changed),'FILES',len(syntax),'JS_CHECKS',len(''.join(patch_parts)),'PATCH_CHARS')
inputs={}
for k in paths:
 v=json.loads((EV/'native'/(k+'-input.json')).read_text())
 counts=({'notes':len(v['workspace']['notes'])} if k=='stillwork' else {'books':len(v['data']['books']),'reservations':len(v['data']['reservations'])} if k=='bookshop' else {'clientReferences':len(v['clientReferences'])} if k=='photography' else {'jobs':len(v['jobs']),'artworks':len(v['artworks'])} if k=='morrow' else {'records':len(v['records'])})
 inputs[k]={'path':'evidence/v08/ordinary-evolution-214/native/'+k+'-input.json','bytes':(EV/'native'/(k+'-input.json')).stat().st_size,'counts':counts}
(EV/'native/input-manifest.json').write_text(json.dumps(inputs,ensure_ascii=False,indent=2))
summary={'sourceInput':manifest['inputCommit'],'selectedSource':manifest['selected'],'completeProducts':list(paths),'inputManifest':'evidence/v08/ordinary-evolution-214/native/input-manifest.json','sourceFiles':len(changed),'syntaxChecks':syntax,'restore':{},'finalWholeCold':{},'originalDownloads':json.loads((EV/'native/original-download-results-final.json').read_text()),'portableEntries':json.loads((EV/'portable/manifest.json').read_text()),'nextSave':json.loads((EV/'native/independent-next-save-values.json').read_text()),'finalColdNextSave':json.loads((EV/'native/final-cold-next-save-values.json').read_text())}
for k in paths:
 summary['restore'][k]=json.loads((EV/'native'/(k+'-independent-full-restore-full-differences.json')).read_text())
 summary['finalWholeCold'][k]=json.loads((EV/'native'/(k+'-final-cold-whole-browser-full-differences.json')).read_text())
 for result in [summary['restore'][k],summary['finalWholeCold'][k]]:assert all(x['path']=='$.exportedAt'for x in result),(k,result)
summary['framePointerFixCold']=json.loads((EV/'native/frame-pointer-final-cold-full-differences.json').read_text())
assert all(x['path']=='$.exportedAt' for x in summary['framePointerFixCold'])
summary['restore']['owner']=json.loads((EV/'native/photography-owner-independent-restore-full-differences.json').read_text())
summary['finalWholeCold']['owner']=json.loads((EV/'native/photography-owner-final-cold-full-differences.json').read_text())
assert not summary['restore']['owner'] and not summary['finalWholeCold']['owner']
assert all(x['exact']for x in summary['originalDownloads'])
assert set(summary['nextSave'])==set(paths) and set(summary['finalColdNextSave'])==set(paths)
(DOC/'validation-summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2))
screens=[str(x.relative_to(ROOT)) for x in sorted((EV/'screens').glob('*.jpg'))]
(EV/'screenshot-index.json').write_text(json.dumps(screens,ensure_ascii=False,indent=2))
print('PROOF_MANIFEST_COMPLETE',len(summary['originalDownloads']),'EXACT_ORIGINAL_DOWNLOADS',len(screens),'SCREENS')
closing_chrome=[pid for pid in owned_descendants(os.getpid())if process_args(pid)and process_args(pid)[0].decode()==CHROME]
for name,ctx in list(contexts.items()):
 try:ctx.close();event('final-browser-closed',profile=name)
 except Exception as error:event('final-browser-already-closed',profile=name,error=str(error))
contexts.clear()
for name in list(servers):stop_server(name)
pw.stop()
remaining=[]
for pid in closing_chrome:
 try:
  state=Path('/proc/'+str(pid)+'/stat').read_text().rsplit(') ',1)[1].split()[0]
  if state!='Z':remaining.append(pid)
 except FileNotFoundError:pass
port_results={}
for port in [24570,24571,24572,24573]:
 with socket.socket()as sock:port_results[str(port)]=sock.connect_ex(('127.0.0.1',port))!=0
assert not remaining and all(port_results.values()),(remaining,port_results)
removed=[]
for profile in sorted(ART.glob('profile-*')):
 if profile.is_dir() and profile.parent==ART:
  shutil.rmtree(profile);removed.append(profile.name)
du=shutil.disk_usage('/')
closure={'allOwnedChromeExited':not remaining,'remainingOwnedChromePids':remaining,'privatePortsRefused':port_results,'serversRemaining':list(servers),'playwrightStopped':True,'removedOwnedInactiveProfiles':removed,'diskUsedPercent':round(du.used/du.total*100,2),'managedDriverExit':'to be drained after this checkpoint'}
(EV/'resource-closure.json').write_text(json.dumps(closure,indent=2));event('owned-resource-closure',**closure)
print('OWNED_RESOURCES_CLOSED',closure)
