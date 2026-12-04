from pathlib import Path
import json,re
from uuid import uuid4
from playwright.sync_api import sync_playwright,expect
repo=Path('/home/nvidia/ping/training-atlas');out=repo/'.artifacts/v08/iteration-4'
setup=json.loads((repo/'.artifacts/v08/acceptance-probe/atlas-login.json').read_text());base=setup['baseUrl']
result={'checks':[],'errors':[],'created':[],'cleanup':[]}
def check(name,okay,data=None):
 result['checks'].append({'name':name,'passed':bool(okay),'data':data});save();assert okay,name
def save():(out/'journey-results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
def layout(p):return p.locator('[data-overview-block]').evaluate_all("xs=>xs.map(x=>({id:x.dataset.overviewBlock,width:x.dataset.width}))")
def overview(p):
 p.goto(base+'/#/overview');expect(p.locator('.overview-block-grid')).to_be_visible(timeout=45000);p.wait_for_timeout(400);p.evaluate('window.scrollTo(0,0)')
def edit(p):p.get_by_role('button',name='編輯總覽',exact=True).click()
def done(p):
 p.get_by_role('button',name='完成',exact=True).click();expect(p.get_by_role('button',name='編輯總覽',exact=True)).to_be_visible();expect(p.locator('.toast')).to_contain_text('已儲存')
def records(p,kind):
 r=p.request.get(base+'/v1/records/'+kind+'?limit=500');assert r.ok;return [x for x in r.json() if not x.get('deletedAt')]
def write(p,kind,entity,data,revision=0,action='put'):
 csrf=p.request.get(base+'/v1/auth/session').json()['csrf'];r=p.request.post(base+'/v1/records/'+kind,headers={'x-csrf-token':csrf},data={'opId':str(uuid4()),'entityId':entity,'baseRevision':revision,'schemaVersion':1,'action':action,'data':data});assert r.ok,r.status;d=r.json();assert d['status']=='applied',d;return d
def create(p,kind,data):
 entity=str(uuid4());write(p,kind,entity,data);result['created'].append({'kind':kind,'id':entity});save();return entity
def sync(p):
 p.locator('.sync-indicator:visible').click();expect(p.locator('.sync-indicator:visible')).to_contain_text('紀錄已同步',timeout=30000)
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True);context=browser.new_context(storage_state=setup['state'],viewport={'width':320,'height':568},locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block');p=context.new_page();p.set_default_timeout(15000);p.clock.set_fixed_time(setup['at']);p.on('pageerror',lambda e:result['errors'].append(str(e)))
 try:
  overview(p);original=layout(p)
  check('saved lower-chart width retains hero composition',p.locator('.has-dashboard-composition').count()==1 and next(x['width'] for x in original if x['id']=='hrv-trend')=='4')
  p.get_by_role('button',name='裝置與同步',exact=True).click();dialog=p.get_by_role('dialog');expect(dialog).to_contain_text('訓練與手動紀錄');expect(dialog.get_by_role('button',name='立即同步',exact=True)).to_be_visible();dialog.get_by_role('button',name='立即同步',exact=True).click();expect(dialog.get_by_role('button',name='立即同步',exact=True)).to_be_enabled(timeout=30000);check('phone device dialog retains actual sync action',True);dialog.get_by_role('button',name='關閉',exact=True).click()
  p.get_by_role('button',name='更多功能',exact=True).click();dialog=p.get_by_role('dialog');settings=dialog.locator('a[href="#/settings/data"]');expect(settings).to_be_visible();settings.click();expect(p).to_have_url(re.compile('/settings/data'));check('phone More keeps data and settings reachable',True);overview(p)
  edit(p);p.evaluate('window.scrollTo(0,0)');p.screenshot(path=str(out/'after-edit-320x568.png'),animations='disabled')
  check('short-phone save and cancel targets remain reachable',p.get_by_role('button',name='完成',exact=True).evaluate("el=>{const r=el.getBoundingClientRect();return r.right<=innerWidth&&r.top>=0&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===el}"))
  p.locator('[data-overview-block="recovery"] select').select_option('6')
  p.locator('[data-overview-block="quick"]').get_by_role('button',name='往前移動',exact=True).click()
  p.locator('[data-overview-block="rhr"]').get_by_role('button',name='隱藏 靜息心率',exact=True).click()
  changed=layout(p)
  p.evaluate("""() => {const put=IDBObjectStore.prototype.put;window.layoutProbePut=put;let once=true;IDBObjectStore.prototype.put=function(value,...args){if(once&&this.name==='records'&&value.kind==='preferences'&&value.data.key==='overview_layout'){once=false;throw Error('Layout write probe');}return put.call(this,value,...args);};}""")
  p.get_by_role('button',name='完成',exact=True).click();expect(p.locator('.overview-layout-settings [role=alert]')).to_contain_text('Layout write probe')
  check('failed layout write keeps draft and retry',layout(p)==changed and p.get_by_role('button',name='完成',exact=True).is_enabled());p.screenshot(path=str(out/'after-custom-save-failure-320x568.png'),animations='disabled')
  p.evaluate('() => {IDBObjectStore.prototype.put=window.layoutProbePut;}');done(p);p.evaluate('window.scrollTo(0,0)');p.screenshot(path=str(out/'after-custom-save-320x568.png'),animations='disabled')
  check('saved feedback visible after acknowledged layout write',p.locator('.toast').is_visible())
  p.reload();expect(p.locator('.overview-block-grid')).to_be_visible(timeout=45000);check('order width hidden choices survive immediate reload',layout(p)==changed and p.locator('.has-dashboard-composition').count()==0)
  edit(p);p.locator('[data-overview-block="workout"] select').select_option('12');p.get_by_role('button',name='取消',exact=True).click();check('cancel leaves saved custom layout intact',layout(p)==changed)
  edit(p);p.get_by_role('button',name='重設版面',exact=True).click();done(p);p.reload();expect(p.locator('.has-dashboard-composition')).to_be_visible(timeout=45000)
  check('reset restores default widths and hidden modules',p.locator('[data-overview-block="rhr"]').count()==1 and p.locator('[data-overview-block="hrv-trend"]').get_attribute('data-width')=='6')
  p.set_viewport_size({'width':1440,'height':960});p.evaluate('window.scrollTo(0,0)');p.wait_for_timeout(700);p.screenshot(path=str(out/'after-default-overview-1440x960.png'),animations='disabled')
  edit(p);p.locator('[data-overview-block="hrv-trend"] select').select_option('4');done(p);p.reload();expect(p.locator('.overview-block-grid')).to_be_visible(timeout=45000);check('original fixture layout restored exactly',layout(p)==original)
  p.set_viewport_size({'width':390,'height':640});p.get_by_role('button',name='繼續訓練',exact=True).click();expect(p.locator('.routine-block').first).to_be_visible(timeout=45000);check('overview enters original active workout',setup['activeId'] in p.url)
  expect(p.locator('.routine-block').first.locator('.training-pending-row[data-record-status=planned]').first.locator('input[name=weight]')).to_be_visible();check('next set input remains usable',True)
  exercise=create(p,'exercises',{'name':'Iteration 4 completion probe','trackingMode':'weight_reps','weightMode':'total','equipment':'槓鈴'})
  session=create(p,'sessions',{'name':'Iteration 4 completion probe','date':setup['date'],'status':'active','entryMode':'during_training'})
  block=create(p,'blocks',{'sessionId':session,'exerciseId':exercise,'nameSnapshot':'Iteration 4 completion probe','position':0})
  set_id=create(p,'sets',{'sessionId':session,'blockId':block,'exerciseId':exercise,'position':0,'weight':60,'reps':5,'setKind':'work','status':'planned','plannedSnapshot':{'weight':60,'reps':5,'setKind':'work'}})
  sync(p);p.goto(base+'/#/train?session='+session);expect(p.locator('.session-top h2')).to_have_text('Iteration 4 completion probe')
  row=p.locator('.training-pending-row').first;row.locator('input[name=weight]').fill('62.5');row.locator('input[name=reps]').fill('6');row.get_by_role('button',name='記錄第 1 組',exact=True).click();expect(p.locator('[data-draft-id="'+set_id+'"]')).to_have_attribute('data-record-status','completed');p.get_by_role('button',name='儲存訓練',exact=True).click();expect(p.locator('.workout-editor')).to_have_count(0);sync(p)
  stored=next(x for x in records(p,'sessions') if x['id']==session);setrow=next(x for x in records(p,'sets') if x['id']==set_id)
  check('workout entry recording and completion persisted',stored['data']['status']=='completed' and setrow['data']['status']=='completed' and setrow['data']['weight']==62.5 and setrow['data']['reps']==6)
  p.screenshot(path=str(out/'after-training-completed-390x640.png'),animations='disabled')
  check('no runtime page errors',not result['errors'])
 finally:
  for created in reversed(result['created']):
   try:
    row=next((x for x in records(p,created['kind']) if x['id']==created['id']),None)
    if row:write(p,created['kind'],created['id'],row['data'],row['revision'],'delete')
    result['cleanup'].append(created|{'deleted':True})
   except Exception as e:result['cleanup'].append(created|{'deleted':False,'error':str(e)})
  save();context.close();browser.close()
print(json.dumps(result,ensure_ascii=False))
