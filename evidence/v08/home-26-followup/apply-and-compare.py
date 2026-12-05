from pathlib import Path
from datetime import datetime,timezone
import json,shutil,subprocess
helper=(h25raw/'browser-helpers.py').read_text().replace('h25','h26')
(h26raw/'browser-helpers.py').write_text(helper)
exec(compile(helper,str(h26raw/'browser-helpers.py'),'exec'),globals())
h26_input=repo/'docs/reviews/v08/ordinary-cold-24/H-export-with-unsaved-document-stillwork-workspace-2026-12-05.json'
h26_expected=json.loads(h26_input.read_text())['workspace']
h26_ctx=pui_browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True,service_workers='allow')
h26_page=h26_ctx.new_page()
h26_page.goto('http://127.0.0.1:5840/demo/?scene=inbox&mode=after',wait_until='networkidle')
def h26_menu(p):
    if not p.locator('.demo-options').evaluate('(e)=>e.open'):p.locator('.demo-options>summary').click()
def h26_export(p,name):
    h26_menu(p)
    with p.expect_download() as event:p.locator('#export-workspace').click()
    dest=h26raw/name
    event.value.save_as(str(dest))
    return json.loads(dest.read_text())
h26_menu(h26_page)
with h26_page.expect_file_chooser() as picked:h26_page.locator('#import-workspace').click()
picked.value.set_files(str(h26_input))
h26_page.locator('#confirm-notes-import').click()
h26_page.get_by_text('Workspace imported',exact=False).wait_for()
h26_before=h26_export(h26_page,'before-native-workspace.json')
assert h26_before['workspace']==h26_expected
h26_scene(h26_page,'editor')
h26_page.screenshot(path=str(h26raw/'before-original-document-1440x900.png'))
h26_page.set_viewport_size({'width':320,'height':568})
h26_scene(h26_page,'analytics')
h26_page.locator('#date-range').select_option('30')
h26_page.get_by_role('button',name='Table',exact=True).click()
h26_double_text(h26_page,'before-analytics-320x568-2x')
def h26_range_geometry(p):
    return p.locator('#date-range').evaluate("""e=>{const c=getComputedStyle(e),r=e.getBoundingClientRect(),cv=document.createElement('canvas'),cx=cv.getContext('2d');cx.font=c.font;return {text:e.selectedOptions[0].textContent,width:r.width,height:r.height,font:c.font,fontSize:c.fontSize,textWidth:cx.measureText(e.selectedOptions[0].textContent).width,paddingLeft:c.paddingLeft,paddingRight:c.paddingRight,x:r.x,y:r.y,viewport:innerWidth};}""")
h26_range_before=h26_range_geometry(h26_page)
h26_page.screenshot(path=str(h26raw/'before-analytics-320x568-2x.png'))
with h26_page.expect_download() as event:h26_page.locator('#export-data').click()
event.value.save_as(str(h26raw/'before-30-days.csv'))
# Keep the original data/interaction model; improve active-work contrast and reachable control fit.
p=repo/'docs/demo/v08.css'
p.write_text(p.read_text()+'\n'+h26_css_ink+"""
/* The native range control sizes with its text, including enlarged text. */
.mode-after #date-range{inline-size:max(7.25em,108px);min-inline-size:0;max-inline-size:calc(100vw - 92px);flex:0 0 auto}
@media(max-width:760px){
 .mode-after .workspace-heading:has(#date-range)>div:first-child{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
 .mode-after .workspace-heading:has(#date-range) .heading-actions{margin-left:auto}
}
""")
p=repo/'docs/demo/demo.js'
text=p.read_text()
for days in [7,14,30]:
    old="+'>Last "+str(days)+" days</option>"
    new="+\'\'+\'>\'+(mode===\'after\'?\'"+str(days)+" days\':\'Last "+str(days)+" days\')+\'</option>"
    # Keep the surrounding string concatenation explicit.
    new="+\'>\'+(mode===\'after\'?\'"+str(days)+" days\':\'Last "+str(days)+" days\')+\'</option>"
    assert old in text,old
    text=text.replace(old,new,1)
