from pathlib import Path
from playwright.sync_api import sync_playwright
import json,time,traceback
BASE=Path('/home/nvidia/ping/productive-ui')
evidence=BASE/'evidence/v08/release-integration-33/atlas/native'
evidence.mkdir(exist_ok=True,parents=True)
cred=json.loads((BASE/'.artifacts/root33-atlas-integrated/access.json').read_text())
origin='http://127.0.0.1:19510'
exchanges=[]
def record(name,value):
 (evidence/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
def snap(name,full=False,p=None):
 p.screenshot(path=str(evidence/(name+'.png')),full_page=full)
 (evidence/(name+'.txt')).write_text(p.locator('body').inner_text())
def collect(response):
 if response.url.endswith('/v1/sync/push') and response.request.method=='POST':
  exchanges.append({'status':response.status,'operations':response.request.post_data_json.get('operations',[]),'receipts':response.json().get('receipts',[])})
helper=(BASE/'.artifacts/atlas-refinement-33/native-evidence.py').read_text()
helper=helper.replace("with p.expect_response(lambda response:", "previous_count=p.locator('.backup-bundles-list article').count()\n    with p.expect_response(lambda response:")
helper=helper.replace("requested=response_info.value.json()", "requested=response_info.value.json()\n    p.wait_for_function('(n)=>document.querySelectorAll(\\'.backup-bundles-list article\\').length>n' ,arg=previous_count)")
exec(compile(helper,'integrated-native-backup-helper','exec'))
def login(context):
 p=context.new_page();p.set_default_timeout(15000);p.on('response',collect)
 p.goto(origin,wait_until='networkidle')
 p.get_by_role('textbox',name='帳號').fill(cred['account'])
 p.get_by_label('密碼',exact=False).fill(cred['accessCode'])
 p.get_by_role('button',name='登入',exact=True).click()
 p.get_by_role('heading',name='今日',exact=True).wait_for()
 return p
def sync(p):
 p.goto(origin+'/#/settings/sync')
 p.get_by_role('button',name='立即同步',exact=True).click()
 p.get_by_role('heading',name='已同步',exact=True).wait_for()
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',headless=True)
 context=None
 try:
  context=browser.new_context(viewport={'width':1440,'height':1000},accept_downloads=True)
  p=login(context)
  assert not native_rows(p)
  snap('empty-integrated',p=p)
  p.get_by_role('button',name='開始訓練',exact=True).click()
  p.get_by_label('訓練名稱（選填）',exact=True).fill('部署33 · Controlled strength')
  p.get_by_label('訓練總時間（分鐘，可留空）',exact=True).fill('42')
  p.get_by_role('button',name='建立',exact=True).click()
  p.get_by_role('button',name='新增動作',exact=True).wait_for()
  route=p.url
  p.get_by_role('button',name='新增動作',exact=True).click()
  p.get_by_role('button',name='自訂動作',exact=True).click()
  p.locator('input[name=name]').fill('啞鈴控制深蹲 · Controlled squat')
  p.locator('select[name=equipment]').select_option('啞鈴')
  p.locator('select[name=primaryMuscles]').select_option('腿臀')
  p.locator('select[name=weightMode]').select_option('per_hand')
  p.locator('details.exercise-advanced>summary').click()
  p.locator('input[name=restSeconds]').fill('90')
  p.locator('textarea[name=note]').fill('完整保留。\nCafé résumé — contrôlé ✅\n次回：同じ可動域。')
  p.get_by_role('button',name='儲存動作',exact=True).click()
  p.get_by_role('button',name='新增組',exact=True).click()
  p.get_by_role('textbox',name='第 1 組單手重量 kg',exact=True).fill('17.5')
  p.get_by_role('spinbutton',name='第 1 組次數',exact=True).fill('8')
  p.locator('.routine-set-table select').first.select_option('10')
  p.get_by_role('button',name='記錄第 1 組',exact=True).click()
  p.get_by_role('button',name='編輯第 1 組',exact=True).wait_for()
  p.get_by_role('button',name='儲存訓練',exact=True).click()
  sync(p)
  original=export_native(p,'before')
  target=next(r for r in original if r['kind']=='sets')
  p.goto(route)
  p.get_by_role('button',name='編輯第 1 組',exact=True).click()
  p.get_by_role('button',name='刪除第 1 組',exact=True).click()
  p.get_by_role('dialog').get_by_role('button',name='刪除',exact=True).click()
  p.locator('.undo-set-delete').wait_for(state='visible')
  snap('deleted-integrated',p=p)
  p.locator('.undo-set-delete').click()
  p.locator('.undo-set-delete').wait_for(state='detached')
  p.get_by_role('button',name='儲存訓練',exact=True).click()
  sync(p)
  restore=[op for x in exchanges for op in x['operations'] if op.get('action')=='restore' and op.get('entityId')==target['id']]
  assert len(restore)==1
  receipts=[r for x in exchanges for r in x['receipts'] if r.get('opId')==restore[0]['opId']]
  assert receipts and all(r['status']=='applied' for r in receipts)
  record('accepted-restore',{'operation':restore[0],'receipts':receipts})
  context.close();context=browser.new_context(viewport={'width':390,'height':844},accept_downloads=True)
  p=login(context);sync(p);p.goto(route)
  p.get_by_role('button',name='編輯第 1 組',exact=True).wait_for()
  snap('fresh-login-restored-integrated',p=p)
  after=export_native(p,'after-fresh-login')
  beforemap={r['id']:r for r in original};aftermap={r['id']:r for r in after}
  assert beforemap.keys()==aftermap.keys()
  differences=[]
  for rid,before in beforemap.items():
   current=aftermap[rid]
   assert before['data']==current['data']
   assert before['createdAt']==current['createdAt'] and before['kind']==current['kind']
   for key in set(before)|set(current):
    if before.get(key)!=current.get(key):differences.append({'id':rid,'field':key,'before':before.get(key),'after':current.get(key)})
  assert all(d['id']==target['id'] and d['field'] in ['revision','updatedAt'] for d in differences),differences
  assert aftermap[target['id']].get('deletedAt') is None
  record('complete-native-comparison',{'source':'Integrated actual repository, isolated runtime; actual main OAuth configuration unchanged','beforeRecords':len(original),'afterRecords':len(after),'allIdsAndContentAndRelationsPreserved':True,'differences':differences})
  print(json.dumps({'passed':True,'records':len(after),'target':target['id'],'differences':differences},ensure_ascii=False))
 except Exception:
  (BASE/'.artifacts/root33-atlas-integrated/proof-failure.txt').write_text(traceback.format_exc().replace(cred['accessCode'],'[private]'))
  raise
 finally:
  if context:context.close()
  browser.close()
