import sys,os,json,time,socket,subprocess,tempfile,traceback
from pathlib import Path
from datetime import datetime,timezone
from urllib.request import urlopen
from playwright.sync_api import sync_playwright,expect
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/daily-cold-20'; E.mkdir(parents=True,exist_ok=True)
D=R/'docs/reviews/v08/daily-cold-20'; D.mkdir(parents=True,exist_ok=True)
P=Path(tempfile.mkdtemp(prefix='daily-cold-20-')); P.chmod(0o700)
children=[]; contexts=[]
def stamp(): return datetime.now(timezone.utc).isoformat()
def record(kind, data): 
 with (E/'events.jsonl').open('a') as f: f.write(json.dumps({'at':stamp(),'kind':kind,**data},ensure_ascii=False)+'\n')
def port():
 s=socket.socket();s.bind(('127.0.0.1',0));p=s.getsockname()[1];s.close();return p
def start(argv,cwd,env,name):
 f=(P/(name+'.log')).open('w');proc=subprocess.Popen(argv,cwd=cwd,env=dict(os.environ,**env),stdout=f,stderr=subprocess.STDOUT);children.append((proc,f,name));return proc
def ready(url,proc):
 for _ in range(150):
  if proc.poll() is not None: raise RuntimeError('fixture exited '+str(proc.returncode))
  try:
   with urlopen(url,timeout=1) as r:
    if r.status==200:return
  except Exception: pass
  time.sleep(.2)
 raise RuntimeError('fixture timeout')
def snap(page,name):
 page.screenshot(path=str(E/(name+'.png')),full_page=False)
 data={'at':stamp(),'url':page.url,'viewport':page.viewport_size,'body':page.locator('body').inner_text(),'controls':page.locator('button,input,textarea,select,[contenteditable=true],[role=button]').evaluate_all("""els=>els.map(e=>({tag:e.tagName,role:e.getAttribute('role'),type:e.getAttribute('type'),text:(e.innerText||'').slice(0,140),label:e.getAttribute('aria-label'),placeholder:e.getAttribute('placeholder'),title:e.getAttribute('title'),value:e.value,editable:e.getAttribute('contenteditable')}))""")}
 (E/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2))
 print(json.dumps({'snapshot':name,'url':page.url,'body':data['body'][:22000],'controls':data['controls']},ensure_ascii=False),flush=True)
 return data
