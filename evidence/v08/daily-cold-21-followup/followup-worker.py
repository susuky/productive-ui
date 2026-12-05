import os, sys, json, time, pathlib, subprocess, secrets, urllib.request, traceback, datetime, signal
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path('/home/nvidia/ping/productive-ui')
E=ROOT/'evidence/v08/daily-cold-21-followup'
E.mkdir(parents=True,exist_ok=True)
P=E/'private'; P.mkdir(exist_ok=True)
D=E/'downloads'; D.mkdir(exist_ok=True)
children=[]; contexts=[]
def now(): return datetime.datetime.now(datetime.timezone.utc).isoformat()
def log(event,**data):
    with (E/'events.jsonl').open('a') as f: f.write(json.dumps({'at':now(),'event':event,**data},ensure_ascii=False)+'\n')
def emit(v):
    log('observation',value=v)
    print(json.dumps(v,ensure_ascii=False,default=str),flush=True)
def launch(argv,cwd,env,name):
    out=(E/(name+'-server.log')).open('ab')
    child=subprocess.Popen(argv,cwd=cwd,env={**os.environ,**env},stdout=out,stderr=subprocess.STDOUT,start_new_session=True)
    children.append((child,out,name))
    log('fixture-start',name=name,pid=child.pid)
    return child
def wait_http(url):
    for i in range(100):
        try:
            with urllib.request.urlopen(url,timeout=1) as r:
                if r.status==200: return
        except Exception: time.sleep(.2)
    raise RuntimeError('not ready '+url)
def snap(name,p=None):
    p=p or page
    p.screenshot(path=str(E/(name+'.png')),full_page=False)
    data=p.evaluate("""() => ({url:location.href,at:new Date().toISOString(),viewport:{w:innerWidth,h:innerHeight},document:{w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight},text:document.body.innerText,inputs:[...document.querySelectorAll('input,textarea,[contenteditable=true]')].map(e=>({tag:e.tagName,type:e.type,name:e.getAttribute('aria-label'),placeholder:e.getAttribute('placeholder'),value:e.type==='password'?'[private]':e.value??e.textContent,rect:JSON.parse(JSON.stringify(e.getBoundingClientRect())),editable:e.isContentEditable})),focus:{tag:document.activeElement?.tagName,name:document.activeElement?.getAttribute('aria-label'),placeholder:document.activeElement?.getAttribute('placeholder')},buttons:[...document.querySelectorAll('button')].filter(e=>e.getClientRects().length).map(e=>({text:e.innerText,label:e.getAttribute('aria-label'),title:e.getAttribute('title'),disabled:e.disabled,rect:JSON.parse(JSON.stringify(e.getBoundingClientRect()))}))})""")
    (E/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2))
    log('snapshot',name=name,url=p.url)
    return data
def show(name,p=None):
    data=snap(name,p)
    emit({'snapshot':name,'url':data['url'],'text':data['text'],'inputs':data['inputs'],'buttons':data['buttons'],'focus':data['focus']})