assert 'Source: demo dataset · UTC' in text
text=text.replace('Source: demo dataset · UTC','Demo data · UTC',1)
p.write_text(text)
p=repo/'docs/demo/index.html';p.write_text(p.read_text().replace('?v=25','?v=26'))
p=repo/'docs/demo/sw.js'
text=p.read_text();assert 'stillwork-offline-home-25' in text
p.write_text(text.replace('stillwork-offline-home-25','stillwork-offline-home-26'))
p=repo/'docs/index.html'
text=p.read_text();assert '>03 Stillwork</button>' in text
text=text.replace('>03 Stillwork</button>','>03 Workspace</button>',1)
old='<a href="install/">How to use '
new='<a href="demo/?scene=inbox&amp;mode=after">Open workspace '
assert old in text
text=text.replace(old,new,1)
old='<div><a href="about/">About</a>'
assert old in text
text=text.replace(old,'<div><a href="install/">How to use</a><a href="about/">About</a>',1)
p.write_text(text)
syntax=subprocess.run(['node','--check',str(repo/'docs/demo/demo.js')],capture_output=True,text=True)
(h26raw/'syntax.log').write_text(syntax.stdout+syntax.stderr)
assert syntax.returncode==0,syntax.stderr
choice={'chosen':'ink','reason':'The dark selected record gives the list a clear anchor and separates it from the warm reading surface. Body text gains contrast while the existing pane widths and seven-conversation scan remain. The forest direction expands the rail and reduces the emphasis of the reading pane.','alternatives':['direction-ink-1440x900.png','direction-forest-1440x900.png'],'sourceSnapshot':'source-before','nativeBeforeExact':True,'implementedAt':datetime.now(timezone.utc).isoformat()}
(h26raw/'direction-choice.json').write_text(json.dumps(choice,indent=2)+'\n')
h26_page.evaluate("async()=>{const r=await navigator.serviceWorker.ready;await r.update();}")
h26_page.wait_for_timeout(1200)
h26_page.reload(wait_until='networkidle')
h26_page.wait_for_function("()=>document.querySelector('script[src*=demo]').src.includes('v=26')")
h26_page.locator('#date-range').select_option('30')
h26_page.get_by_role('button',name='Table',exact=True).click()
h26_double_text(h26_page,'after-analytics-320x568-2x')
h26_range_after=h26_range_geometry(h26_page)
h26_page.screenshot(path=str(h26raw/'after-analytics-320x568-2x.png'))
with h26_page.expect_download() as event:h26_page.locator('#export-data').click()
event.value.save_as(str(h26raw/'after-30-days.csv'))
assert (h26raw/'before-30-days.csv').read_bytes()==(h26raw/'after-30-days.csv').read_bytes()
h26_page.set_viewport_size({'width':1440,'height':900})
h26_page.reload(wait_until='networkidle')
h26_scene(h26_page,'editor')
h26_page.screenshot(path=str(h26raw/'after-original-document-1440x900.png'))
h26_after=h26_export(h26_page,'after-native-workspace.json')
assert h26_after['workspace']==h26_before['workspace']
h26_ctx.set_offline(True)
h26_page.reload(wait_until='domcontentloaded')
h26_offline=h26_export(h26_page,'after-offline-native-workspace.json')
assert h26_offline['workspace']==h26_before['workspace']
h26_ctx.close()
result={'completedAt':datetime.now(timezone.utc).isoformat(),'originalNativeInput':str(h26_input.relative_to(repo)),'sameExistingContext':True,'wholeWorkspaceExactBeforeAfter':True,'wholeWorkspaceExactAfterOfflineReload':True,'original30DayCsvByteEqual':True,'rangeBefore':h26_range_before,'rangeAfter':h26_range_after,'syntaxExit':0,'contextClosed':True}
(h26raw/'same-content-results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('HOME26_SAME_CONTENT',json.dumps(result))
