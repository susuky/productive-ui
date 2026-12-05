"""Capture the existing Figma 320px component beside its actual 320px browser implementation."""
from pathlib import Path
import json, base64, shutil
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
OUT=ROOT/'evidence/v08/figma-handoff-20/final'
OUT.mkdir(parents=True,exist_ok=True)
RAW=OUT.parent
(OUT/'figma-component-320.png').write_bytes(base64.b64decode((ROOT/'.artifacts/figma-existing-long-20.b64').read_text()))
desktop=ROOT/'.artifacts/figma-handoff-desktop-20-final.b64'
if desktop.exists(): (RAW/'figma-720-final.png').write_bytes(base64.b64decode(desktop.read_text()))
source=json.loads((RAW/'authored-before-notes.json').read_text())
record='cup-1796460472121-m8lmg'
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,executable_path=shutil.which('google-chrome'),args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':360,'height':640},accept_downloads=True)
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:5840/studies/figma-handoff/app/')
    page.locator('#dataMenu summary').click()
    with page.expect_file_chooser() as fc: page.locator('#importNotes').click()
    fc.value.set_files(str(RAW/'authored-before-notes.json'))
    page.locator('#appStatus').filter(has_text='已匯入 8 杯筆記').wait_for()
    page.locator('#dataMenu summary').click()
    page.locator('#archiveView').click()
    row=page.locator('.archive-note[data-record="'+record+'"]')
    row.wait_for()
    page.evaluate('document.fonts.ready')
    row.screenshot(path=str(OUT/'code-component-320.png'))
    page.screenshot(path=str(OUT/'code-360-viewport.png'),full_page=True)
    geometry=row.evaluate("""n=>{const c=getComputedStyle(n),b=n.querySelector('.archive-restore'),bc=getComputedStyle(b);return {row:n.getBoundingClientRect().toJSON(),paddingTop:c.paddingTop,paddingBottom:c.paddingBottom,background:c.backgroundColor,borderColor:c.borderBottomColor,button:{rect:b.getBoundingClientRect().toJSON(),background:bc.backgroundColor,color:bc.color,radius:bc.borderRadius,fontSize:bc.fontSize,lineHeight:bc.lineHeight},text:Array.from(n.querySelectorAll('.archive-origin,.note-title,.note-taste')).map(e=>{const s=getComputedStyle(e);return {class:e.className,text:e.textContent,fontFamily:s.fontFamily,fontSize:s.fontSize,lineHeight:s.lineHeight,lineClamp:s.webkitLineClamp}}),viewport:{width:innerWidth,height:innerHeight},horizontalOverflow:document.documentElement.scrollWidth>innerWidth}}""")
    with page.expect_download() as download:
        page.locator('#dataMenu summary').click()
        page.locator('#exportNotes').click()
    download.value.save_as(str(OUT/'comparison-reexport.json'))
    same=json.loads((OUT/'comparison-reexport.json').read_text())['notes']==source['notes']
    result={'at':datetime.now(timezone.utc).isoformat(),'figma':{'file':'https://www.figma.com/design/jJAad3vKLOx6EpJ5dznh64','node':'12:77','component':'6:131','width':320,'height':196,'fontFamilies':['Noto Sans TC','Noto Serif TC']},'browser':geometry,'recordSource':'../authored-before-notes.json','sameEightNotesAfterActualImportAndDownload':same,'runtimeErrors':errors,'scope':'Matched component region at 320px. The existing application header and surrounding layout are preserved; no whole-screen pixel-equivalence claim. Browser CJK fallback differs from Figma fonts.'}
    (OUT/'component-comparison.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    assert abs(geometry['row']['width']-320)<1 and not geometry['horizontalOverflow'] and same and not errors
    context.close()
    browser.close()
    print(json.dumps(result,ensure_ascii=False))
