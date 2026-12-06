from pathlib import Path
import sys,json,traceback,time,shutil
from playwright.sync_api import sync_playwright
ROOT=Path.cwd(); ART=ROOT/'.artifacts/manri-evolution-76'; EV=ROOT/'evidence/v08/manri-evolution-76'; DOC=ROOT/'docs/reviews/v08/manri-evolution-76'
pw=sync_playwright().start();ctx=None;page=None;browser=None
_seenProfiles=set()
def emit(x):print(json.dumps(x,ensure_ascii=False),flush=True)
def write(name,obj):p=EV/name;p.write_text(json.dumps(obj,ensure_ascii=False,indent=2));return str(p)
def close_browser():
 global ctx,page,browser
 if ctx:
  ctx.close()
  if browser and browser.is_connected():browser.close()
  emit({'browserClosed':not browser.is_connected() if browser else True})
 ctx=None;page=None;browser=None
def launch(name,offline=False,width=1440,height=1000):
 global ctx,page,browser
 close_browser()
 if name not in _seenProfiles and not offline:shutil.rmtree(ART/("profile-"+name),ignore_errors=True)
 _seenProfiles.add(name)
 ctx=pw.chromium.launch_persistent_context(str(ART/('profile-'+name)),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':width,'height':height},accept_downloads=True,args=['--no-sandbox'],permissions=['clipboard-read','clipboard-write'],locale='zh-TW')
 browser=ctx.browser;ctx.set_offline(offline);page=ctx.pages[0] if ctx.pages else ctx.new_page();page.set_default_timeout(12000)
 emit({'profile':name,'offlineBeforeFirstNavigation':offline})
 return page
def shot(name,full=False):
 p=DOC/(name+'.jpg');page.screenshot(path=str(p),full_page=full,type='jpeg',quality=85);emit({'screenshot':str(p)});return str(p)
def native_import(path):
 page.locator('#draft-menu>summary').click()
 with page.expect_file_chooser() as fc:page.locator('#import-button').click()
 fc.value.set_files(str(path));page.wait_for_timeout(150)
 return page.locator('#export-status').inner_text()
def native_download(name):
 if not page.locator('#draft-menu').evaluate('(e)=>e.open'):page.locator('#draft-menu>summary').click()
 with page.expect_download() as d:page.locator('#download-draft').click()
 target=EV/name;d.value.save_as(str(target));return json.loads(target.read_text())
def go_inquiry():
 page.locator('header a[href="#inquiry"]').click();page.wait_for_timeout(250)
def reset_fonts():
 page.evaluate("""()=>{for(const r of window.__fontOriginals||[]){if(r.style===null)r.el.removeAttribute('style');else r.el.setAttribute('style',r.style)}window.__fontOriginals=[]}""")
def double_fonts(name):
 reset_fonts()
 page.evaluate("""()=>{window.__fontOriginals=[...document.querySelectorAll('*')].filter(el=>el!==document.documentElement).map((el,i)=>{const c=getComputedStyle(el);return{el,i,style:el.getAttribute('style'),font:parseFloat(c.fontSize),line:c.lineHeight,appearance:c.appearance,minWidth:c.minWidth,fieldSizing:c.fieldSizing}});for(const r of window.__fontOriginals){r.el.style.setProperty('font-size',(2*r.font)+'px','important');if(/^[0-9.]+px$/.test(r.line))r.el.style.setProperty('line-height',(2*parseFloat(r.line))+'px','important')}}""")
 page.wait_for_timeout(100)
 proof=page.evaluate("""()=>({root:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom,viewport:{width:innerWidth,height:innerHeight},comparisons:window.__fontOriginals.map(r=>{const c=getComputedStyle(r.el),f=parseFloat(c.fontSize),l=c.lineHeight;return{index:r.i,tag:r.el.tagName,id:r.el.id,text:r.el.children.length?'':r.el.textContent,originalFont:r.font,actualFont:f,expectedFont:2*r.font,originalLine:r.line,actualLine:l,expectedLine:/^[0-9.]+px$/.test(r.line)?(2*parseFloat(r.line))+'px':r.line,fontPass:Math.abs(f-2*r.font)<0.02,linePass:!/^[0-9.]+px$/.test(r.line)||Math.abs(parseFloat(l)-2*parseFloat(r.line))<0.02,appearanceBefore:r.appearance,appearanceAfter:c.appearance,minWidthBefore:r.minWidth,minWidthAfter:c.minWidth,fieldSizingBefore:r.fieldSizing,fieldSizingAfter:c.fieldSizing}})})""")
 write(name+'-fonts.json',proof);emit({'fontProof':name,'elements':len(proof['comparisons']),'failures':sum(not x['fontPass'] or not x['linePass'] for x in proof['comparisons'])})
 return proof
