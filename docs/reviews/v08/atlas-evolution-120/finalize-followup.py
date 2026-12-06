import datetime,difflib,signal
for context in [ctxFB,ctxFA]:
 try:await context.close()
 except Exception as failure:print('Closed browser transport',type(failure).__name__)
for child in [runtimeFB,runtimeFA]:
 if child.poll() is None:child.terminate()
 await asyncio.to_thread(child.wait,10)
try:await pw.stop()
except Exception as failure:print('Closed Playwright transport',type(failure).__name__)
remaining=browser_processes()
for line in remaining:os.kill(int(line.split()[0]),signal.SIGTERM)
for _ in range(50):
 if not browser_processes():break
 await asyncio.sleep(.1)
assert not browser_processes()
assert not any(port_open(p) for p in [24232,24233])
for name in ['runtime-followup-before','runtime-followup-after','profile-followup-before','profile-followup-after']:
 if (W/name).exists():shutil.rmtree(W/name)
shutil.copyfile(E/'cleanup.json',E/'initial-freeze/cleanup.json')
followup={'frozen_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'request':'Root found inconsistent child selector scope after initial freeze.','reachability':'Native exercise replacement after selecting weighted_time retains historical reps. trackingFields in apps/web/src/lib/training.ts explicitly appends observed historical metrics.','native_confirmation':followupConfirms,'fixture':str((E/'followup-native-mixed-fixture.atlas').relative_to(P)),'fixture_record_count':21,'scope_change':'Every newly added row, child, input minimum and label rule uses the same weight + reps AND NOT seconds/meters predicate.','before':json.loads((E/'followup-before-targeted-layout.json').read_text()),'after':json.loads((E/'followup-after-targeted-layout.json').read_text()),'keyboard_save_reload':json.loads((E/'followup-native-keyboard-save-reload.json').read_text()),'initial_full_matrix_and_continuity_preserved':True,'width_observation':'Initial paired profiles provided 273px and 288px content columns. Full-width equality was not claimed. The regular row retains the same values, 32px fonts, numeric 51.2px input line heights, relative 147.390625px value bottom, native RPE normal/auto, and one-row value alignment. The supplementary finite-animation wait was cancelled after its already-completed keyboard/save/reload gate.','build':json.loads((E/'followup-candidate-checks.json').read_text()),'original_frozen_artifacts':['docs/reviews/v08/atlas-evolution-120/initial-freeze','evidence/v08/atlas-evolution-120/initial-freeze','.artifacts/atlas-evolution-120/dist-frozen-initial']}
assert [x['value'] for x in followup['after'][1]['controls'] if x['tag'] in ['INPUT','SELECT']]==['35','30','12','7']
assert followup['after'][0]['display']=='grid' and followup['after'][1]['display']=='flex'
assert all(row['all_value_controls_within_horizontal_viewport'] for row in followup['after'])
(D/'followup-results.json').write_text(json.dumps(followup,ensure_ascii=False,indent=2))
manifest=json.loads((D/'source-manifest.json').read_text())
manifest.update(frozen_utc=followup['frozen_utc'],phase='Final freeze after bounded selector-scope follow-up',initial_freeze=str(D/'initial-freeze/source-manifest.json'),followup_results=str(D/'followup-results.json'))
patch=[]
for item in manifest['files']:
 rel=item['path'];before=(E/'preimages'/rel).read_bytes();after=(S/rel).read_bytes()
 assert (A/rel).read_bytes()==before
 (E/'source'/rel).write_bytes(after)
 item['after_bytes']=len(after);item['actual_equals_preimage_at_freeze']=True
 patch.extend(difflib.unified_diff(before.decode().splitlines(keepends=True),after.decode().splitlines(keepends=True),fromfile='a/'+rel,tofile='b/'+rel))
(D/'source-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
(D/'source.patch').write_text(''.join(patch))
shutil.rmtree(W/'dist-frozen');(W/'dist-candidate').rename(W/'dist-frozen')
bench=json.loads((D/'benchmarks.json').read_text())
bench['followup']={'results':'docs/reviews/v08/atlas-evolution-120/followup-results.json','initial_matrix_dist':str(W/'dist-frozen-initial'),'final_dist':str(W/'dist-frozen'),'scope':'Primary matrix and full continuity were completed on initial freeze. Final selector-only follow-up was checked on representative original weight/reps and native mixed metrics. Original results remain unchanged.'}
(D/'benchmarks.json').write_text(json.dumps(bench,ensure_ascii=False,indent=2))
cleanup={'completed_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'initial_main_fresh_runtime_exit_codes':offline_gate['runtime_exit_codes'],'followup_runtime_exit_codes':[runtimeFB.returncode,runtimeFA.returncode],'owned_ports_listening':{str(p):port_open(p) for p in [24232,24233]},'owned_browser_processes':browser_processes(),'remaining_artifacts':[p.name for p in W.iterdir()],'removed_owned_followup_runtime_profiles':['runtime-followup-before','runtime-followup-after','profile-followup-before','profile-followup-after'],'df_h':dfcheck(),'actual_four_source_files_equal_preimages':True,'managed_driver_remaining':'b1ae7706f87d43d2898b94f4e7a355fb; closes after final document writes'}
(E/'cleanup.json').write_text(json.dumps(cleanup,ensure_ascii=False,indent=2))
# Keep the replay on the recorded fixed pair of owned ports.
replay=D/'replay-candidate.py'
text_replay=replay.read_text().replace("parser.add_argument('--port',type=int,default=24233)\nparser.add_argument('--fresh-port',type=int,default=24232)\n","")
text_replay=text_replay.replace("args=parser.parse_args()","args=parser.parse_args()\nargs.port=24233;args.fresh_port=24232")
text_replay=text_replay.replace("  if (args.port,args.fresh_port)!=(24233,24232):\n   raise ValueError('Use ports 24233/24232 for the recorded whole-restart replay')\n","")
replay.write_text(text_replay)
print('FINAL FOLLOWUP FROZEN',manifest['candidate_dist'])
print('CLEANUP',cleanup)
