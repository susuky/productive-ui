from pathlib import Path
import json
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/atlas-evolution-178'
results=[]
mutations=[('beforeinput','el.addEventListener("beforeinput",()=>{document.querySelector("#status").textContent="Save"},{once:true})'),('focus','el.addEventListener("focus",()=>{document.querySelector("#status").textContent="Save"},{once:true})'),('keydown','el.addEventListener("keydown",e=>{if(!e.ctrlKey&&e.key.length===1)document.querySelector("#status").textContent="Save"})')]

with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for mut,code in mutations:
  typ,initial,new='number','5','12'
  page=browser.new_page(viewport={'width':900,'height':500})
  page.set_content(f'<html lang="en"><head><title>Native numeric undo</title><style>body{{font:24px system-ui;padding:30px}}input{{font:32px system-ui;width:260px;padding:12px}}pre{{font:18px system-ui}}</style></head><body><h1>Native {typ}: {initial} → {new}</h1><label>Value <input aria-label="Value" type="{typ}" inputmode="decimal" step="any" value="{initial}" onfocus="this.select()"></label><pre id="status"></pre><script>window.events=[];for(const type of ["keydown","beforeinput","input","change"])document.querySelector("input").addEventListener(type,e=>{{window.events.push({{type,inputType:e.inputType,key:e.key,value:e.target.value}})}})</script></body></html>')
  page.locator('input').evaluate('(el,code)=>eval(code)',code)
  control=page.locator('input');control.click();control.press('Control+a');control.type(new,delay=80);typed=control.input_value();control.press('Control+z');undo=control.input_value();page.locator('#status').evaluate('(el,text)=>el.textContent=text',f'One Ctrl+Z: {undo}');page.screenshot(path=str(E/'screenshots'/f'plain-beforeedit-mutation-{mut}-undo.png'));control.press('Control+Shift+z');redo=control.input_value();events=page.evaluate('window.events');result={'type':typ,'mutation':mut,'initial':initial,'new':new,'typed':typed,'undo':undo,'redo':redo,'events':events,'passed':undo==initial and redo==new};results.append(result);page.close()
 browser.close()
(E/'raw/plain-beforeedit-mutations.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(results,ensure_ascii=False,indent=2))
