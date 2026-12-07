#!/usr/bin/env python3
import json, socket, traceback
from pathlib import Path
from playwright.sync_api import sync_playwright
R=Path("/home/nvidia/ping/productive-ui");E=R/"evidence/v08/kanso-evolution-198";W=R/".artifacts/kanso-evolution-198"
O=E/"baseline-matched-capture-qualified";O.mkdir()


def zoom_extension():
    extension=W/"native-zoom-extension";extension.mkdir(exist_ok=True)
    files={
      "manifest.json":json.dumps({"manifest_version":3,"name":"Kanso198 native Chrome zoom evidence","version":"1.0","permissions":["tabs"],"background":{"service_worker":"background.js"}}),
      "background.js":"chrome.runtime.onInstalled.addListener(()=>{});chrome.runtime.onStartup.addListener(()=>{});\n",
      "zoom.html":"<!doctype html><meta charset=utf-8><title>Native Chrome zoom evidence</title>\n",
    }
    for name,value in files.items():
        path=extension/name
        if path.exists():assert path.read_text()==value
        else:path.write_text(value)
    return extension

def register_zoom_extension(context):
    worker=next((item for item in context.service_workers if item.url.startswith("chrome-extension://")),None)
    if worker is None:worker=context.wait_for_event("serviceworker",timeout=20000)
    assert worker.url.startswith("chrome-extension://")
    context._kanso198_extension_origin=worker.url.rsplit("/",1)[0]

def native_chrome_zoom(page,factor):
    helper=page.context.new_page()
    try:
        helper.goto(page.context._kanso198_extension_origin+"/zoom.html",wait_until="domcontentloaded")
        result=helper.evaluate("""async ({url,factor})=>{
          const tabs=await chrome.tabs.query({});
          const target=tabs.find(tab=>tab.url===url);
          if(!target)throw new Error('Owned target tab was not found');
          await chrome.tabs.setZoom(target.id,factor);
          return {targetURL:target.url,zoom:await chrome.tabs.getZoom(target.id),settings:await chrome.tabs.getZoomSettings(target.id)};
        }""",{"url":page.url,"factor":factor})
    finally:helper.close()
    page.bring_to_front();page.wait_for_timeout(500)
    assert result["zoom"]==factor,result
    result["viewport"]=page.evaluate("()=>({innerWidth,innerHeight,outerWidth,outerHeight,dpr:devicePixelRatio,visualScale:visualViewport.scale,rootFont:getComputedStyle(document.documentElement).fontSize,rootZoom:getComputedStyle(document.documentElement).zoom})")
    return result

