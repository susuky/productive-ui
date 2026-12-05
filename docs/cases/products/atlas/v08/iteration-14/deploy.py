from pathlib import Path
import json,re,shutil,subprocess,urllib.request,datetime,sys
from playwright.sync_api import sync_playwright,expect
ROOT=Path('/home/nvidia/ping/training-atlas');OUT=Path(__file__).parent
PRIVATE=ROOT/'.artifacts/v08/iteration-14';BUILD=PRIVATE/'after-dist'
setup=json.loads((PRIVATE/'after-fixture/setup.json').read_text())
AUDIT=(OUT/'input-skill/scripts/audit-interface.mjs').read_text().replace('export function auditInterface','function auditInterface')
result={'deployed_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'roots':[],'public':[],'audits':[],'errors':[]}
def keep(): (OUT/'deployment.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
def listeners():
 lines=subprocess.check_output(['ss','-ltnp'],text=True).splitlines()
 return {port:int(re.search(r'pid=(\d+)',next(line for line in lines if f':{port} ' in line)).group(1)) for port in [3001,3015]}
result['pids_before']=listeners()
entry=(BUILD/'index.html').read_text();assets=re.findall(r'(?:src|href)="(/assets/[^"]+)"',entry)
result['entry_assets']=assets
for destination in [ROOT/'apps/web/dist',ROOT/'.state/instances/preview/web']:
 if '--verify-only' in sys.argv:
  result['roots'].append({'path':str(destination),'copied_by_prior_deploy':True});continue
 shutil.copytree(BUILD/'assets',destination/'assets',dirs_exist_ok=True)
 for source in BUILD.iterdir():
  if source.name in ['assets','index.html']:continue
  target=destination/source.name
  if source.is_dir():shutil.copytree(source,target,dirs_exist_ok=True)
  else:shutil.copy2(source,target)
 shutil.copy2(BUILD/'index.html',destination/'index.html')
 result['roots'].append({'path':str(destination),'entry_written_last':True})
result['pids_after']=listeners();assert result['pids_before']==result['pids_after']
result['public']=json.loads((OUT/'public-verification.json').read_text())
for port in [3001,3015]:
 with urllib.request.urlopen('http://127.0.0.1:'+str(port)+'/',timeout=20) as response:
  html=response.read().decode();assert response.status==200 and all(asset in html for asset in assets)
keep()
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',headless=True)
 try:
  main=browser.new_context(viewport={'width':390,'height':640},locale='zh-TW',service_workers='block')
  p=main.new_page();p.on('pageerror',lambda e:result['errors'].append(str(e)))
  response=p.goto('http://127.0.0.1:3001/')
  expect(p.get_by_text('Google',exact=False).first).to_be_visible(timeout=20000)
  result['main']={'status':response.status,'scripts':p.locator('script[src]').evaluate_all('els=>els.map(e=>e.getAttribute("src"))'),'password_fields':p.locator('input[type=password]').count()}
  assert result['main']['password_fields']==0
  p.screenshot(path=str(OUT/'main-ready-390.png'));main.close()
  preview=browser.new_context(viewport={'width':320,'height':568},storage_state=str(PRIVATE/'after-post-save-state.json'),locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block')
  p=preview.new_page();p.clock.set_fixed_time(setup['at']);p.on('pageerror',lambda e:result['errors'].append(str(e)))
  p.goto(setup['baseUrl']+'/#/body/recovery?date='+setup['date']+'&days=28')
  expect(p.locator('.trend-period-key')).to_contain_text('7日平均')
  expect(p.locator('.sync-indicator')).to_contain_text('紀錄已同步',timeout=45000)
  result['preview']={'scripts':p.locator('script[src]').evaluate_all('els=>els.map(e=>e.getAttribute("src"))'),'legend':p.locator('.trend-period-key').inner_text(),'overflow':p.evaluate('document.documentElement.scrollWidth>innerWidth')}
  result['audits'].append({'state':'deployed recovery 28 days at 320','result':p.evaluate('() => {'+AUDIT+'\nreturn auditInterface({root:".daily-health-detail"});}')})
  p.screenshot(path=str(OUT/'deployed-recovery-320.png'))
  p.set_viewport_size({'width':390,'height':640});p.goto(setup['baseUrl']+'/#/train?session='+setup['activeId'])
  expect(p.get_by_label('第 4 組總重量 kg',exact=True).first).to_be_visible()
  result['audits'].append({'state':'deployed saved workout at 390','result':p.evaluate('() => {'+AUDIT+'\nreturn auditInterface({root:".workout-editor"});}')})
  p.screenshot(path=str(OUT/'deployed-training-390.png'))
  response=p.request.get(setup['baseUrl']+'/v1/records/sets?limit=500');assert response.ok
  current=[r['data'] for r in response.json() if r['data'].get('sessionId')==setup['activeId'] and not r.get('deletedAt')]
  result['server_counts']={status:sum(row.get('status')==status for row in current) for status in ['completed','planned']}
  assert result['server_counts']=={'completed':4,'planned':8}
  assert {s for s in result['main']['scripts'] if s.startswith('/assets/')}=={s for s in result['preview']['scripts'] if s.startswith('/assets/')}
  assert not result['preview']['overflow']
  preview.close()
 finally:browser.close();keep()
assert not result['errors'],result['errors']
print(json.dumps({'pids':result['pids_after'],'entry_assets':assets,'public':result['public'],'server_counts':result['server_counts'],'audits':[{'state':a['state'],'result':a['result']} for a in result['audits']],'errors':result['errors']},ensure_ascii=False))
