from pathlib import Path
from datetime import datetime,timezone
import os,json,time,subprocess,re,shutil,traceback
ROOT=Path('/home/nvidia/ping/productive-ui')
ART=ROOT/'.artifacts/release-integration-213/atlas-verification-final'
EV=ROOT/'evidence/v08/release-checks/integration-213/atlas-native-final'
DOC=ROOT/'docs/reviews/v08/release-checks/integration-213'
DIST=ROOT/'.artifacts/release-integration-213/atlas-dist-final'
SOURCE=ROOT/'.artifacts/release-integration-213/atlas-source-qualified'
for d in [ART,EV,DOC]:d.mkdir(parents=True,exist_ok=True)
def event(kind,**data):
 value={'time':datetime.now(timezone.utc).isoformat(),'kind':kind,**data}
 with(EV/'events.jsonl').open('a') as f:f.write(json.dumps(value,ensure_ascii=False,default=str)+'\n')
 return value
def run(argv,cwd=ROOT,timeout=60):
 result=subprocess.run(argv,cwd=cwd,text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,timeout=timeout)
 print(result.stdout,flush=True);return result
exec((ROOT/'docs/reviews/v08/atlas-evolution-208/browser-support.py').read_text())
exec((ROOT/'.artifacts/atlas-cold-205/native_compare.py').read_text())
fixture=ROOT/'evidence/v08/atlas-cold-205/native/clean-authored-full.atlas'
seed=unpack_native(fixture)
for name in ['squat-setup-205.png','native-hotel-carry-route-avery.png','native-bench-setup-avery.png']:
 shutil.copy2(ROOT/'evidence/v08/atlas-evolution-208/originals'/name,EV/'originals'/name)
delivery_entry=re.search(r'assets/(index-[^" ]+\.js)',(DIST/'index.html').read_text()).group(1)
def sign_in(page,name,port,runtime):
 page.goto('http://127.0.0.1:'+str(port)+'/')
 page.get_by_role('combobox').select_option('en')
 secret=json.loads((ART/runtime/'access-private.json').read_text())['accessCode']
 page.locator('input[name=name]').fill(name)
 page.locator('input[name=secret]').fill(secret)
 page.get_by_role('button',name='Sign in',exact=True).click()
 page.get_by_role('navigation').first.wait_for()
def import_original(page,port):
 page.goto('http://127.0.0.1:'+str(port)+'/#/settings')
 page.get_by_role('button',name='Import and backup',exact=True).click()
 page.get_by_text('Restore from complete backup',exact=True).click()
 page.locator('input[type=file]').last.set_input_files(str(fixture))
 page.get_by_role('button',name='Confirm or resume restore',exact=True).click()
 page.get_by_text('Restored 91 records and 3 attachments.',exact=True).wait_for(timeout=30000)
def matched_home(page,port,label):
 page.goto('http://127.0.0.1:'+str(port)+'/#/')
 page.locator('.today-overview:not(.is-first-day)').wait_for()
 page.get_by_role('button',name='Continue workout',exact=True).wait_for()
 for variant,width,height in [('desktop',1440,900),('390',390,844),('320',320,700)]:
  page.set_viewport_size({'width':width,'height':height})
  page.evaluate('window.scrollTo(0,0)')
  page.wait_for_timeout(150)
  shot(label+'-home-'+variant,page)
 page.set_viewport_size({'width':1440,'height':900})
 page.reload()
 page.get_by_role('button',name='Continue workout',exact=True).wait_for()
 metrics=page.evaluate('''() => {
 const values=[...document.body.querySelectorAll('*')].filter(e=>e instanceof HTMLElement).map(e=>({e,font:parseFloat(getComputedStyle(e).fontSize),line:parseFloat(getComputedStyle(e).lineHeight)}));
 for(const x of values){x.e.style.fontSize=(x.font*2)+'px';if(Number.isFinite(x.line))x.e.style.lineHeight=(x.line*2)+'px'}
 return {root:getComputedStyle(document.documentElement).fontSize,count:values.length,mismatches:values.filter(x=>Math.abs(parseFloat(getComputedStyle(x.e).fontSize)-x.font*2)>.05).length};
 }''')
 assert metrics['root']=='16px' and metrics['mismatches']==0,metrics
 page.evaluate('window.scrollTo(0,0)')
 shot(label+'-home-text2-desktop',page)
 event('matched-text2',label=label,metrics=metrics)
 page.reload()
 page.get_by_role('button',name='Continue workout',exact=True).wait_for()
 event('matched-home-complete',label=label,entry=page.locator('script[src]').evaluate_all('es=>es.map(e=>e.src)'))
start_server('runtime-delivery',24560,DIST)
ctxf,pagef=browser('delivery')
sign_in(pagef,'Atlas213Verification',24560,'runtime-delivery')
import_original(pagef,24560)
print('ATLAS213_NATIVE_IMPORTED',delivery_entry,flush=True)
