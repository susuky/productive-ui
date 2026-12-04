from pathlib import Path
import json, threading, http.server, datetime, traceback, csv, html, sys
from contextlib import contextmanager
from playwright.sync_api import sync_playwright
ROOT=Path.cwd();WORK=Path(__file__).resolve().parent
if WORK.name=='evidence':WORK=WORK.parent
OUT=WORK/'evidence';APP_ROUTE='/'+str(WORK.relative_to(ROOT))+'/'
requested=set(sys.argv[1:])
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
fixture=json.loads((WORK/'entered-work.json').read_text())['origins'][0]['localStorage'][0]
expected=json.loads(fixture['value'])
measure=(ROOT/'skills/productive-ui/scripts/measure-workspace.mjs').read_text().replace('export function','function')
audit=(ROOT/'skills/productive-ui/scripts/audit-interface.mjs').read_text().replace('export function','function')
report={'started_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'fixture':'entered-work.json','checks':{},'audits':{},'browser_errors':[]}
def saved(page):return json.loads(page.evaluate("localStorage.getItem('mend-saturday-plan-v1')"))
def shot(page,name):page.screenshot(path=str(OUT/(name+'.png')))
def measure_for(page,selector,records=None,text=None):
 opts={'workspace':selector}
 if records:opts['records']=records
 if text:opts['text']=text
 return page.evaluate('opts=>measureWorkspace(opts)',opts)
def visible_control(page,selector):
 value=measure_for(page,selector)
 assert value['workspace']['fullyVisible'],(selector,value)
 return value
def fail_writes(page,active=True):
 page.evaluate("""active=>{
  if(!window.actualSetItem){window.actualSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(window.failWrites&&k==='mend-saturday-plan-v1')throw new DOMException('Test quota exceeded','QuotaExceededError');return window.actualSetItem.call(this,k,v)}}
  window.failWrites=active;
 }""",active)
@contextmanager
def session(size=(390,640),route=APP_ROUTE,seed=True):
 state={'cookies':[],'origins':[{'origin':base,'localStorage':[fixture]}]} if seed else {'cookies':[],'origins':[]}
 ctx=browser.new_context(viewport={'width':size[0],'height':size[1]},device_scale_factor=1,storage_state=state,accept_downloads=True)
 ctx.add_init_script(measure+'\n'+audit+'\nwindow.measureWorkspace=measureWorkspace;window.auditInterface=auditInterface;')
 page=ctx.new_page();page.set_default_timeout(6000)
 page.on('pageerror',lambda error:report['browser_errors'].append(str(error)))
 try:
  page.goto(base+route if route.startswith('/') else route,wait_until='networkidle')
  yield page
 finally:ctx.close()
def run(name,callback):
 if requested and name not in requested:return
 try:
  value=callback();report['checks'][name]={'passed':True,'result':value}
  print('PASS '+name,flush=True)
 except Exception as error:
  report['checks'][name]={'passed':False,'error':str(error),'traceback':traceback.format_exc()}
  print('FAIL '+name+' '+str(error),flush=True)

def viewport_flow(label,size):
 with session(size) as p:
  assert saved(p)==expected
  shot(p,'after-'+label)
  report['audits'][label+'-default']=p.evaluate("auditInterface({root:'body'})")
  p.locator('[data-edit="s2"]').click()
  metrics=measure_for(p,'#volunteer-options','.vol-option','.vol-option strong')
  assert metrics['records']['fullyVisible']==4,metrics
  assert metrics['pageOverflowPx']==0
  buttons={name:visible_control(p,selector) for name,selector in [('save','#session-form [type=submit]'),('cancel','#cancel-edit'),('close','#close-editor')]}
  report['audits'][label+'-assignment']=p.evaluate("auditInterface({root:'#editor'})")
  shot(p,'after-'+label+'-assignment')
  before_scroll=p.evaluate('scrollY')
  p.locator('[name=volunteer][value=p4]').check()
  p.locator('#session-form [type=submit]').click()
  assert not p.locator('#editor').evaluate('(el)=>el.open')
  changed=saved(p)
  assert len(changed['sessions'])==6 and len(changed['history'])==len(expected['history'])+1
  assert changed['history'][:-1]==expected['history']
  assert changed['history'][-1]==expected['sessions']
  assert p.locator('[data-id=s2].is-updated').count()==1
  assert p.evaluate('document.activeElement.dataset.edit')=='s2'
  assert set(next(s for s in changed['sessions'] if s['id']=='s2')['volunteers'])=={'p1','p3','p4'}
  for item,original in zip(changed['sessions'],expected['sessions']):
   if item['id']!='s2':assert item==original
   else:
    assert {k:v for k,v in item.items() if k!='volunteers'}=={k:v for k,v in original.items() if k!='volunteers'}
  if label=='phone':shot(p,'after-assignment-saved')
  p.reload(wait_until='networkidle');assert saved(p)==changed
  p.locator('#undo').click();assert saved(p)==expected
  p.locator('#undo').click()
  assert saved(p)['sessions']==expected['history'][0] and saved(p)['history']==[]
  assert p.locator('#undo').is_disabled()
  assert p.evaluate('document.activeElement.id')!='undo'
  return {'volunteers':metrics,'controls':buttons,'entered_sessions_and_existing_history_preserved':True,'save_reopen_reload_undo':True,'scroll_before':before_scroll}

def time_states():
 with session() as p:
  p.locator('[data-edit=s2]').click()
  values=[]
  for name,start,end in [('missing-end','10:00',''),('missing-start','','11:30'),('reversed','10:00','09:00'),('outside-hours','07:00','08:30')]:
   p.locator('#start').fill(start);p.locator('#end').fill(end)
   statuses=p.locator('.vol-option small').all_text_contents()
   assert not any(statuses),(name,statuses)
   assert p.locator('#availability').inner_text()==''
   assert p.locator('#time-message').inner_text()
   p.locator('#session-form [type=submit]').click()
   assert p.locator('#editor').evaluate('(el)=>el.open') and saved(p)==expected
   values.append({'state':name,'message':p.locator('#time-message').inner_text(),'statuses':statuses,'focused':p.evaluate('document.activeElement.id')})
   if name in ['missing-end','reversed']:shot(p,'after-'+name)
  p.locator('#start').fill('10:00');p.locator('#end').fill('11:30')
  assert p.locator('#time-message').inner_text()==''
  assert p.locator('.vol-option small').all_text_contents()==['Busy 09:30–10:45','Busy 11:00–12:30','Available','Available']
  for person in ['p1','p2','p3','p4']:p.locator('[name=volunteer][value='+person+']').uncheck()
  assert p.locator('#availability').inner_text()==''
  p.locator('#session-form [type=submit]').click()
  assert next(s for s in saved(p)['sessions'] if s['id']=='s2')['volunteers']==[]
  p.locator('#undo').click();assert saved(p)==expected
  return values

def reschedule():
 with session((320,568)) as p:
  p.locator('[data-edit=s2]').click()
  assert p.locator('#use-slot').is_visible()
  assert p.locator('#start').get_attribute('id')=='start'
  shot(p,'after-adjacent-time-suggestion')
  p.locator('#use-slot').click()
  assert p.locator('#start').input_value()=='10:45' and p.locator('#end').input_value()=='12:15'
  assert 'Everyone selected is available' in p.locator('#availability').inner_text()
  p.locator('#session-form [type=submit]').click()
  changed=next(s for s in saved(p)['sessions'] if s['id']=='s2')
  assert changed['start']=='10:45' and changed['end']=='12:15'
  p.locator('#undo').click();assert saved(p)==expected
  return {'requested_suggestion':'10:45–12:15','saved_then_undone':True}

def action_loop(route,label):
 with session(route=route) as p:
  actions=[]
  p.locator('[data-id=s2] [data-overlap-person=p1]').click();actions.append('Open overlap')
  p.locator('[name=keep-session][value=s2]').check();actions.append('Keep Priya on Clothes worth keeping')
  assert 'will need a volunteer' in p.locator('#overlap-message').inner_text()
  if label=='after':shot(p,'after-cover-warning')
  p.locator('#overlap-apply').click();actions.append('Save assignment')
  if label=='before':
   assert p.locator('#overlap-editor').evaluate('(el)=>el.open')
   p.locator('#overlap-apply').click();actions.append('Done')
  assert not p.locator('#overlap-editor').evaluate('(el)=>el.open')
  updated=saved(p)
  assert next(s for s in updated['sessions'] if s['id']=='s1')['volunteers']==[]
  assert all((s['start'],s['end'])==(o['start'],o['end']) for s,o in zip(updated['sessions'],expected['sessions']))
  focused=p.evaluate("({tag:document.activeElement.tagName,id:document.activeElement.id,session:document.activeElement.dataset.edit,text:document.activeElement.innerText})")
  if label=='after':
   assert focused['session']=='s1' and focused['text']=='Assign'
   shot(p,'after-overlap-saved')
  p.locator('#undo').click();assert saved(p)==expected
  return {'actions':actions,'activation_count':len(actions),'returned_focus':focused,'undo_restored_original':True}

def overlap_context(size,label):
 with session(size) as p:
  p.locator('#filter').select_option('p1')
  p.locator('[data-notes=s2]').click() if size[0]<720 else None
  p.locator('[data-id=s2] [data-overlap-person=p1]').click()
  shot(p,'after-'+label+'-overlap')
  report['audits'][label+'-overlap']=p.evaluate("auditInterface({root:'#overlap-editor'})")
  visible_control(p,'#overlap-apply');visible_control(p,'#close-overlap')
  p.locator('#overlap-apply').click()
  assert not p.locator('#overlap-editor').evaluate('(el)=>el.open')
  assert p.locator('#filter').input_value()=='p1'
  assert 'volunteer=p1' in p.url
  if size[0]<720:assert 'notes=s2' in p.url
  after=saved(p);p.reload(wait_until='networkidle');assert saved(p)==after
  assert p.locator('#filter').input_value()=='p1'
  p.locator('#undo').click();assert saved(p)==expected
  if size[0]<720:assert p.locator('[data-notes=s2]').get_attribute('aria-expanded')=='true'
  return {'person_filter_retained':True,'open_notes_retained':size[0]<720,'save_reload_undo':True}

def overlap_queue():
 with session() as p:
  p.locator('#conflict-filter').click()
  for pair in [('s1','p1'),('s4','p4')]:
   p.locator('[data-id='+pair[0]+'] [data-overlap-person='+pair[1]+']').click()
   p.locator('#overlap-apply').click()
   assert not p.locator('#overlap-editor').evaluate('(el)=>el.open')
  assert p.locator('#conflict-count').inner_text()=='0'
  assert p.locator('#empty h3').inner_text()=='No overlaps left.'
  assert p.evaluate('document.activeElement.id')=='clear-filter'
  shot(p,'after-overlaps-complete')
  p.locator('#clear-filter').click();assert p.locator('.session').count()==6
  assert p.locator('#conflict-filter').get_attribute('aria-pressed')=='false'
  p.locator('#undo').click();assert p.locator('#conflict-count').inner_text()=='1'
  return {'two_saved_overlaps_return_directly':True,'completed_filter_has_useful_focus':True,'show_all_and_undo':True}

def assignment_failure():
 with session((390,480)) as p:
  p.locator('[data-edit=s2]').click();p.locator('[name=volunteer][value=p4]').check()
  fail_writes(p)
  p.locator('#session-form [type=submit]').click()
  assert p.locator('#editor').evaluate('(el)=>el.open')
  assert 'Could not save' in p.locator('#form-message').inner_text()
  assert p.locator('[name=volunteer][value=p4]').is_checked()
  assert saved(p)==expected
  for selector in ['#session-form [type=submit]','#cancel-edit','#close-editor']:visible_control(p,selector)
  shot(p,'after-assignment-failure')
  fail_writes(p,False);p.locator('#session-form [type=submit]').click()
  assert not p.locator('#editor').evaluate('(el)=>el.open') and len(saved(p)['history'])==2
  p.locator('#undo').click();assert saved(p)==expected
  return {'failed_write_retained_input_and_original_store':True,'retry_saved_and_closed':True,'short_controls_reachable':True}

def overlap_failure():
 with session((320,568)) as p:
  p.locator('[data-id=s2] [data-overlap-person=p1]').click()
  p.locator('[name=keep-session][value=s2]').check()
  fail_writes(p);p.locator('#overlap-apply').click()
  assert 'Could not save' in p.locator('#overlap-message').inner_text()
  assert p.locator('[name=keep-session][value=s2]').is_checked() and saved(p)==expected
  for selector in ['#overlap-apply','#overlap-cancel','#close-overlap']:visible_control(p,selector)
  shot(p,'after-overlap-failure')
  fail_writes(p,False);p.locator('#overlap-apply').click()
  assert not p.locator('#overlap-editor').evaluate('(el)=>el.open')
  changed=saved(p)
  fail_writes(p);p.locator('#undo').click();assert saved(p)==changed
  fail_writes(p,False);p.locator('#undo').click();assert saved(p)==expected
  return {'failed_choice_retained':True,'retry_closed_to_assignment':True,'undo_failure_then_retry':True}

def handover_failure():
 with session((390,480)) as p:
  p.locator('[data-notes=s4]').click();p.locator('[data-note-edit=s4]').click()
  note=next(s for s in expected['sessions'] if s['id']=='s4')['notes']+'\nBring the repaired oak stool to the front desk.'
  p.locator('#note-text').fill(note)
  fail_writes(p);p.locator('#note-form [type=submit]').click()
  assert 'Could not save' in p.locator('#note-message').inner_text() and saved(p)==expected
  for selector in ['#note-form [type=submit]','#close-note','#cancel-note']:visible_control(p,selector)
  shot(p,'after-note-failure')
  p.locator('#close-note').click()
  p.locator('[data-note-edit=s4]').click();assert p.locator('#note-text').input_value()==note
  fail_writes(p,False);p.locator('#note-form [type=submit]').click()
  assert not p.locator('#note-editor').evaluate('(el)=>el.open')
  assert p.locator('#notes-s4').inner_text().startswith(note)
  p.reload(wait_until='networkidle')
  assert p.locator('[data-notes=s4]').get_attribute('aria-expanded')=='true'
  assert next(s for s in saved(p)['sessions'] if s['id']=='s4')['notes']==note
  p.locator('#undo').click();assert saved(p)==expected
  return {'failed_note_retained_after_close_reopen':True,'retry_saved':True,'expanded_notes_reload_and_undo':True}

def keyboard_and_long_content():
 with session((390,480)) as p:
  p.locator('[data-edit=s4]').click()
  p.keyboard.press('Tab');p.keyboard.press('Escape')
  assert not p.locator('#editor').evaluate('(el)=>el.open')
  assert p.evaluate('document.activeElement.dataset.edit')=='s4'
  p.locator('[data-edit=s4]').click();p.locator('#session-details summary').click()
  title='Chairs, stools & small fixes — hand repair, careful sanding, spare parts and oak stool collection'
  p.locator('#title').fill(title)
  prevented=p.locator('#title').evaluate("""el=>{const e=new KeyboardEvent('keydown',{key:'Enter',isComposing:true,bubbles:true,cancelable:true});el.dispatchEvent(e);return e.defaultPrevented}""")
  assert prevented and p.locator('#editor').evaluate('(el)=>el.open') and saved(p)==expected
  p.locator('#session-form [type=submit]').click()
  p.locator('[data-edit=s4]').click()
  assert p.locator('#title').input_value()==title, {'actual':p.locator('#title').input_value(),'expected':title,'saved':saved(p)}
  assert p.locator('#title').is_visible() or p.locator('#editor-heading').inner_text()==title
  p.locator('[name=volunteer][value=p2]').check()
  visible_control(p,'#session-form [type=submit]')
  shot(p,'after-short-long-title')
  p.locator('#session-form [type=submit]').click();assert not p.locator('#editor').evaluate('(el)=>el.open')
  return {'escape_returned_to_source':True,'synthetic_composition_enter_prevented':True,'long_title_assignment_saved_with_short_controls':True}

def exports():
 with session((1440,900)) as p:
  files={}
  for kind in ['csv','html']:
   p.locator('.export summary').click()
   with p.expect_download() as info:p.locator('#export-'+kind).click()
   download=info.value
   path=OUT/download.suggested_filename;download.save_as(str(path));files[kind]=str(path.relative_to(ROOT))
  with (OUT/'mend-saturday-rota.csv').open(encoding='utf-8-sig',newline='') as f:rows=list(csv.DictReader(f))
  assert len(rows)==6
  for row,item in zip(rows,expected['sessions']):
   assert row['Session']==item['title'] and row['Notes']==item['notes'] and row['Start']==item['start'] and row['End']==item['end']
  exported=(OUT/'mend-saturday-rota.html').read_text()
  for item in expected['sessions']:
   assert html.escape(item['title']) in exported and html.escape(item['notes']) in exported
  p.locator('.export summary').click();p.keyboard.press('Escape')
  assert not p.locator('.export').evaluate('(el)=>el.open')
  p.evaluate('window.print=()=>{window.printInvoked=true}')
  p.locator('.export summary').click();p.locator('#print').click()
  assert p.evaluate('window.printInvoked') and not p.locator('.export').evaluate('(el)=>el.open')
  p.emulate_media(media='print');shot(p,'after-print');p.emulate_media(media='screen')
  p.set_viewport_size({'width':390,'height':640})
  p.goto((OUT/'mend-saturday-rota.html').as_uri(),wait_until='load')
  assert p.locator('article').count()==6
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  shot(p,'after-export')
  return {'downloads':files,'six_sessions_and_entered_notes_in_both':True,'print_control_invoked':True,'standalone_html_offline':True}

def undo_history_focus():
 with session((390,480)) as p:
  p.locator('#undo').click()
  assert saved(p)['sessions']==expected['history'][0] and saved(p)['history']==[]
  assert p.locator('#undo').is_disabled()
  assert p.evaluate('document.activeElement.dataset.edit')=='s4'
  return {'existing_history_restored':True,'focus_on_restored_session':'s4'}

def offline():
 with session((390,640),route=(WORK/'index.html').as_uri(),seed=False) as p:
  assert saved(p)==expected
  p.locator('[data-edit=s2]').click();p.locator('[name=volunteer][value=p4]').check();p.locator('#session-form [type=submit]').click()
  changed=saved(p);p.reload(wait_until='load');assert saved(p)==changed
  p.locator('#undo').click();assert saved(p)==expected
  return {'file_url_assignment_save_reload_undo':True}

with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True)
 try:
  for label,size in [('desktop',(1440,900)),('phone',(390,640)),('narrow',(320,568)),('short',(390,480))]:
   run(label+'-assignment',lambda l=label,s=size:viewport_flow(l,s))
  run('incomplete-invalid-and-empty-selection',time_states)
  run('requested-rescheduling',reschedule)
  run('baseline-complete-action-loop',lambda:action_loop('/docs/studies/repair-cafe/fifth/','before'))
  run('ninth-complete-action-loop',lambda:action_loop(APP_ROUTE,'after'))
  for label,size in [('desktop',(1440,900)),('phone',(390,640)),('narrow',(320,568)),('short',(390,480))]:
   run(label+'-overlap-context',lambda l=label,s=size:overlap_context(s,l))
  run('overlap-queue-and-completion',overlap_queue)
  run('assignment-failure-retry',assignment_failure)
  run('overlap-and-undo-failure-retry',overlap_failure)
  run('handover-failure-reopen-retry',handover_failure)
  run('keyboard-and-long-content',keyboard_and_long_content)
  run('real-exports-and-print',exports)
  run('offline-file',offline)
  run('undo-history-focus',undo_history_focus)
 finally:browser.close()
server.shutdown();server.server_close()
report['finished_at']=datetime.datetime.now(datetime.timezone.utc).isoformat()
report['passed']=all(x['passed'] for x in report['checks'].values()) and not report['browser_errors']
(OUT/('verification-followup.json' if requested else 'verification.json')).write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps({'passed':report['passed'],'checks':{k:v['passed'] for k,v in report['checks'].items()},'errors':report['browser_errors'],'audits':{k:{'findings':v.get('findings'),'manual':v.get('manual')} for k,v in report['audits'].items()}},indent=2))
raise SystemExit(0 if report['passed'] else 1)
