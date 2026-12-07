import difflib,shutil,datetime
assert all(x['classes']=='bn-resize-handle' for x in resize_proof if 'bn-resize-handle' in x['classes'])
assert sum('bn-resize-handle' in x['classes'] for x in resize_proof)==2
fresh_pids=owned_pids('profile-fresh-import')
context.close()
runtime.terminate()
fresh_exit=runtime.wait(timeout=20)
runtimeLog.close()
time.sleep(.3)
live={x['pid'] for x in processes()}
assert all(p not in live for p in fresh_pids+[runtime.pid])
assert not any(port_state()[str(p)] for p in range(24284,24288))
closed={'at':time.time(),'freshBrowserPids':fresh_pids,'freshRuntimePid':runtime.pid,'freshRuntimeExit':fresh_exit,'allPidsAbsent':True,'ports':port_state(),'allOwnedProfilePids':{name:owned_pids(name) for name in ['profile-baseline','profile-candidate','profile-fresh-import']}}
assert not any(closed['allOwnedProfilePids'].values())
(EV/'final-owned-runtime-closure.json').write_text(json.dumps(closed,ensure_ascii=False,indent=2))
changed=sorted(str(p.relative_to(ART/'preimages')) for p in (ART/'preimages').rglob('*') if p.is_file())
expected=['public/sw.js','src/App.tsx','src/components/NoteSurface.tsx','src/components/NoteTabs.tsx','src/writing-desk.css']
assert changed==expected
files=[];patch=''
for name in changed:
 pre=ART/'preimages'/name;post=ART/'candidate'/name;dst=ART/'postimages'/name
 dst.parent.mkdir(parents=True,exist_ok=True)
 dst.write_bytes(post.read_bytes())
 assert pre.read_bytes()==(R/name).read_bytes(),('Actual preimage changed',name)
 patch+=''.join(difflib.unified_diff(pre.read_text().splitlines(True),dst.read_text().splitlines(True),fromfile='a/'+name,tofile='b/'+name))
 files.append({'path':name,'preimage':str(pre),'postimage':str(dst),'preimageBytes':pre.stat().st_size,'postimageBytes':dst.stat().st_size,'actualMatchesPreimageAtFreeze':True})
(ART/'frontend.patch').write_text(patch)
outscope=[]
candidate_roots=['src','public','package.json','tsconfig.json','vite.config.ts','index.html']
for name in candidate_roots:
 p=ART/'candidate'/name
 for f in ([p] if p.is_file() else p.rglob('*')):
  if not f.is_file():continue
  rel=str(f.relative_to(ART/'candidate'))
  if rel not in changed and (not (R/rel).is_file() or f.read_bytes()!=(R/rel).read_bytes()):outscope.append(rel)
assert set(outscope)=={'src/workspace-modern.css','src/components/MarkdownPreview.tsx'},outscope
assert not (ART/'dist-frozen').exists()
shutil.move(str(ART/'candidate/dist'),str(ART/'dist-frozen'))
distfiles=[{'path':str(p.relative_to(ART/'dist-frozen')),'bytes':p.stat().st_size} for p in sorted((ART/'dist-frozen').rglob('*')) if p.is_file()]
manifest={'freezeAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'actualSourceRoot':str(R),'baselineDist':str(BASE/'.artifacts/release-integration-133/dist-integrated-actual'),'baselineNativeFixture':str(SOURCE/'native-export-a.zip'),'selectedComposition':'A','files':files,'patch':str(ART/'frontend.patch'),'frozenDist':str(ART/'dist-frozen'),'distFileCount':len(distfiles),'distTotalBytes':sum(f['bytes'] for f in distfiles),'distFiles':distfiles,'buildCommand':'npm run build (tsc --noEmit && vite build)','buildExit':0,'buildLog':str(EV/'build-final.log'),'nodeVersion':subprocess.check_output(['node','--version'],text=True).strip(),'nonScopedSourceDifferencesAtFreeze':outscope,'sourceMutations':'Only the five owned candidate frontend files; actual source remains read-only','finalDesktopRowsPx':[129,129,129,129],'finalDesktopTotalRowsPx':516,'managedDriverProcess':'e8f8dcdfcc5d48cf81b4ed3941092b18','ownedPorts':[24284,24285,24286,24287],'runtimeClosure':str(EV/'final-owned-runtime-closure.json')}
(ART/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
emit({'freeze':str(ART/'manifest.json'),'files':changed,'distFiles':len(distfiles),'distBytes':manifest['distTotalBytes'],'outOfScopeSourceDifferences':outscope,'allOwnedRuntimeClosed':closed})
