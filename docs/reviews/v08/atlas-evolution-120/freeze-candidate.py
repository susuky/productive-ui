import difflib,datetime
stage=E/'source'
manifest={'task_id':'70b73359b5874e2db3d3d52ce8ac1eed','frozen_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'actual_source_read_only':str(A),'baseline_dist':str(BASE_DIST),'candidate_dist':str(W/'dist-frozen'),'files':[],'preimage_method':'Byte-for-byte copies of current actual frontend; direct byte equality checked at freeze.','builder_replacement_grade':None}
patch=[]
for rel in paths:
 before=(E/'preimages'/rel).read_bytes()
 assert (A/rel).read_bytes()==before,rel
 after=(S/rel).read_bytes()
 assert before!=after,rel
 out=stage/rel;out.parent.mkdir(parents=True,exist_ok=True);out.write_bytes(after)
 manifest['files'].append({'path':rel,'preimage':str(E/'preimages'/rel),'after':str(out),'preimage_bytes':len(before),'after_bytes':len(after),'actual_equals_preimage_at_freeze':True})
 patch.extend(difflib.unified_diff(before.decode().splitlines(keepends=True),after.decode().splitlines(keepends=True),fromfile='a/'+rel,tofile='b/'+rel))
(D/'source.patch').write_text(''.join(patch))
(D/'source-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
(W/'dist-candidate').rename(W/'dist-frozen')
shutil.copyfile(R/'start-thin-runtime.py',D/'start-thin-runtime.py')
cleanup={'completed_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'runtime_exit_codes':offline_gate['runtime_exit_codes'],'owned_ports_listening':{str(p):port_open(p) for p in [24232,24233]},'owned_browser_processes':browser_processes(),'removed_owned_runtime_profiles':['runtime-before','profile-before','profile-before-picker','runtime-main','runtime-fresh','profile-main','profile-fresh','profile-after-picker'],'remaining_artifacts':[p.name for p in W.iterdir()],'df_h':dfcheck(),'managed_driver_remaining':'b1ae7706f87d43d2898b94f4e7a355fb; closes after report writes','actual_source_preimage_equal':all(x['actual_equals_preimage_at_freeze'] for x in manifest['files'])}
(E/'cleanup.json').write_text(json.dumps(cleanup,ensure_ascii=False,indent=2))
print('FROZEN',manifest)
print('CLEANUP',cleanup)
print('PATCH', ''.join(patch))
print('LAYOUT KEYS',list(json.loads((E/'after-session-320x568-2x.json').read_text()).keys()))
print('AFTER SUMMARY', (E/'after-layout-summary.json').read_text()[:5000])
with (E/'project-check.log').open('w') as log:
 check=subprocess.Popen(['python3','scripts/check.py'],cwd=P,stdout=log,stderr=subprocess.STDOUT)
 checkExit=await asyncio.to_thread(check.wait)
(E/'project-check.json').write_text(json.dumps({'command':'python3 scripts/check.py','cwd':str(P),'exit_code':checkExit},indent=2))
print('PRODUCTIVE PROJECT CHECK',checkExit)
