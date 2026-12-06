import json, sys, traceback, time
from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path('/home/nvidia/ping/productive-ui')
evidence=base/'evidence/v08/atlas-refinement-34'
evidence.mkdir(parents=True,exist_ok=True)
inputs=json.loads((base/'evidence/v08/atlas-refinement-33/original-inputs.json').read_text())
pw=sync_playwright().start()
browser=pw.chromium.launch(headless=True)
context=browser.new_context(viewport={'width':1440,'height':1000},accept_downloads=True)
page=context.new_page()
def record(name,value):
    (evidence/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2))
def snap(name,full=False,p=None):
    target=p or page
    target.screenshot(path=str(evidence/(name+'.png')),full_page=full)
    text=target.locator('body').inner_text()
    (evidence/(name+'.txt')).write_text(text)
    return {'name':name,'url':target.url,'body':text}
def controls(p=None):
    target=p or page
    return target.locator('input,textarea,button,select,[contenteditable=true]').evaluate_all("""es=>es.map(e=>({tag:e.tagName,type:e.type,role:e.getAttribute('role'),placeholder:e.getAttribute('placeholder'),aria:e.getAttribute('aria-label'),text:e.innerText,value:e.value,disabled:e.disabled,rect:{x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}}))""")
print(json.dumps({'ready':True}),flush=True)
for line in sys.stdin:
    try:
        req=json.loads(line)
        if req.get('quit'):
            browser.close(); pw.stop(); print(json.dumps({'closed':True}),flush=True); break
        out=None
        exec(req['code'],globals())
        result={'id':req.get('id'),'ok':True,'out':out}
    except Exception as exc:
        result={'id':req.get('id'),'ok':False,'error':type(exc).__name__+': '+str(exc),'trace':traceback.format_exc()}
    with (evidence/'interaction-transcript.jsonl').open('a') as f:
        f.write(json.dumps({'request':req,'result':result},ensure_ascii=False)+'\n')
    print(json.dumps(result,ensure_ascii=False),flush=True)
