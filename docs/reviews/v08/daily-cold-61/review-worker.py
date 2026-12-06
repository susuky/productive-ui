from pathlib import Path
import json,sys,time,traceback
from playwright.sync_api import sync_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
ART=ROOT/'.artifacts/daily-cold-61'
EV=ROOT/'evidence/v08/daily-cold-61'
corpus=json.loads((EV/'author-original-complete.json').read_text())
pw=sync_playwright().start()
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
contexts={}
def launch(name):
    ctx=pw.chromium.launch_persistent_context(str(ART/('profile-'+name)),executable_path=CHROME,headless=True,viewport={'width':1440,'height':960},accept_downloads=True,args=['--no-sandbox'])
    ctx.set_default_timeout(10000)
    contexts[name]=ctx
    return ctx,ctx.pages[0] if ctx.pages else ctx.new_page()
def snap(page,name,full=False):
    data={'url':page.url,'viewport':page.viewport_size,'text':page.locator('body').inner_text(),'inputs':page.locator('input,textarea,[contenteditable=true]').evaluate_all("(es)=>es.map(e=>({tag:e.tagName,type:e.type,id:e.id,placeholder:e.getAttribute('placeholder'),aria:e.getAttribute('aria-label'),value:e.value??e.innerText}))")}
    (EV/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
    page.screenshot(path=str(EV/(name+'.png')),full_page=full)
    print(json.dumps({'snapshot':name,'url':page.url,'text':data['text'][:22000],'inputs':data['inputs']},ensure_ascii=False),flush=True)
def enlarge(page,name):
    result=page.evaluate("""() => {
      const old=document.querySelector('#dc61-text2x'); if(old) old.remove();
      const root=getComputedStyle(document.documentElement);const rootSize=root.fontSize;const rootLine=root.lineHeight;
      const es=[document.body,...document.body.querySelectorAll('*')];
      const before=es.map((e,i)=>{const s=getComputedStyle(e);e.setAttribute('data-dc61-scale',String(i));return {i,tag:e.tagName,fontSize:s.fontSize,lineHeight:s.lineHeight,appearance:s.appearance}});
      const style=document.createElement('style');style.id='dc61-text2x';
      style.textContent='html{font-size:'+rootSize+'!important;line-height:'+rootLine+'!important;}'+before.map(x=>'[data-dc61-scale="'+x.i+'"]{font-size:'+(parseFloat(x.fontSize)*2)+'px!important;'+(x.lineHeight==='normal'?'':'line-height:'+(parseFloat(x.lineHeight)*2)+'px!important;')+'}').join('');
      document.head.appendChild(style);
      const after=es.map((e,i)=>{const s=getComputedStyle(e);return {i,fontSize:s.fontSize,lineHeight:s.lineHeight,appearance:s.appearance}});
      return {rootBefore:{fontSize:rootSize,lineHeight:rootLine},rootAfter:{fontSize:getComputedStyle(document.documentElement).fontSize,lineHeight:getComputedStyle(document.documentElement).lineHeight},before,after,normalLineHeight:before.filter(x=>x.lineHeight==='normal')};
    }""")
    (EV/(name+'.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'enlargement':name,'elements':len(result['before']),'normal':len(result['normalLineHeight']),'root':result['rootAfter']},ensure_ascii=False),flush=True)
def reset_size(page):
    page.evaluate("() => document.querySelector('#dc61-text2x')?.remove()")
print('WORKER_READY',flush=True)
for line in sys.stdin:
    try:
        req=json.loads(line)
        with (EV/'commands.jsonl').open('a') as f:f.write(json.dumps(req,ensure_ascii=False)+'\n')
        print('BEGIN '+req.get('label',''),flush=True)
        exec(req['code'],globals())
        result={'label':req.get('label'),'status':'ok'}
    except Exception as e:
        result={'label':req.get('label') if 'req' in globals() else None,'status':'error','error':str(e),'traceback':traceback.format_exc()}
    with (EV/'results.jsonl').open('a') as f:f.write(json.dumps(result,ensure_ascii=False)+'\n')
    print(json.dumps(result,ensure_ascii=False),flush=True)
    if req.get('stop'):break
for c in contexts.values():
    try:c.close()
    except:pass
pw.stop()
