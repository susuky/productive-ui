from pathlib import Path
from datetime import datetime,timezone
import sys,json,os,signal,time,shutil,traceback
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');W=R/'.artifacts/atlas-evolution-96';E=R/'evidence/v08/atlas-evolution-96'
sys.path.insert(0,str(R/'evidence/v08/atlas-evolution-85/replay-source'))
import harness85 as h
h.OWN=W;h.EVID=E;h.DOC=R/'docs/reviews/v08/atlas-evolution-96'
(W/'owned-services.json').write_text('[]')
BASE=R/'.artifacts/atlas-evolution-93/dist-frozen';BUILD=W/'dist-frozen'
fixture=R/'evidence/v08/atlas-evolution-85/native-export-candidate.atlas'
es=(R/'skills/productive-ui/scripts/text-enlargement.mjs').read_text()
enlarge='('+es[es.index('export async function enlargeText'):es.index('export async function observeEnlargedText')].replace('export ','',1).strip()+')'
def save(name,value):(E/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
def scale(p):
 p.evaluate("document.documentElement.style.setProperty('font-size','16px','important');document.documentElement.style.setProperty('zoom','1','important')")
 v=p.evaluate(enlarge,{'factor':2,'includeRoot':False});assert v['complete'] and v['rootFontSize']['actual']=='16px';return v
geo="""()=>{
const box=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height}};
const text=e=>{const r=document.createRange();r.selectNodeContents(e);return box(r)};
const lifts=[...document.querySelectorAll('.overview-lifts > button')].map(e=>({text:e.innerText,box:box(e),number:box(e.querySelector('strong')),glyphs:text(e.querySelector('strong'))}));
const intersections=lifts.flatMap((a,i)=>lifts.slice(i+1).map(b=>({a:a.text,b:b.text,width:Math.max(0,Math.min(a.glyphs.right,b.glyphs.right)-Math.max(a.glyphs.x,b.glyphs.x)),height:Math.max(0,Math.min(a.glyphs.bottom,b.glyphs.bottom)-Math.max(a.glyphs.y,b.glyphs.y))}))).filter(x=>x.width>.5&&x.height>.5);
const header=document.querySelector('.overview-activity .section-heading'),heading=header.querySelector('h2'),button=header.querySelector('button');
return {lifts,intersections,heading:{text:heading.innerText,box:box(heading),glyphs:text(heading),lineHeight:getComputedStyle(heading).lineHeight},header:box(header),action:{text:button.innerText,box:box(button)},documentWidth:document.documentElement.scrollWidth,viewport:[innerWidth,innerHeight],rootFont:getComputedStyle(document.documentElement).fontSize,rootZoom:getComputedStyle(document.documentElement).zoom}
}"""
records=[];native=[];browser=None
try:
 runtimes={name:h.start_runtime(name,port,dist) for name,port,dist in [('baseline',23696,BASE),('candidate',23697,BUILD)]}
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=h.CHROME,headless=True,args=['--no-sandbox'])
  for name,port in [('baseline',23696),('candidate',23697)]:
   c=browser.new_context(viewport={'width':1440,'height':960},device_scale_factor=1,timezone_id='Asia/Taipei');p=c.new_page();p.set_default_timeout(12000)
   h.fresh(p,port,'/overview');h.login(p,runtimes[name]);body=h.import_native(p,port,fixture);assert '12' in body and '還原' in body
   for width,height in [(1440,960),(390,844),(320,568),(390,480)]:
    for factor in [1,2]:
     p.set_viewport_size({'width':width,'height':height});h.fresh(p,port,'/overview');p.locator('.overview-lifts').wait_for()
     metrics=scale(p) if factor==2 else None
     p.locator('.overview-activity').scroll_into_view_if_needed();obs=p.evaluate(geo);key=f'{name}-{width}x{height}-{factor}x'
     save(key,{'observation':obs,'enlargement':metrics});p.screenshot(path=str(E/(key+'.png')));records.append({'build':name,'key':key,**obs})
     if name=='candidate':
      assert not obs['intersections'],obs
      assert obs['documentWidth']<=width,obs
      for lift in obs['lifts']:assert lift['glyphs']['x']>=lift['box']['x']-.5 and lift['glyphs']['right']<=lift['box']['right']+.5,lift
      assert obs['heading']['box']['height']<=float(obs['heading']['lineHeight'].replace('px',''))*1.2,obs
      assert obs['action']['box']['x']>=-.5 and obs['action']['box']['right']<=width+.5,obs
   if name=='candidate':
    p.set_viewport_size({'width':320,'height':568});h.fresh(p,port,'/overview');scale(p);p.locator('.overview-lifts > button').nth(1).click();p.wait_for_url('**/#/insights/**');native.append({'action':'strength detail at 320px true2x','url':p.url})
    h.fresh(p,port,'/overview');scale(p);p.get_by_role('button',name='查看期間紀錄',exact=True).click();p.wait_for_url('**/#/journal?**');native.append({'action':'complete training period at 320px true2x','url':p.url})
   c.close()
  browser.close();browser=None
 save('verification',{'at':datetime.now(timezone.utc).isoformat(),'pass':True,'baseline':str(BASE),'candidate':str(BUILD),'matchedStates':len(records),'records':records,'native':native})
 print('ATLAS96_MATCHED_PASS',len(records),flush=True)
except BaseException as error:
 save('failure',{'error':repr(error),'traceback':traceback.format_exc(),'records':records,'native':native});raise
finally:
 if browser:
  try:browser.close()
  except Exception:pass
 services=json.loads((W/'owned-services.json').read_text());cleanup=[]
 for service in services:
  pid=service['pid'];proc=Path('/proc')/str(pid)
  if proc.exists():
   env=(proc/'environ').read_bytes();assert str(W).encode() in env
   os.kill(pid,signal.SIGTERM)
   for _ in range(50):
    if not proc.exists():break
    time.sleep(.1)
  cleanup.append({'pid':pid,'port':service['port'],'closed':not proc.exists()})
 save('cleanup',cleanup)
