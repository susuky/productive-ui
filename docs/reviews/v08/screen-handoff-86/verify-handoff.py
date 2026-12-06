from pathlib import Path
import json,subprocess
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/screen-handoff-86'
E=R/'evidence/v08/screen-handoff-86'
saved=json.loads((E/'native-edited-export.json').read_text())
source=(R/'skills/productive-ui/scripts/text-enlargement.mjs').read_text()
enlarge='('+source[source.index('export async function enlargeText'):source.index('export async function observeEnlargedText')].replace('export ','',1).strip()+')'
url='http://127.0.0.1:19544/reviews/v08/screen-handoff-86/demo/'
rows=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
 for w,h in ((390,844),(320,568)):
  for state in ('saved','editing'):
   for scale in (1,2):
    ctx=browser.new_context(viewport={'width':w,'height':h},accept_downloads=True)
    record=dict(saved);record['saved']=state=='saved'
    ctx.add_init_script('localStorage.setItem("productive-ui-screen-handoff-86",'+json.dumps(json.dumps(record,ensure_ascii=False))+')')
    page=ctx.new_page();page.goto(url);page.get_by_text('頁邊',exact=True).wait_for();page.evaluate('document.fonts.ready')
    enlarged=page.evaluate(enlarge,{'factor':2,'includeRoot':False}) if scale==2 else None
    layout=page.evaluate("""() => ({
      viewport:innerWidth,width:document.documentElement.scrollWidth,root:getComputedStyle(document.documentElement).fontSize,
      overflowing:[...document.querySelectorAll('input,textarea,[role=button]')].filter(e=>{const r=e.getBoundingClientRect();return r.width&& (r.x<-.5||r.right>innerWidth+.5)}).map(e=>({role:e.getAttribute('role'),label:e.getAttribute('aria-label'),text:e.textContent}))
    })""")
    page.screenshot(path=str(E/f'native-{state}-{w}x{h}-{scale}x.png'),full_page=True)
    row={'viewport':[w,h],'state':state,'scale':scale,'layout':layout,'enlargement':enlarged}
    row['pass']=layout['width']<=w and not layout['overflowing'] and (scale==1 or enlarged['complete'] and enlarged['rootFontSize']['actual']=='16px')
    rows.append(row);ctx.close()
 ctx=browser.new_context(viewport={'width':390,'height':844},accept_downloads=True)
 ctx.set_offline(True)
 page=ctx.new_page();page.goto((D/'demo/index.html').as_uri());page.get_by_role('button',name='匯入',exact=True).wait_for()
 with page.expect_file_chooser() as fc:page.get_by_role('button',name='匯入',exact=True).click()
 fc.value.set_files(str(E/'native-edited-export.json'))
 page.get_by_role('button',name='修改資料',exact=True).wait_for()
 page.reload();page.get_by_role('button',name='匯出',exact=True).wait_for()
 with page.expect_download() as download:page.get_by_role('button',name='匯出',exact=True).click()
 download.value.save_as(str(E/'native-file-offline-export.json'))
 exported=json.loads((E/'native-file-offline-export.json').read_text())
 images=page.locator('img').evaluate_all('(es)=>es.map(e=>({src:e.currentSrc,loaded:e.complete&&e.naturalWidth>0}))')
 page.screenshot(path=str(E/'native-file-offline.png'),full_page=True)
 portable={'initial_navigation':'file:// offline before first navigation','full_record_equal':exported==saved,'images':images,'pass':exported==saved and all(i['loaded'] for i in images)}
 ctx.close()
 ctx=browser.new_context()
 page=ctx.new_page()
 page.goto('http://127.0.0.1:19544/reviews/v08/screen-handoff-86/walkthrough.mp4')
 page.wait_for_selector('video')
 page.locator('video').evaluate('v=>{v.muted=true;return v.play()}')
 page.wait_for_function('document.querySelector("video").currentTime > 0.2')
 media=page.locator('video').evaluate('v=>({duration:v.duration,width:v.videoWidth,height:v.videoHeight,playedTo:v.currentTime,error:v.error?.message||null})')
 page.locator('video').evaluate('v=>{v.pause();v.currentTime=13.5}')
 page.wait_for_function('!document.querySelector("video").seeking')
 page.screenshot(path=str(E/'remotion-playback.png'))
 media['pass']=media['duration']==16 and media['width']==720 and media['height']==1280 and media['playedTo']>0.2 and media['error'] is None
 ctx.close();browser.close()
result={'responsive':rows,'portable':portable,'remotion':media,'all_pass':all(r['pass'] for r in rows) and portable['pass'] and media['pass']}
(E/'handoff-final-checks.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'responsive':[r['pass'] for r in rows],'portable':portable,'remotion':media,'all_pass':result['all_pass']},ensure_ascii=False))
raise SystemExit(0 if result['all_pass'] else 1)