def capture_layout(page, directory, label):
    directory.mkdir(exist_ok=True)
    records=[]
    original=page.get_by_role("textbox",name="快速記錄內容",exact=True).input_value()
    for width,height in ((1440,1000),(390,844),(320,568)):
        page.set_viewport_size({"width":width,"height":height})
        page.wait_for_timeout(450)
        field=page.get_by_role("textbox",name="快速記錄內容",exact=True)
        field.click();field.press("Control+End")
        normal=page.evaluate("""() => {
          const box=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,right:r.right}};
          const dialog=document.querySelector('dialog.capture-modal[open]'), field=dialog.querySelector('textarea'), footer=dialog.querySelector('footer');
          return {rootFont:getComputedStyle(document.documentElement).fontSize,rootZoom:getComputedStyle(document.documentElement).zoom,
            width:innerWidth,height:innerHeight,dpr:devicePixelRatio,visualScale:visualViewport.scale,
            scrollWidth:document.documentElement.scrollWidth,dialog:box(dialog),field:box(field),footer:box(footer),value:field.value,
            fieldScrollTop:field.scrollTop,fieldScrollHeight:field.scrollHeight,fieldClientHeight:field.clientHeight,
            saveDisabled:footer.querySelector('button.primary-button').disabled};
        }""")
        assert normal["rootFont"]=="16px" and normal["rootZoom"]=="1"
        page.screenshot(path=str(directory/f"{label}-normal-{width}.png"))
        sample=page.evaluate("""() => {
          const path=e=>{let parts=[];while(e&&e!==document.documentElement){const p=e.parentElement;if(!p)break;
            const same=[...p.children].filter(n=>n.tagName===e.tagName);parts.unshift(e.tagName.toLowerCase()+':nth-of-type('+(same.indexOf(e)+1)+')');e=p;}return 'html>'+parts.join('>')};
          return [...document.body.querySelectorAll('*'),document.body].filter(e=>e instanceof HTMLElement&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden')
            .map(e=>{const s=getComputedStyle(e);return {selector:path(e),font:parseFloat(s.fontSize),lineHeight:s.lineHeight,tag:e.tagName,text:e.getAttribute('aria-label')||e.textContent?.slice(0,70)||''}});
        }""")
        rules=["html{font-size:16px!important;zoom:1!important}"]
        for item in sample:
            line=item["lineHeight"]
            finite=line.endswith("px")
            css=item["selector"]+"{font-size:"+str(item["font"]*2)+"px!important;"
            if finite: css+="line-height:"+str(float(line[:-2])*2)+"px!important;"
            rules.append(css+"}")
        page.add_style_tag(content="\n".join(rules)).evaluate("(e)=>e.id='kanso198-text2x-probe'")
        page.wait_for_timeout(550)
        field.click();field.press("Control+End")
        after=page.evaluate("""sample => {
          const box=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,right:r.right}};
          const dialog=document.querySelector('dialog.capture-modal[open]'),field=dialog.querySelector('textarea'),footer=dialog.querySelector('footer');
          return {rootFont:getComputedStyle(document.documentElement).fontSize,rootZoom:getComputedStyle(document.documentElement).zoom,
            width:innerWidth,height:innerHeight,dpr:devicePixelRatio,visualScale:visualViewport.scale,
            scrollWidth:document.documentElement.scrollWidth,dialog:box(dialog),field:box(field),footer:box(footer),
            fieldScrollTop:field.scrollTop,fieldScrollHeight:field.scrollHeight,fieldClientHeight:field.clientHeight,focused:document.activeElement===field,
            fonts:sample.map(item=>{const e=document.querySelector(item.selector);if(!e)return {...item,missing:true};const s=getComputedStyle(e);
              return {...item,afterFont:parseFloat(s.fontSize),afterLineHeight:s.lineHeight}})};
        }""",sample)
        mismatches=[]
        for item in after["fonts"]:
            if item.get("missing"):mismatches.append(item);continue
            if abs(item["afterFont"]-item["font"]*2)>.05:mismatches.append(item)
            if item["lineHeight"].endswith("px") and abs(float(item["afterLineHeight"][:-2])-float(item["lineHeight"][:-2])*2)>.15:mismatches.append(item)
        after["fontMismatches"]=mismatches
        assert after["rootFont"]=="16px" and after["rootZoom"]=="1"
        assert not mismatches,json.dumps(mismatches[:3],ensure_ascii=False)
        assert field.input_value()==original
        page.screenshot(path=str(directory/f"{label}-text2x-{width}.png"))
        records.append({"viewport":{"width":width,"height":height},"normal":normal,"text2x":after})
        page.evaluate("document.getElementById('kanso198-text2x-probe').remove()")
    page.set_viewport_size({"width":1440,"height":1000});page.wait_for_timeout(350)
    chrome_zoom=native_chrome_zoom(page,2)
    page.get_by_role("textbox",name="快速記錄內容",exact=True).click()
    page.get_by_role("textbox",name="快速記錄內容",exact=True).press("Control+End")
    assert page.get_by_role("textbox",name="快速記錄內容",exact=True).input_value()==original
    page.screenshot(path=str(directory/f"{label}-chrome200-1440.png"))
    chrome_zoom["reset"]=native_chrome_zoom(page,1)
    (directory/"measurements.json").write_text(json.dumps({"label":label,"fullOriginalValue":original,"cases":records,"nativeChrome200":chrome_zoom},ensure_ascii=False,indent=2)+"\n")
    return {"cases":len(records),"normalAndText2xFrames":len(records)*2,"fontMismatches":sum(len(r["text2x"]["fontMismatches"]) for r in records),"nativeChromeZoom":chrome_zoom["zoom"],"path":str(directory.relative_to(R))}

def port(n):
 with socket.socket() as s:return s.connect_ex(("127.0.0.1",n))==0
assert not port(24430) and not port(24431)
p=sync_playwright().start();ctx=None;result={"complete":False}
try:
 ctx=p.chromium.launch_persistent_context(str(W/"baseline-qualified-profile"),executable_path="/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",headless=True,viewport={"width":1440,"height":1000},ignore_default_args=["--disable-extensions"],args=["--no-sandbox","--disable-dev-shm-usage","--disable-extensions-except="+str(zoom_extension()),"--load-extension="+str(zoom_extension())])
 register_zoom_extension(ctx)
 ctx.set_default_timeout(20000);page=ctx.pages[0]
 result["rawInitialURLs"]=[item.url for item in ctx.pages]
 assert all(address=="about:blank" for address in result["rawInitialURLs"])
 ctx.set_offline(True)
 page.goto("http://127.0.0.1:24430/?note=6a36744b-a7d2-44b8-8cf2-874217c3d207",wait_until="domcontentloaded")
 dialog=page.get_by_role("dialog",name="快速記錄",exact=True)
 try:dialog.wait_for(timeout=2000)
 except Exception:
  page.get_by_role("button",name="快速記錄",exact=True).first.click();dialog.wait_for()
 (O/"actual-capture-dialog.html").write_text(dialog.evaluate("(el)=>el.outerHTML"))
 result["layout"]=capture_layout(page,O,"baseline");result["complete"]=True
except Exception:
 result["failure"]=traceback.format_exc()
 if ctx:
  try:page.screenshot(path=str(O/"failure.png"))
  except Exception:pass
 raise
finally:
 if ctx:ctx.close()
 p.stop();result["ownedChromeClosed"]=True
 (O/"verification.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
 print(json.dumps(result,ensure_ascii=False))