def fonts(name,p=None):
    p=p or page
    p.evaluate("""() => { if(!document.querySelector('#review-disable-motion')) { let s=document.createElement('style');s.id='review-disable-motion';s.textContent='*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}';document.head.append(s) } }""")
    rounds=[]
    for r in range(4):
        p.evaluate("""() => { if(window.__reviewFontEntries) for(const o of window.__reviewFontEntries) if(o.e.isConnected){o.f?o.e.style.setProperty('font-size',o.f,o.fp):o.e.style.removeProperty('font-size');o.l?o.e.style.setProperty('line-height',o.l,o.lp):o.e.style.removeProperty('line-height')} }""")
        p.wait_for_timeout(120)
        base=p.evaluate("""() => {window.__reviewFontEntries=[...document.querySelectorAll('*')].filter(e=>e instanceof HTMLElement).map((e,i)=>{const c=getComputedStyle(e);return{e,i,f:e.style.getPropertyValue('font-size'),fp:e.style.getPropertyPriority('font-size'),l:e.style.getPropertyValue('line-height'),lp:e.style.getPropertyPriority('line-height'),font:parseFloat(c.fontSize),line:c.lineHeight==='normal'?null:parseFloat(c.lineHeight),tag:e.tagName,id:e.id,cls:String(e.className).slice(0,160),text:(e.innerText??e.textContent??'').slice(0,90),visible:!!e.getClientRects().length}}); return window.__reviewFontEntries.map(({e,...o})=>o)}""")
        p.evaluate("""() => {for(const o of window.__reviewFontEntries){o.e.style.setProperty('font-size',o.font*2+'px','important');if(o.line!==null)o.e.style.setProperty('line-height',o.line*2+'px','important')}}""")
        p.wait_for_timeout(250)
        measured=p.evaluate("""() => { const current=[...document.querySelectorAll('*')].filter(e=>e instanceof HTMLElement),known=new Set(window.__reviewFontEntries.map(o=>o.e));return{current:current.length,replaced:current.filter(e=>!known.has(e)).map(e=>({tag:e.tagName,id:e.id,cls:String(e.className).slice(0,160)})),samples:window.__reviewFontEntries.map(o=>{let c=getComputedStyle(o.e);return {i:o.i,tag:o.tag,id:o.id,cls:o.cls,text:o.text,connected:o.e.isConnected,visible:!!o.e.getClientRects().length,beforeFont:o.font,afterFont:parseFloat(c.fontSize),beforeLine:o.line,afterLine:c.lineHeight==='normal'?null:parseFloat(c.lineHeight)}})}}""")
        rounds.append({'round':r,'baseline':base,'measured':measured})
        if not measured['replaced']: break
    result={'at':now(),'rounds':rounds,'exact':all(abs(s['afterFont']-s['beforeFont']*2)<.02 and (s['beforeLine'] is None or abs(s['afterLine']-s['beforeLine']*2)<.02) for s in measured['samples'] if s['connected']),'replacementCount':len(measured['replaced'])}
    (E/(name+'-font-samples.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
    log('font-sample',name=name,rounds=len(rounds),exact=result['exact'],replacementCount=result['replacementCount'],elements=measured['current'])
    return {'exact':result['exact'],'replacementCount':result['replacementCount'],'rounds':len(rounds),'elements':measured['current']}
def restore(p=None):
    p=p or page
    p.evaluate("""() => { if(window.__reviewFontEntries) for(const o of window.__reviewFontEntries) if(o.e.isConnected){o.f?o.e.style.setProperty('font-size',o.f,o.fp):o.e.style.removeProperty('font-size');o.l?o.e.style.setProperty('line-height',o.l,o.lp):o.e.style.removeProperty('line-height')} window.__reviewFontEntries=null;document.querySelector('#review-disable-motion')?.remove() }""")
    p.wait_for_timeout(150)
def matrix(prefix,p=None):
    p=p or page
    results=[]
    for w,h in [(1440,900),(1024,768),(390,640),(320,568),(390,420)]:
        restore(p)
        p.set_viewport_size({'width':w,'height':h})
        p.wait_for_timeout(250)
        snap(f'{prefix}-{w}x{h}-normal',p)
        f=fonts(f'{prefix}-{w}x{h}',p)
        data=snap(f'{prefix}-{w}x{h}-2x',p)
        results.append({'size':[w,h],**f,'document':data['document'],'inputs':len(data['inputs'])})
    restore(p)
    emit(results)
secret=(P/'atlas-dev-secret').read_text() if (P/'atlas-dev-secret').exists() else secrets.token_urlsafe(32)
(P/'atlas-dev-secret').write_text(secret)
launch(['node','--experimental-transform-types','scripts/local-server.ts'],'/home/nvidia/ping/training-atlas',
       {'HOST':'127.0.0.1','PORT':'6251','LOCAL_DB':str(P/'atlas.sqlite'),'LOCAL_WEB_DIR':'/tmp/atlas-v08/dist-iteration21-release','LOCAL_DEV_AUTH_ENABLED':'true','DEV_AUTH_SECRET':secret,'CODEX_ENABLED':'false'},'atlas')
launch(['node',str(ROOT/'docs/cases/products/kanso/v08/iteration-13/fixture.mjs')],str(ROOT),
       {'KANSO_V08_DIST':'/tmp/kanso-v08/dist-iteration20-isolated-release','KANSO_V08_DATA':str(P/'kanso'),'KANSO_V08_PORT':'6252','KANSO_V08_PREVIEW':'6253','KANSO_V12_CANVAS':str(ROOT/'docs/cases/products/kanso/v08/iteration-15/fixture-canvas.json')},'kanso')
emit({'stage':'fixtures-started'})
wait_http('http://127.0.0.1:6251/')
wait_http('http://127.0.0.1:6252/')
if not list((P/'atlas').rglob('setup.json')):
    with (P/'atlas-setup.log').open('a') as out:
        cp=subprocess.run(['/home/nvidia/miniforge3/bin/python',str(ROOT/'docs/cases/products/atlas/v08/iteration-15/fresh-fixture.py'),str(P/'atlas')],env={**os.environ,'ATLAS_TEST_URL':'http://127.0.0.1:6251'},stdout=out,stderr=subprocess.STDOUT,timeout=90)
    if cp.returncode: raise RuntimeError('fixture setup failed, private log')
paths=list((P/'atlas').rglob('setup.json'))
setup=json.loads(paths[0].read_text())
setup['state']=setup['state'].replace('/daily-cold-21/','/daily-cold-21-followup/')
pw=sync_playwright().start()
browser=pw.chromium.launch(channel='chrome',headless=True)
atlas=browser.new_context(storage_state=setup['state'],accept_downloads=True,service_workers='allow',viewport={'width':1440,'height':900})
contexts.append(atlas)
a=atlas.new_page()
a.clock.set_fixed_time(setup['at'])
a.goto(setup['baseUrl'])
a.wait_for_timeout(800)
kanso=browser.new_context(accept_downloads=True,service_workers='allow',viewport={'width':1440,'height':900})
contexts.append(kanso)
k=kanso.new_page(); k.goto('http://127.0.0.1:6252/'); k.wait_for_timeout(700)
page=a
emit({'stage':'ready','setupKeys':list(setup.keys()),'atlas':a.url,'kanso':k.url})
try:
    for line in sys.stdin:
        cmd=json.loads(line)
        if cmd.get('stop'): break
        code=cmd['code']
        log('command',code=code)
        try: exec(code,globals())
        except Exception as exc:
            log('error',error=str(exc),trace=traceback.format_exc())
            emit({'error':str(exc),'trace':traceback.format_exc()})
        emit({'command_done':now()})
finally:
    for c in contexts:
        try: c.close()
        except: pass
    browser.close(); pw.stop()
    for child,out,name in children:
        if child.poll() is None:
            os.killpg(child.pid,signal.SIGTERM)
            try: child.wait(timeout=5)
            except subprocess.TimeoutExpired: os.killpg(child.pid,signal.SIGKILL);child.wait()
        out.close()
    log('cleanup',children=[{'name':n,'pid':c.pid,'returncode':c.returncode} for c,o,n in children])
    emit({'stage':'stopped'})
