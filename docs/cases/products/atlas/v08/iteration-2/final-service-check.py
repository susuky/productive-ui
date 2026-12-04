import json,re,subprocess
from pathlib import Path
from urllib.request import urlopen
from playwright.sync_api import sync_playwright,expect
OUT=Path('/home/nvidia/ping/productive-ui/docs/cases/products/atlas/v08/iteration-2')
private=json.loads(Path('/home/nvidia/ping/training-atlas/.artifacts/v08/iteration-2/atlas-login.json').read_text())
result={'services':[],'anonymousStartup':[],'authenticated':{'consoleErrors':[],'pageErrors':[],'httpErrors':[],'routes':[]}}
for port,folder in [(3001,Path('apps/web/dist')),(3015,Path('.state/instances/preview/web'))]:
 base='http://127.0.0.1:'+str(port)
 index=urlopen(base+'/');html=index.read().decode()
 assets={'entryJs':re.search(r'<script[^>]+src="([^"]+)"',html).group(1),'entryCss':re.search(r'href="([^"]+\.css)"',html).group(1)}
 for name in ['Training','SleepTimeline','Overview']:
  files=list((folder/'assets').glob(name+'-*.css'))
  if files:assets[name+'Css']='/assets/'+files[0].name
 resources={}
 for name,path in assets.items():
  response=urlopen(base+path);body=response.read().decode();resources[name]={'path':path,'status':response.status,'bytes':len(body.encode())}
  if name=='TrainingCss':resources[name]['nextSetStyle']='data-next-set' in body;resources[name]['readableSetNumber']='set-badge{color:inherit' in body
  if name=='SleepTimelineCss':resources[name]['shortScreenLanes']='--sleep-lanes' in body
  if name=='entryJs':resources[name]['cursorOwnerRecovery']='CURSOR_OWNER' in body;resources[name]['deviceMismatch']='DEVICE_MISMATCH' in body
 result['services'].append({'url':base,'indexStatus':index.status,'resources':resources})
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True)
 anonymous=browser.new_context(service_workers='block');p=anonymous.new_page()
 p.on('response',lambda r:result['anonymousStartup'].append({'path':r.url.split('?')[0].replace(private['baseUrl'],''),'status':r.status}) if r.status>=400 else None)
 p.goto(private['baseUrl']);expect(p.get_by_label('帳號',exact=True)).to_be_visible();anonymous.close()
 ctx=browser.new_context(storage_state=private['state'],viewport={'width':390,'height':640},locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block')
 page=ctx.new_page();page.clock.set_fixed_time(private['at'])
 page.on('console',lambda e:result['authenticated']['consoleErrors'].append(e.text) if e.type=='error' else None)
 page.on('pageerror',lambda e:result['authenticated']['pageErrors'].append(str(e)))
 page.on('response',lambda r:result['authenticated']['httpErrors'].append({'path':r.url.split('?')[0].replace(private['baseUrl'],''),'status':r.status}) if r.status>=400 else None)
 for route in ['/overview','/train?session='+private['activeId'],'/body/sleep?date='+private['date'],'/body/today?date='+private['date']]:
  page.goto(private['baseUrl']+'/#'+route);expect(page.locator('.main-content')).to_be_visible();expect(page.locator('.sync-indicator')).to_contain_text('紀錄已同步',timeout=45000);page.wait_for_timeout(350)
  result['authenticated']['routes'].append(route)
 ctx.close();browser.close()
assert not result['authenticated']['consoleErrors'] and not result['authenticated']['pageErrors'] and not result['authenticated']['httpErrors']
result['build']={'typecheck':Path('.state/atlas-v08/iteration-2/typecheck.log').read_text().strip(),'mainBuildTail':Path('.state/atlas-v08/iteration-2/main-build.log').read_text().splitlines()[-1],'previewBuildTail':Path('.state/atlas-v08/iteration-2/build.log').read_text().splitlines()[-1]}
(OUT/'live-service-and-console.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps(result,ensure_ascii=False))
