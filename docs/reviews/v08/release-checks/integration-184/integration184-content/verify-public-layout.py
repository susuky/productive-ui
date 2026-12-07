from pathlib import Path
import json,subprocess,datetime
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-184/integration184-content';E=R/'evidence/v08/release-checks/integration-184/integration184-content';W=R/'.artifacts/release-integration-184/integration184-content';E.mkdir(parents=True,exist_ok=True);(E/'screens').mkdir(exist_ok=True);W.mkdir(parents=True,exist_ok=True)
df=subprocess.check_output(['df','-P','/'],text=True);assert int(df.splitlines()[1].split()[4].strip('%'))<80
profile=W/'profile-public';assert not profile.exists();results=[];errors=[]
with sync_playwright()as pw:
 context=pw.chromium.launch_persistent_context(str(profile),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':1440,'height':960})
 page=context.pages[0];page.on('pageerror',lambda error:errors.append(str(error)))
 try:
  for kind in ['compare','evidence']:
   for width,height in [(1440,960),(390,844)]:
    page.set_viewport_size({'width':width,'height':height})
    entry=(R/'docs'/kind/'index.html').as_uri()
    for section in ['current-products','current-reviews']:
     page.goto(entry+'#'+section,wait_until='load');page.wait_for_function('document.fonts.status==="loaded"')
     page.locator('#'+section).evaluate('(e)=>e.scrollIntoView({block:"start",behavior:"instant"})')
     page.screenshot(path=str(E/'screens'/f'{kind}-{section}-{width}.jpg'),type='jpeg',quality=88)
     geometry=page.evaluate('({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollX,scrollY})')
     assert geometry['scrollWidth']<=width,(kind,width,section,geometry)
     if section=='current-reviews':
      rows=page.locator('#current-reviews tbody tr').all_text_contents();assert len(rows)==5
      assert 'Kanso 168 (165 source)'in rows[1]
      assert page.locator('#current-reviews').get_by_text('UNSEALED',exact=True).count()==1
      assert page.locator('a[href*="atlas-cold-176/"]').count()==0
     else:rows=[]
     results.append({'page':kind,'section':section,'viewport':geometry,'reviewRows':rows,'documentOverflow':False})
 finally:context.close()
assert not errors
(E/'visual-checks.json').write_text(json.dumps({'passed':True,'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'cases':results,'pageErrors':errors,'profileClosed':True,'profile':str(profile.relative_to(R)),'df':df},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'passed':True,'cases':len(results),'pageErrors':errors,'profileClosed':True,'df':df}))
