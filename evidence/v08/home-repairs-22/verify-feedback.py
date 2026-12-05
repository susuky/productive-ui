"""Actual storage-failure recovery and action visibility on narrow/short screens."""
from pathlib import Path
import json, shutil
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
OUT=ROOT/'evidence/v08/home-repairs-22/final'
OUT.mkdir(parents=True,exist_ok=True)
results=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,executable_path=shutil.which('google-chrome'),args=['--no-sandbox'])
    for viewport in [{'width':320,'height':568},{'width':390,'height':420}]:
        for scene in ['editor','inbox']:
            for enlarged in [False,True]:
                ctx=browser.new_context(viewport=viewport)
                ctx.add_init_script("Storage.prototype.setItem=function(){throw new DOMException('fixture storage unavailable','QuotaExceededError')}")
                page=ctx.new_page()
                page.goto('http://127.0.0.1:5840/demo/?scene='+scene+'&mode=after')
                page.locator('.note-row' if scene=='editor' else '.ticket').first.click()
                field=page.locator('#note-body' if scene=='editor' else '#reply-form textarea')
                action=page.locator('#save-note' if scene=='editor' else '#send-reply')
                draft='Unsent working note — keep every word after retry.\nSecond paragraph / 12:10.'
                field.fill(draft)
                action.click()
                page.locator('#toast').wait_for(state='visible')
                label=scene+'-'+str(viewport['width'])+'x'+str(viewport['height'])+('-2x' if enlarged else '')
                fonts=[]
                if enlarged:
                    fonts=page.evaluate("""()=>{const rows=Array.from(document.querySelectorAll('*')).filter(e=>e instanceof HTMLElement).map((e,i)=>({element:e,index:i,tag:e.tagName,id:e.id,cls:e.className,fontSize:parseFloat(getComputedStyle(e).fontSize),lineHeight:Number.isFinite(parseFloat(getComputedStyle(e).lineHeight))?parseFloat(getComputedStyle(e).lineHeight):null}));for(const r of rows){r.element.style.setProperty('font-size',r.fontSize*2+'px','important');if(Number.isFinite(r.lineHeight))r.element.style.setProperty('line-height',r.lineHeight*2+'px','important')}return rows.map(({element,...r})=>({...r,afterFont:parseFloat(getComputedStyle(element).fontSize),afterLine:Number.isFinite(parseFloat(getComputedStyle(element).lineHeight))?parseFloat(getComputedStyle(element).lineHeight):null}))}""")
                    (OUT/(label+'-fonts.json')).write_text(json.dumps(fonts,indent=2)+'\n')
                    assert all(abs(r['afterFont']-r['fontSize']*2)<.05 and (r['lineHeight'] is None or abs(r['afterLine']-r['lineHeight']*2)<.05) for r in fonts)
                action.click()
                observed=action.evaluate("""n=>{const notice=document.querySelector('#toast').getBoundingClientRect(),button=n.getBoundingClientRect(),hit=document.elementFromPoint(button.x+button.width/2,button.y+button.height/2);return {notice:notice.toJSON(),button:button.toJSON(),overlap:notice.bottom>button.top&&notice.top<button.bottom,actionHit:hit===n||n.contains(hit),fullActionInViewport:button.top>=0&&button.bottom<=innerHeight&&button.left>=0&&button.right<=innerWidth,noticeInViewport:notice.top>=0&&notice.bottom<=innerHeight}}""")
                observed.update({'scene':scene,'viewport':viewport,'enlarged':enlarged,'draftRetainedAfterRetry':field.input_value()==draft,'fontSamples':len(fonts),'fontMismatches':sum(abs(r['afterFont']-r['fontSize']*2)>=.05 for r in fonts)})
                page.screenshot(path=str(OUT/(label+'.png')))
                results.append(observed)
                assert not observed['overlap'] and observed['actionHit'] and observed['fullActionInViewport'] and observed['noticeInViewport'] and observed['draftRetainedAfterRetry'],observed
                ctx.close()
    browser.close()
(OUT/'results.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'cases':results},indent=2)+'\n')
print(json.dumps({'cases':len(results),'fontSamples':sum(r['fontSamples'] for r in results),'allActionsFullyVisible':all(r['fullActionInViewport'] for r in results),'allDraftsRetained':all(r['draftRetainedAfterRetry'] for r in results)}))
