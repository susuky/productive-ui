import os,sys,json,time,socket,subprocess,traceback
from pathlib import Path
from datetime import datetime,timezone
from urllib.request import urlopen
from playwright.sync_api import sync_playwright,expect
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/daily-cold-20-followup';P=Path('/tmp/daily-cold-20-jov5wqge')
BUILD='/tmp/kanso-v08/dist-iteration20-isolated-release'
TITLE='山谷聲景觀測與器材交接：雨後樹蛙、夜行列車與風聲的時間標記 — Valley Soundscape Field Notes / December 2026'
TEXT='風聲採樣 B-07\nRain break / 22:41'
def stamp():return datetime.now(timezone.utc).isoformat()
def record(kind,data):
 with (E/'isolated-build-events.jsonl').open('a') as f:f.write(json.dumps({'at':stamp(),'kind':kind,**data},ensure_ascii=False)+'\n')
def port():
 with socket.socket() as s:s.bind(('127.0.0.1',0));return s.getsockname()[1]
def listening(p):
 with socket.socket() as s:s.settimeout(.5);return s.connect_ex(('127.0.0.1',p))==0
def snap(p,name):
 p.screenshot(path=str(E/(name+'.png')))
 (E/(name+'.json')).write_text(json.dumps({'at':stamp(),'url':p.url,'viewport':p.viewport_size,'body':p.locator('body').inner_text(),'assets':p.locator('script[src]').evaluate_all('es=>es.map(e=>e.src)')},ensure_ascii=False,indent=2))
