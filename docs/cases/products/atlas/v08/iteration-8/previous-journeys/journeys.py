from pathlib import Path
import json,re,traceback
from uuid import uuid4
from playwright.sync_api import sync_playwright,expect
ROOT=Path('/home/nvidia/ping/training-atlas');OUT=Path(__file__).parent
setup=json.loads((ROOT/'.artifacts/v08/acceptance-probe/atlas-login.json').read_text());base=setup['baseUrl']
result={'checks':[],'errors':[],'created':[],'cleanup':[],'focus':[],'savedValues':[]}
def save():(OUT/'journey-results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
def check(name,okay,data=None):
 result['checks'].append({'name':name,'passed':bool(okay),'data':data});save();assert okay,name
def records(p,kind):
 r=p.request.get(base+'/v1/records/'+kind+'?limit=500');assert r.ok;return [x for x in r.json() if not x.get('deletedAt')]
def write(p,kind,entity,data,revision=0,action='put'):
 csrf=p.request.get(base+'/v1/auth/session').json()['csrf']
 r=p.request.post(base+'/v1/records/'+kind,headers={'x-csrf-token':csrf},data={'opId':str(uuid4()),'entityId':entity,'baseRevision':revision,'schemaVersion':1,'action':action,'data':data});assert r.ok,r.status;d=r.json();assert d['status']=='applied',d;return d
def create(p,kind,data):
 entity=str(uuid4());write(p,kind,entity,data);result['created'].append({'kind':kind,'id':entity});save();return entity
def sync(p):
 if p.locator('.sync-indicator:visible').count():
  p.locator('.sync-indicator:visible').click();expect(p.locator('.sync-indicator:visible')).to_contain_text('紀錄已同步',timeout=30000)
 else:
  p.get_by_role('button',name='裝置與同步',exact=True).click()
  dialog=p.get_by_role('dialog');dialog.get_by_role('button',name='立即同步',exact=True).click();expect(dialog.get_by_role('button',name='立即同步',exact=True)).to_be_enabled(timeout=30000);dialog.get_by_role('button',name='關閉',exact=True).click()
def open_train(p,session):
 p.goto(base+'/#/train?session='+session);expect(p.locator('.routine-block').first).to_be_visible(timeout=45000);p.wait_for_timeout(500)
def original_records(p):
 rows=[]
 for kind in ['sessions','blocks','sets']:
  rows += [{'kind':kind,'record':x} for x in records(p,kind) if x['id']==setup['activeId'] or x['data'].get('sessionId')==setup['activeId']]
 return sorted(rows,key=lambda x:(x['kind'],x['record']['id']))
def focus_observation(p,name):
 data=p.evaluate("""() => {
 const active=document.activeElement,row=active.closest('.training-pending-row');
 const rect=e=>e?.getBoundingClientRect().toJSON();
 const hit=e=>{if(!e)return false;const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!h&&(h===e||e.contains(h));};
 const nav=document.querySelector('.mobile-nav'),header=document.querySelector('.topbar'),b=row?.querySelector('.set-record-control button');
 const top=header.getBoundingClientRect().bottom,bottom=nav.getBoundingClientRect().top;
 const r=active.getBoundingClientRect(),q=b?.getBoundingClientRect();
 return {name:active.getAttribute('name'),label:active.getAttribute('aria-label'),value:active.value,rowId:row?.dataset.draftId,nextId:document.querySelector('tbody[data-next-set=true]:not([hidden]) tr')?.dataset.draftId,viewport:[innerWidth,innerHeight],field:rect(active),completion:rect(b),nav:rect(nav),fieldReachable:hit(active)&&r.top>=top&&r.bottom<=bottom,completionReachable:hit(b)&&q.top>=top&&q.bottom<=bottom,selectionStart:active.selectionStart,selectionEnd:active.selectionEnd,progress:document.querySelector('.session-set-progress')?.textContent};
 }""")
 data['checkpoint']=name;result['focus'].append(data);p.screenshot(path=str(OUT/('journey-'+name+'.png')),animations='disabled');save();return data
def layout(p):return p.locator('[data-overview-block]').evaluate_all("xs=>xs.map(x=>({id:x.dataset.overviewBlock,width:x.dataset.width}))")
def overview(p):
 p.goto(base+'/#/overview');expect(p.locator('.overview-block-grid')).to_be_visible(timeout=45000);p.wait_for_timeout(400)
def done(p):
 p.get_by_role('button',name='完成',exact=True).click();expect(p.get_by_role('button',name='編輯總覽',exact=True)).to_be_visible();expect(p.locator('.toast')).to_contain_text('已儲存')
original_layout=None;layout_changed=False;hidden_rhr=False;original_active=None
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True);context=browser.new_context(storage_state=setup['state'],viewport={'width':390,'height':640},locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block')
 p=context.new_page();p.clock.set_fixed_time(setup['at']);p.set_default_timeout(20000);p.on('pageerror',lambda e:result['errors'].append(str(e)))
 try:
  open_train(p,setup['activeId']);original_active=original_records(p);result['originalActiveBefore']=original_active
  field=p.locator('tbody[data-next-set=true]:not([hidden]) input[name=weight]').first;field.click();field.evaluate('el=>el.setSelectionRange(1,1)')
  initial=focus_observation(p,'normal-active-before-shrink-390x640')
  p.set_viewport_size({'width':390,'height':360});p.wait_for_timeout(400);short=focus_observation(p,'normal-active-short-390x360')
  check('normal active weight and completion remain above chrome after shrink',short['fieldReachable'] and short['completionReachable'])
  check('shrink preserves exact active set, value, and caret',all(initial[k]==short[k] for k in ['rowId','name','value','selectionStart','selectionEnd','nextId','progress']))
  p.set_viewport_size({'width':390,'height':640});p.wait_for_timeout(300);expanded=focus_observation(p,'normal-active-expand-390x640')
  check('expand preserves exact active set, value, and caret',all(initial[k]==expanded[k] for k in ['rowId','name','value','selectionStart','selectionEnd','nextId','progress']))
  exercise=create(p,'exercises',{'name':'Iteration 5 focus probe','trackingMode':'weight_reps','weightMode':'total','equipment':'槓鈴'})
  session=create(p,'sessions',{'name':'Iteration 5 focus probe','date':setup['date'],'status':'active','entryMode':'during_training'})
  block1=create(p,'blocks',{'sessionId':session,'exerciseId':exercise,'nameSnapshot':'Iteration 5 first exercise','position':0})
  block2=create(p,'blocks',{'sessionId':session,'exerciseId':exercise,'nameSnapshot':'Iteration 5 second exercise','position':1})
  ids=[]
  for block,pos,status in [(block1,0,'completed'),(block1,1,'planned'),(block1,2,'planned'),(block2,0,'planned')]:
   data={'sessionId':session,'blockId':block,'exerciseId':exercise,'position':pos,'weight':60,'reps':5,'effort':7,'effortScale':'RPE','setKind':'work','status':status}
   if status=='planned':data['plannedSnapshot']={'weight':60,'reps':5,'setKind':'work'}
   ids.append(create(p,'sets',data))
  sync(p);open_train(p,session);p.evaluate('window.scrollTo(0,0)');p.set_viewport_size({'width':390,'height':360})
  row=p.locator('[data-draft-id="'+ids[1]+'"]')
  for name,value in [('weight','62.5'),('reps','6'),('effort','8')]:
   control=row.locator('[name='+name+']')
   control.focus()
   if name=='effort':control.select_option(value)
   else:control.fill(value)
   p.wait_for_timeout(180);o=focus_observation(p,'edit-'+name+'-390x360')
   check(name+' and same-row completion stay reachable',o['fieldReachable'] and o['completionReachable'] and o['value']==value)
  row.get_by_role('button',name='記錄第 2 組',exact=True).press('Enter')
  expect(row).to_have_attribute('data-record-status','completed');p.wait_for_timeout(500)
  o=focus_observation(p,'next-set-after-record-390x360')
  check('keyboard completion continues in next pending set',o['rowId']==ids[2] and o['name']=='weight' and o['fieldReachable'] and o['completionReachable'])
  row=p.locator('[data-draft-id="'+ids[2]+'"]');row.locator('[name=weight]').fill('63.75');row.locator('[name=reps]').fill('7');row.locator('[name=effort]').select_option('8.5')
  row.get_by_role('button',name='記錄第 3 組',exact=True).press('Enter');expect(row).to_have_attribute('data-record-status','completed');p.wait_for_timeout(500)
  first=p.locator('.routine-block').first;expect(first).to_have_class(re.compile('is-recorded-block'))
  o=focus_observation(p,'next-exercise-after-record-390x360');check('completed exercise folds and next exercise is ready',o['rowId']==ids[3] and o['name']=='weight' and o['fieldReachable'] and o['completionReachable'])
  first.locator('.set-completed-toggle').click();expect(first).not_to_have_class(re.compile('is-recorded-block'))
  revised=p.locator('[data-draft-id="'+ids[0]+'"]');revised.locator('[name=weight]').fill('61.25');revised.locator('[name=reps]').fill('4');revised.locator('[name=effort]').select_option('7.5')
  revised.get_by_role('button',name='儲存第 1 組修改',exact=True).click();expect(revised).to_have_attribute('data-record-status','completed')
  check('completed group reopens and exact values can be edited',revised.locator('[name=weight]').input_value()=='61.25')
  first.locator('.set-completed-toggle').click();expect(first).to_have_class(re.compile('is-recorded-block'))
  last=p.locator('[data-draft-id="'+ids[3]+'"]');last.locator('[name=weight]').fill('44.5');last.locator('[name=reps]').fill('9');last.locator('[name=effort]').select_option('6.5')
  last.get_by_role('button',name='記錄第 1 組',exact=True).click();expect(last).to_have_attribute('data-record-status','completed')
  p.get_by_role('button',name='儲存訓練',exact=True).click();expect(p.locator('.workout-editor')).to_have_count(0);sync(p)
  stored=next(x for x in records(p,'sessions') if x['id']==session)
  expected=[(61.25,4,7.5),(62.5,6,8),(63.75,7,8.5),(44.5,9,6.5)]
  stored_sets={x['id']:x for x in records(p,'sets')}
  for entity,values in zip(ids,expected):
   data=stored_sets[entity]['data'];result['savedValues'].append({'id':entity,**{k:data[k] for k in ['weight','reps','effort','effortScale','status']}})
   check('exact persisted values for synthetic set '+str(ids.index(entity)+1),tuple(data[k] for k in ['weight','reps','effort'])==values and data['status']=='completed')
  check('synthetic workout saved as completed',stored['data']['status']=='completed')
  p.reload();p.wait_for_timeout(600);open_train(p,session)
  for entity,values in zip(ids,expected):
   row=p.locator('[data-draft-id="'+entity+'"]');expect(row.locator('[name=weight]')).to_have_value(str(values[0]));expect(row.locator('[name=reps]')).to_have_value(str(values[1]));expect(row.locator('[name=effort]')).to_have_value(str(values[2]))
  check('completed workout reload shows exact weight reps and RPE',True)
  p.set_viewport_size({'width':320,'height':568});p.evaluate('window.scrollTo(0,0)');p.screenshot(path=str(OUT/'journey-completed-reload-320x568.png'),animations='disabled')
  overview(p);original_layout=layout(p);p.get_by_role('button',name='編輯總覽',exact=True).click();layout_changed=True
  sleep=p.locator('[data-overview-block=sleep]')
  while layout(p)[0]['id']!='sleep':sleep.get_by_role('button',name='往前移動',exact=True).click()
  sleep.locator('select').select_option('6')
  p.locator('[data-overview-block=rhr]').get_by_role('button',name='隱藏 靜息心率',exact=True).click();hidden_rhr=True
  chosen=layout(p);done(p);sync(p);p.reload();expect(p.locator('.overview-block-grid')).to_be_visible(timeout=45000)
  check('custom order half-width and hidden choice survive save/reload',layout(p)==chosen and p.locator('[data-overview-block=rhr]').count()==0)
  p.get_by_role('button',name='編輯總覽',exact=True).click();p.locator('[data-overview-block=workout] select').select_option('12');p.get_by_role('button',name='取消',exact=True).click()
  check('cancel preserves all saved custom choices',layout(p)==chosen)
  p.set_viewport_size({'width':1440,'height':960});p.evaluate('window.scrollTo(0,0)');p.wait_for_timeout(400);p.screenshot(path=str(OUT/'journey-custom-hidden-1440x960.png'),animations='disabled')
 except Exception as e:
  result['errors'].append(str(e));(OUT/'journey-failure.txt').write_text(traceback.format_exc())
  try:p.screenshot(path=str(OUT/'journey-failure.png'),animations='disabled')
  except:pass
 finally:
  if layout_changed and original_layout:
   try:
    overview(p);p.get_by_role('button',name='編輯總覽',exact=True).click()
    if hidden_rhr:p.locator('.overview-hidden-blocks').get_by_role('button',name='靜息心率',exact=True).click()
    for index,item in enumerate(original_layout):
     block=p.locator('[data-overview-block="'+item['id']+'"]')
     while next(i for i,x in enumerate(layout(p)) if x['id']==item['id'])>index:block.get_by_role('button',name='往前移動',exact=True).click()
     block.locator('select').select_option(item['width'])
    done(p);sync(p);p.reload();expect(p.locator('.overview-block-grid')).to_be_visible(timeout=45000)
    check('original layout restored exactly through controls without reset',layout(p)==original_layout)
   except Exception as e:result['errors'].append('layout restore: '+str(e))
  for created in reversed(result['created']):
   try:
    row=next((x for x in records(p,created['kind']) if x['id']==created['id']),None)
    if row:write(p,created['kind'],created['id'],row['data'],row['revision'],'delete')
    result['cleanup'].append(created|{'deleted':True})
   except Exception as e:result['cleanup'].append(created|{'deleted':False,'error':str(e)})
  if original_active is not None:
   result['originalActiveAfter']=original_records(p)
   result['checks'].append({'name':'original normal active workout and exact set data unchanged','passed':result['originalActiveAfter']==original_active,'data':None})
  result['checks'].append({'name':'no runtime page errors or journey failures','passed':not result['errors'],'data':None})
  save();context.close();browser.close()
print(json.dumps({'checks':result['checks'],'errors':result['errors'],'cleanup':result['cleanup']},ensure_ascii=False))
raise SystemExit(0 if all(x['passed'] for x in result['checks']) and not result['errors'] and all(x['deleted'] for x in result['cleanup']) else 1)
