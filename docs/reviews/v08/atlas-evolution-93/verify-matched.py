from pathlib import Path
from datetime import datetime,timezone
import sys,json,os,signal,subprocess,time,traceback
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');W=R/'.artifacts/atlas-evolution-93';E=R/'evidence/v08/atlas-evolution-93'
sys.path.insert(0,str(R/'evidence/v08/atlas-evolution-85/replay-source'))
import harness85 as h
h.OWN=W;h.EVID=E;h.DOC=R/'docs/reviews/v08/atlas-evolution-93'
BASE=R/'.artifacts/atlas-evolution-85/dist-integrated-actual';BUILD=W/'dist-frozen'
fixture=R/'evidence/v08/atlas-evolution-85/native-export-candidate.atlas'
es=(R/'skills/productive-ui/scripts/text-enlargement.mjs').read_text()
enlarge='('+es[es.index('export async function enlargeText'):es.index('export async function observeEnlargedText')].replace('export ','',1).strip()+')'
def save(name,value):(E/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
def scale(page):
 page.evaluate("document.documentElement.style.setProperty('font-size','16px','important');document.documentElement.style.setProperty('zoom','1','important')")
 result=page.evaluate(enlarge,{'factor':2,'includeRoot':False})
 assert result['complete'] and result['rootFontSize']['actual']=='16px',result
 return result
def geometry(page):
 return page.evaluate("""()=>{
 const box=e=>e?(()=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}})():null;
 const link=document.querySelector('.today-log-empty'),select=document.querySelector('select[aria-label="第 1 組 RPE"]'),cell=select?.closest('td');
 let text=null;if(link){const node=[...link.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(node){const range=document.createRange();range.selectNodeContents(node);const r=range.getBoundingClientRect();text={content:node.textContent,width:r.width,height:r.height}}}
 return {url:location.href,rootFont:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom,viewport:[innerWidth,innerHeight],documentWidth:document.documentElement.scrollWidth,
 journal:{box:box(link),section:box(document.querySelector('.today-timeline')),text},
 rpe:{box:box(select),cell:box(cell),value:select?.value,font:select?getComputedStyle(select).fontSize:null,appearance:select?getComputedStyle(select).appearance:null,cellOverflow:cell?getComputedStyle(cell).overflow:null},
 controlOverflow:[...document.querySelectorAll('input,select,button,summary,a')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&!e.closest('details:not([open])')).map(e=>({name:e.getAttribute('aria-label')||e.textContent.trim(),box:box(e)})).filter(x=>x.box.y<innerHeight&&x.box.bottom>0&&(x.box.x< -1||x.box.right>innerWidth+1))}
 }""")
records=[];native=[];browser=None
try:
 runtimes={name:h.start_runtime(name,port,dist) for name,port,dist in [('baseline',23693,BASE),('candidate',23694,BUILD)]}
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=h.CHROME,headless=True,args=['--no-sandbox'])
  for name,port in [('baseline',23693),('candidate',23694)]:
   ctx=browser.new_context(viewport={'width':1440,'height':960},device_scale_factor=1,timezone_id='Asia/Taipei')
   p=ctx.new_page();h.fresh(p,port,'/overview');h.login(p,runtimes[name]);body=h.import_native(p,port,fixture);assert '12' in body and '還原' in body
   for width,height in [(1440,960),(390,844),(320,568),(390,480)]:
    for routeName,route in [('home','/overview'),('record',h.TRAIN)]:
     for doubled in [False,True]:
      p.set_viewport_size({'width':width,'height':height});h.fresh(p,port,route)
      p.evaluate("document.documentElement.style.setProperty('font-size','16px','important');document.documentElement.style.setProperty('zoom','1','important')")
      if routeName=='record':h.expand_sets(p)
      else:p.locator('.today-log-empty').wait_for()
      metrics=scale(p) if doubled else None
      observation=geometry(p);key=f'{name}-{routeName}-{width}x{height}-'+('2x' if doubled else 'normal')
      save(key,{'observation':observation,'scale':metrics});p.screenshot(path=str(E/(key+'.png')))
      records.append({'name':name,'state':routeName,'viewport':[width,height],'factor':2 if doubled else 1,'evidence':key+'.json',**observation})
      if name=='candidate':
       assert observation['documentWidth']<=width
       if routeName=='home':
        j=observation['journal'];assert j['box']['height']<100,j
        assert j['text']['width']>j['text']['height'],j
        assert j['text']['content'].strip()=='記錄身體與生活',j
       elif width==1440:
        select=observation['rpe']['box'];cell=observation['rpe']['cell']
        assert select['x']>=cell['x'] and select['right']<=cell['right']+1,observation['rpe']
        assert observation['rpe']['appearance']=='auto'
   if name=='candidate':
    p.set_viewport_size({'width':1440,'height':960});h.fresh(p,port,h.TRAIN);h.expand_sets(p)
    value=p.get_by_label('第 1 組 RPE',exact=True).first.input_value()
    scale(p);p.get_by_label('第 1 組 RPE',exact=True).first.select_option('10');scale(p)
    p.get_by_role('button',name='儲存修改',exact=True).click();p.wait_for_timeout(500);h.fresh(p,port,h.TRAIN);h.expand_sets(p)
    assert p.get_by_label('第 1 組 RPE',exact=True).first.input_value()=='10'
    p.get_by_label('第 1 組 RPE',exact=True).first.select_option(value);p.get_by_role('button',name='儲存修改',exact=True).click();p.wait_for_timeout(500);h.fresh(p,port,h.TRAIN);h.expand_sets(p)
    assert p.get_by_label('第 1 組 RPE',exact=True).first.input_value()==value
    native.append({'action':'native RPE selection at true 2x, Save, reload, restore original, Save, reload','before':value,'saved':'10','restored':value,'pass':True})
    p.set_viewport_size({'width':390,'height':844});h.fresh(p,port,'/overview');scale(p);p.locator('.today-log-empty').click()
    p.wait_for_url('**/#/body/journal?date=*');assert p.locator('main').is_visible()
    p.screenshot(path=str(E/'candidate-native-journal-entry.png'));native.append({'action':'native empty-journal entry at 390 true2x','url':p.url,'visibleMain':True})
   ctx.close()
  browser.close();browser=None
 save('verification',{'at':datetime.now(timezone.utc).isoformat(),'pass':True,'baseline':str(BASE),'candidate':str(BUILD),'matchedStates':len(records),'records':records,'native':native})
 print('ATLAS93_MATCHED_AND_NATIVE_PASS',len(records),flush=True)
except BaseException as error:
 save('failure',{'error':repr(error),'traceback':traceback.format_exc(),'completedStates':len(records),'records':records,'native':native})
 raise
finally:
 if browser:
  try:browser.close()
  except Exception:pass
 services=json.loads((W/'owned-services.json').read_text())
 cleanup=[]
 for service in services:
  pid=service['pid'];proc=Path('/proc')/str(pid)
  if proc.exists():
   environment=(proc/'environ').read_bytes()
   assert str(W).encode() in environment,('Unexpected runtime owner',pid)
   os.kill(pid,signal.SIGTERM)
   for _ in range(50):
    if not proc.exists():break
    time.sleep(.1)
  cleanup.append({'pid':pid,'port':service['port'],'exited':not proc.exists()})
 save('runtime-cleanup',cleanup)