def double_text(page,name):
 page.add_style_tag(content='*,*::before,*::after {transition:none !important;animation:none !important;}')
 page.wait_for_timeout(120)
 data=page.evaluate("""() => {
 const els=[...document.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return e===document.documentElement || (r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none');});
 const before=els.map((e,i)=>{const s=getComputedStyle(e);return {index:i,tag:e.tagName,id:e.id,cls:String(e.className).slice(0,160),text:(e.textContent||'').slice(0,100),fontSize:s.fontSize,lineHeight:s.lineHeight,cssText:e.style.cssText};});
 window.__dailyTextSamples={els,before};
 before.forEach((b,i)=>{els[i].style.setProperty('font-size',parseFloat(b.fontSize)*2+'px','important');if(/^[\\d.]+px$/.test(b.lineHeight))els[i].style.setProperty('line-height',parseFloat(b.lineHeight)*2+'px','important');});
 return {before,rootBefore:before.find(x=>x.tag==='HTML')};
 }""")
 page.wait_for_timeout(120)
 data['after']=page.evaluate("""() => window.__dailyTextSamples.els.map((e,i)=>{const s=getComputedStyle(e);return {index:i,fontSize:s.fontSize,lineHeight:s.lineHeight}})""")
 data['at']=stamp(); data['viewport']=page.viewport_size
 (E/(name+'-font-samples.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2))
 snap(page,name+'-2x')
 errors=[]
 for b,a in zip(data['before'],data['after']):
  if abs(float(a['fontSize'][:-2])-float(b['fontSize'][:-2])*2)>.06: errors.append({'kind':'fontSize','before':b,'after':a})
  if b['lineHeight'].endswith('px') and abs(float(a['lineHeight'][:-2])-float(b['lineHeight'][:-2])*2)>.06:errors.append({'kind':'lineHeight','before':b,'after':a})
 print(json.dumps({'font_samples':name,'count':len(data['before']),'root':data['rootBefore'],'errors':errors[:20],'error_count':len(errors)},ensure_ascii=False),flush=True)
 return data
def restore_text(page):
 page.evaluate("() => {const x=window.__dailyTextSamples;if(x)x.els.forEach((e,i)=>e.style.cssText=x.before[i].cssText);delete window.__dailyTextSamples;}")
 page.wait_for_timeout(100)
try:
 record('protocol',{'rubric_written_before_ui':True,'allowed_reads':['AGENTS.md','atlas20/fixture-setup.md','kanso19/fixture-setup.md','atlas15/fresh-fixture.py','kanso13/fixture.mjs','atlas20/fixture-data/authored-session.json','kanso18/fixture-data/titles.json'],'initial_failed_tool':'absolute cwd rejected; corrected to relative cwd .'})
 pa,pk,pp=port(),port(),port()
 aurl='http://127.0.0.1:'+str(pa);kurl='http://127.0.0.1:'+str(pk)
 ap=start(['node','--experimental-transform-types','scripts/local-server.ts'],'/home/nvidia/ping/training-atlas',{'HOST':'127.0.0.1','PORT':str(pa),'LOCAL_DB':str(P/'atlas.sqlite'),'LOCAL_WEB_DIR':'/tmp/atlas-v08/dist-iteration20-release','LOCAL_DEV_AUTH_ENABLED':'true','DEV_AUTH_SECRET':os.urandom(16).hex(),'CODEX_ENABLED':'false'},'atlas')
 kp=start(['node',str(R/'docs/cases/products/kanso/v08/iteration-13/fixture.mjs')],str(R),{'KANSO_V08_DIST':'/tmp/kanso-v08/dist-iteration19-release','KANSO_V08_DATA':str(P/'kanso'),'KANSO_V08_PORT':str(pk),'KANSO_V08_PREVIEW':str(pp),'KANSO_V12_CANVAS':str(R/'docs/cases/products/kanso/v08/iteration-15/fixture-canvas.json')},'kanso')
 ready(aurl,ap);ready(kurl,kp)
 subprocess.run(['/home/nvidia/miniforge3/bin/python',str(R/'docs/cases/products/atlas/v08/iteration-15/fresh-fixture.py'),str(P/'atlas')],env=dict(os.environ,ATLAS_TEST_URL=aurl),check=True,stdout=(P/'seed.log').open('w'),stderr=subprocess.STDOUT)
 setup=json.loads((P/'atlas/setup.json').read_text())
 pw=sync_playwright().start();browser=pw.chromium.launch(headless=True,channel='chrome')
 ca=browser.new_context(viewport={'width':1440,'height':900},locale='zh-TW',timezone_id='Asia/Taipei',accept_downloads=True,service_workers='allow',storage_state=setup['state']);contexts.append(ca)
 ck=browser.new_context(viewport={'width':1440,'height':900},locale='zh-TW',timezone_id='Asia/Taipei',accept_downloads=True,service_workers='allow');contexts.append(ck)
 a=ca.new_page();a.clock.set_fixed_time(setup['at']);k=ck.new_page()
 a.goto(aurl);k.goto(kurl)
 record('first_ui_open',{'atlas':aurl,'kanso':kurl,'atlas_build':'/tmp/atlas-v08/dist-iteration20-release','kanso_build':'/tmp/kanso-v08/dist-iteration19-release','ports':[pa,pk,pp]})
 print(json.dumps({'ready':True,'atlas':aurl,'kanso':kurl,'fixture_date':setup['date'],'private_dir':str(P)}),flush=True)
 for line in sys.stdin:
  try:
   req=json.loads(line)
   if req.get('op')=='close':break
   record('command',{'id':req.get('id'),'code':req.get('code')})
   exec(req['code'],globals())
   print(json.dumps({'completed':req.get('id'),'at':stamp()}),flush=True)
  except Exception as ex:
   detail=traceback.format_exc();record('failure',{'id':req.get('id'),'error':detail});print(detail,flush=True)
except Exception:
 record('worker_failure',{'error':traceback.format_exc()});print(traceback.format_exc(),flush=True)
finally:
 for c in contexts:
  try:c.close()
  except Exception:pass
 try:browser.close();pw.stop()
 except Exception:pass
 for proc,f,name in children:
  if proc.poll() is None:
   proc.terminate()
   try:proc.wait(timeout=5)
   except subprocess.TimeoutExpired:proc.kill();proc.wait()
  f.close()
  record('fixture_stopped',{'name':name,'pid':proc.pid,'exit_code':proc.returncode})
 record('closed',{})
 print('WORKER_CLOSED',flush=True)
