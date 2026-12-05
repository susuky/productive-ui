from pathlib import Path
import json,datetime,difflib,subprocess,urllib.request
root=Path('.')
configs=json.loads(Path('evidence/v08/current-input-new-product-refinement-9/report-input.json').read_text())
def put(p,d):p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
checks=[]
for c in configs:
 app=Path('docs/studies')/c['case']/f"refinement-{c['after']}"/'app/app.js'
 r=subprocess.run(['node','--check',str(app)],capture_output=True,text=True)
 checks.append({'command':['node','--check',str(app)],'exit_code':r.returncode,'output':r.stdout+r.stderr})
r=subprocess.run(['python3','scripts/check.py'],capture_output=True,text=True)
checks.append({'command':['python3','scripts/check.py'],'exit_code':r.returncode,'output':r.stdout+r.stderr})
assert all(c['exit_code']==0 for c in checks)
stamp=datetime.datetime.now(datetime.timezone.utc).isoformat()
ps=subprocess.check_output(['ps','-eo','args'],text=True)
owned=[x for x in ps.splitlines() if x.strip().startswith('node ') and any(y in x for y in ['current-input-new-product-refinement-9/driver.cjs','current-input-new-product-refinement-9/paired-meter-final.cjs','plain-brief-gear-refinement-3/focus-repair-verify.cjs'])]
assert not owned
results=[]
for c in configs:
 n=Path('docs/studies')/c['case']/f"refinement-{c['after']}"
 old=Path('docs/studies')/c['case']/f"refinement-{c['before']}"
 e=Path('evidence/v08')/c['raw']
 matrix=json.loads((e/'matched-layout.json').read_text())
 final=json.loads((e/'final-operations.json').read_text())
 logs=[json.loads(x) for x in (e/'operations.jsonl').read_text().splitlines() if x.strip()]
 failures=[x for x in logs if x.get('kind')=='failure']
 main_cleanup=json.loads((e/'browser-cleanup.json').read_text())
 paired_cleanup=json.loads((e/'paired-meter-cleanup.json').read_text())
 focus_cleanup=json.loads(Path('evidence/v08/plain-brief-gear-refinement-3/focus-repair-cleanup.json').read_text())
 assert main_cleanup['browserConnected']==False and paired_cleanup['browserConnected']==False and focus_cleanup['browserConnected']==False
 url=f"http://127.0.0.1:5840/studies/{c['case']}/refinement-{c['after']}/app/"
 http=urllib.request.urlopen(url).status
 cleanup={'main_driver':{'id':'6f180fd57b6649b59ff4d19bdc2c23a2','exit_code':0,'has_more':False,'contexts_closed':11},'paired_meter_worker':{'id':'e41bd9c2738144bcb2711c123a8e32d8','exit_code':0,'has_more':False,'contexts_closed':6},'focus_repair_worker':{'id':'67e6cc7205e340ceadffd004d18ad827','exit_code':0,'has_more':False,'contexts_closed':2},'total_owned_contexts_closed':19,'browsers_closed':3,'owned_node_processes_remaining':owned,'servers_started_or_stopped':0,'shared_5840_http_status':http}
 changes=[];patch=''
 for f in sorted((n/'app').iterdir()):
  prev=old/'app'/f.name
  if f.read_bytes()!=prev.read_bytes():
   changes.append('app/'+f.name)
   patch+=''.join(difflib.unified_diff(prev.read_text().splitlines(True),f.read_text().splitlines(True),fromfile=str(prev),tofile=str(f)))
 (n/'source.patch').write_text(patch)
 (n/'README.md').write_text(c['readme'])
 (n/'README.zh-TW.md').write_text(c['zh'])
 (n/'TASK.md').write_text('# '+c['title']+'\n\n'+c['scope']+'\n\nUse the real ordinary-cold-19 authored backup in matched before/after operation. Preserve the frozen source version and historical verdict; own only this refinement and evidence/v08/'+c['raw']+'/. No new score, public-index or main-Skill change, commit, push, shared-service shutdown or integrity mechanism.\n')
 method={'source':'evidence/v08/ordinary-cold-19/browser-worker.cjs','scope':'body and every descendant; html root excluded, matching cold19','before_any_mutation':'computed font sizes and line heights snapshotted together','font_size':'original computed px multiplied by exactly 2, assigned absolute px with important','line_height':'numeric px doubled; normal resolved through same-font offscreen normal line measurement before assignment','native_select_behavior':'Native SELECTs can report computed normal after receiving a numeric doubled inline line-height; exact numeric counts are recorded, not rounded up.','layout_dimensions_scaled':False,'viewport_zoom_used':False}
 compact=[]
 for m in matrix:
  row={'version':m['version'],'viewport':m['viewport'],'label':m['label'],'enlarged':m['enlarged'],'page_overflow':m['overflow']}
  if c['key']=='A':row.update({'normal_fields':m['normalFields'],'enlarged_fields':m['enlargedFields'],'add_action':m['action']})
  elif c['key']=='P':row.update({'normal_row':m['normal'],'enlarged_row':m['geometry']})
  else:row.update({'title_action':m['action'],'primary_after_unchanged_close':m['primary'],'touch_close':m['close']})
  compact.append(row)
 verification={'status':'frozen','frozen_at':stamp,'ready_url':url,'historical_score_changed':False,'new_score':None,'method':method,'matched_results':compact,'actual_final_operations':final,'paired_workspace_measurement':json.loads((e/'paired-meter-final.json').read_text()),'gates':checks,'source_changed_files':changes,'operation_attempts':sum(x.get('kind')=='attempt' for x in logs),'additional_paired_meter_states':2,'screenshots':len(list(e.glob('*.png'))),'preserved_failures':failures,'cleanup':cleanup}
 for fname in ['dirty-continuity-1.json','dirty-continuity-2.json','legacy-draft-compatibility.json','continuity-results.json','csv-reopened.json','focus-repair-verification.json']:
  if (e/fname).exists():verification[fname.removesuffix('.json')]=json.loads((e/fname).read_text())
 provenance={'status':'frozen','frozen_at':stamp,'source_copy':str(old/'app'),'owned_output':str(n),'owned_evidence':str(e),'frozen_review':'docs/reviews/v08/ordinary-cold-19/first-verdict.md','authored_fixture':'evidence/v08/ordinary-cold-19/'+c['fixture'],'source_inspection_authorized':True,'reproduced_before_editing':True,'data_loaded_through':'Actual product file input and confirmation where offered; no application-state injection','source_patch':'source.patch','prior_versions_or_verdicts_modified':False,'main_skill_or_public_index_modified':False,'new_score_assigned':False,'commit_or_push':False,'integrity_mechanism_added':False,'browser':'Installed Playwright Chromium through WebCodex ll1','font_method':method,'preserved_failure_files':[x.get('id') for x in failures],'cleanup':cleanup}
 if c['key']=='G':
  provenance['focus_followup']='Original no-pause continuity.js exposed scheduled focus redirect. Preserved first fields and failure. Focus-boundary run completed. Final source guards scheduled focus against a user move and captures its target; original continuity.js rerun unchanged with zero timed waits passed, followed by actual JSON download/fresh import and short touch close.'
  provenance['locator_correction']='Return button accessible name contains borrower context. First visible-text-only exact role probe timed out; actual observed row control completed return/Undo.'
 put(n/'verification.json',verification);put(n/'provenance.json',provenance);put(n/'ready.json',{'status':'ready','frozen_at':stamp,'url':url,'source_patch':'source.patch','verification':'verification.json','provenance':'provenance.json','score':None})
 put(e/'cleanup.json',cleanup);put(e/'gates.json',checks);put(e/'changed-files.json',changes)
 results.append({'case':c['key'],'frozen_at':stamp,'url':url,'docs':str(n),'evidence':str(e),'operation_attempts':verification['operation_attempts'],'screenshots':verification['screenshots'],'http':http,'changed_files':changes})
put(Path('evidence/v08/current-input-new-product-refinement-9/freeze-results.json'),results)
print(json.dumps({'results':results,'cleanup':cleanup,'checks':[{'command':x['command'],'exit_code':x['exit_code']} for x in checks]},ensure_ascii=False))