def double(p,name):
 p.add_style_tag(content='*,*::before,*::after{transition:none!important;animation:none!important}')
 for round_number in range(4):
  data=p.evaluate(r"""() => {
   const path=e=>{let out=[];while(e&&e.nodeType===1){let n=CSS.escape(e.localName);if(e.parentElement){const same=[...e.parentElement.children].filter(x=>x.localName===e.localName);n+=':nth-of-type('+(same.indexOf(e)+1)+')'}out.unshift(n);e=e.parentElement}return out.join(' > ')};
   const els=[...document.querySelectorAll('*')].filter(e=>{let r=e.getBoundingClientRect(),s=getComputedStyle(e);return e===document.documentElement||(r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none')});
   let st=document.querySelector('#isolated-font-double');if(!st){st=document.createElement('style');st.id='isolated-font-double';document.head.append(st)}st.sheet.disabled=true;
   const before=els.map((e,i)=>{let s=getComputedStyle(e);return {index:i,path:path(e),tag:e.tagName,cls:String(e.className),fontSize:s.fontSize,lineHeight:s.lineHeight,text:(e.textContent||'').slice(0,80)}});
   st.textContent=before.map(b=>b.path+'{font-size:'+parseFloat(b.fontSize)*2+'px!important;'+(/^[\d.]+px$/.test(b.lineHeight)?'line-height:'+parseFloat(b.lineHeight)*2+'px!important;':'')+'}').join('\n');st.sheet.disabled=false;return {before}
  }""")
  p.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
  data['after']=p.evaluate("before=>before.map(b=>{const e=document.querySelector(b.path);if(!e)return {index:b.index,missing:true};let s=getComputedStyle(e);return {index:b.index,fontSize:s.fontSize,lineHeight:s.lineHeight}})",data['before'])
  bad=[]
  for b,a in zip(data['before'],data['after']):
   if a.get('missing'):bad.append({'index':b['index'],'reason':'node replaced'});continue
   for key in ['fontSize','lineHeight']:
    if b[key].endswith('px') and (not a[key].endswith('px') or abs(float(a[key][:-2])-float(b[key][:-2])*2)>.06):bad.append({'index':b['index'],'property':key,'before':b[key],'after':a[key]})
  data.update({'at':stamp(),'round':round_number,'mismatches':bad,'method':'Snapshot all currently rendered elements and HTML root before absolute px x2 in test-only stylesheet; transitions disabled; two animation frames. Re-query current paths after responsive node replacement.'})
  (E/(name+'-round'+str(round_number)+'-font-samples.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2))
  if not bad and round_number>0:break
 assert not bad
 snap(p,name+'-2x');return len(data['before'])

def export(p,label,name,open_menu=True):
 if open_menu:p.get_by_title('白板選單',exact=True).click()
 with p.expect_download() as pending:p.get_by_role('button',name=label,exact=True).click()
 d=pending.value;path=E/'downloads'/name;d.save_as(str(path));record('actual_download',{'file':name,'suggested_name':d.suggested_filename,'bytes':path.stat().st_size})
 return path
pk,pp=port(),port();url='http://127.0.0.1:'+str(pk);contexts=[];kp=None;pw=None;browser=None;success=False
log=(P/'kanso20-isolated-fixture.log').open('w')
try:
 kp=subprocess.Popen(['node',str(R/'docs/cases/products/kanso/v08/iteration-13/fixture.mjs')],cwd=R,env=dict(os.environ,KANSO_V08_DIST=BUILD,KANSO_V08_DATA=str(P/'kanso'),KANSO_V08_PORT=str(pk),KANSO_V08_PREVIEW=str(pp),KANSO_V12_CANVAS=str(R/'docs/cases/products/kanso/v08/iteration-15/fixture-canvas.json')),stdout=log,stderr=subprocess.STDOUT)
 for _ in range(150):
  if kp.poll() is not None:raise RuntimeError('fixture exited')
  try:
   with urlopen(url,timeout=1) as r:
    if r.status==200:break
  except Exception:pass
  time.sleep(.2)
 else:raise RuntimeError('fixture startup timeout')
 record('fixture_ready',{'url':url,'private_ports':[pk,pp],'build':BUILD})
 pw=sync_playwright().start();browser=pw.chromium.launch(channel='chrome',headless=True)
 c=browser.new_context(viewport={'width':1440,'height':900},locale='zh-TW',accept_downloads=True);contexts.append(c)
 assert c.storage_state()=={'cookies':[],'origins':[]}
 p=c.new_page();p.set_default_timeout(15000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(url+'/?note=39b1a33c-5a11-4737-857d-47aa7756c74b')
 expect(p.get_by_label('筆記標題',exact=True)).to_have_value(TITLE)
 body=p.get_by_role('textbox',name='筆記內容',exact=True);expect(body).to_contain_text('Wind dropped; retain take V-12')
 assert p.locator('.note-list:visible').count()==0;snap(p,'kanso20-isolated-note-desktop')
 p.set_viewport_size({'width':390,'height':640});note_samples=double(p,'kanso20-isolated-note-390x640')
 p.set_viewport_size({'width':1440,'height':900});p.goto(url+'/?note=a8f894b8-bfc1-43a1-9947-921f15c1bbdf');p.locator('canvas.static').wait_for(state='visible')
 p.wait_for_function("()=>[...document.fonts].some(f=>f.family==='Excalifont'&&f.status==='loaded')");p.evaluate('()=>document.fonts.ready')
 p.get_by_role('button',name='顯示全部內容',exact=True).click();snap(p,'kanso20-isolated-original-board')
 native=export(p,'白板 .excalidraw','kanso20-isolated-original.excalidraw');png=export(p,'PNG 圖片','kanso20-isolated-original.png')
 actual=next(e for e in json.loads(native.read_text())['elements'] if e['id']=='4eZSQGNQxId6Amcog-r3U');assert actual['text']==TEXT and actual['width']>182
 c2=browser.new_context(viewport={'width':1440,'height':900},locale='zh-TW',accept_downloads=True);contexts.append(c2);assert c2.storage_state()=={'cookies':[],'origins':[]}
 q=c2.new_page();q.set_default_timeout(15000);q.on('pageerror',lambda e:errors.append(str(e)));q.goto(url+'/?note=a8f894b8-bfc1-43a1-9947-921f15c1bbdf');q.locator('canvas.static').wait_for(state='visible');q.get_by_role('button',name='顯示全部內容',exact=True).click();snap(q,'kanso20-isolated-fresh-board')
 q.set_viewport_size({'width':320,'height':568});q.get_by_title('白板選單',exact=True).click();menu_samples=double(q,'kanso20-isolated-export-320x568')
 bounds=q.locator('.canvas-actions-menu > .popover-menu').bounding_box();assert bounds['x']>=0 and bounds['x']+bounds['width']<=321 and bounds['y']+bounds['height']<=568
 mobile=export(q,'白板 .excalidraw','kanso20-isolated-mobile-2x.excalidraw',False);assert next(e for e in json.loads(mobile.read_text())['elements'] if e['id']=='4eZSQGNQxId6Amcog-r3U')['text']==TEXT
 pic=c2.new_page();pic.goto(png.as_uri());snap(pic,'kanso20-isolated-png-reopened')
 assert errors==[]
 result={'at':stamp(),'build':BUILD,'fresh_contexts_without_storage':2,'note_title_and_offline_body':True,'note_list_visible':False,'native_text':actual['text'],'native_width':actual['width'],'font_samples':{'note':note_samples,'menu':menu_samples},'font_mismatches':0,'mobile_menu_bounds':bounds,'native_export':True,'png_reopened':True,'runtime_errors':errors,'assets':p.locator('script[src]').evaluate_all('es=>es.map(e=>e.src)')}
 (E/'kanso20-isolated-targeted-result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));record('targeted_pass',result);success=True;print(json.dumps(result,ensure_ascii=False),flush=True)
except Exception:
 record('failure',{'traceback':traceback.format_exc()});raise
finally:
 for c in contexts:
  try:c.close()
  except Exception:pass
 if browser:browser.close()
 if pw:pw.stop()
 if kp and kp.poll() is None:
  kp.terminate()
  try:kp.wait(timeout=5)
  except subprocess.TimeoutExpired:kp.kill();kp.wait()
 log.close()
 cleanup={'at':stamp(),'own_ports_closed':{str(x):not listening(x) for x in [pk,pp]},'shared_ports_live':{str(x):listening(x) for x in [3001,3015,4310,5840,5944,5954,5964]},'contexts_closed':len(contexts),'success':success}
 (E/'isolated-cleanup.json').write_text(json.dumps(cleanup,indent=2));record('cleanup',cleanup);print('ISOLATED_CLEANUP',json.dumps(cleanup),flush=True)
