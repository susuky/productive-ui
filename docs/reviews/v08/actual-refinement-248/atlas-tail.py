from pathlib import Path
import argparse,json,sys,os,traceback,importlib.util,time
ROOT=Path('/home/nvidia/ping/productive-ui')
DOC=ROOT/'docs/reviews/v08/actual-refinement-248';ART=ROOT/'.artifacts/actual-refinement-248';EV=ROOT/'evidence/v08/actual-refinement-248'
sys.path.insert(0,str(ROOT/'docs/reviews/v08/atlas-refinement-241'))
import replay_support as H
spec=importlib.util.spec_from_file_location('ui248',ROOT/'docs/reviews/v08/release-checks/integration-231/atlas-replay-ui-qualified.py')
U=importlib.util.module_from_spec(spec);spec.loader.exec_module(U)
parser=argparse.ArgumentParser();parser.add_argument('variant',choices=['before','candidate']);parser.add_argument('--attempt',default='1');parser.add_argument('--visual-only',action='store_true');parser.add_argument('--resume',default='');args=parser.parse_args()
PORT=25056 if args.variant=='before' else 25058
class Run(H.Run):
 def __init__(self):
  self.version=args.variant;self.label='atlas-'+args.variant+'-'+args.attempt;self.art=ART/('atlas-'+args.variant+'-'+args.resume if args.resume else self.label);self.ev=EV/self.label
  assert not self.ev.exists() and (self.art.exists() if args.resume else not self.art.exists())
  self.art.mkdir(exist_ok=True);self.ev.mkdir()
  for n in ['screens','native','originals','audit']:(self.ev/n).mkdir()
  self.port=PORT;self.dist=ROOT/('.artifacts/atlas-refinement-241/candidate-dist' if args.variant=='before' else '.artifacts/actual-refinement-248/atlas-dist')
  self.report={'variant':args.variant,'fixture':str(H.FIXTURE),'dist':str(self.dist),'complete':False,'checks':[],'stages':[],'pageErrors':[]}
  self.servers={};self.contexts={};self.pw=H.sync_playwright().start();self.event('start',port=PORT)
 def shot(self,name,page):
  settle(page);page.screenshot(path=str(self.ev/'screens'/(name+'.png')),full_page=False)
  m=page.evaluate("""() => {
   const rect=e=>e.getBoundingClientRect().toJSON(),show=e=>e.getClientRects().length>0;
   return {url:location.href,width:innerWidth,height:innerHeight,scrollY,scrollWidth:document.documentElement.scrollWidth,
   text:document.body.innerText,inputs:[...document.querySelectorAll('.routine-set-table input,.routine-set-table select')].filter(show).map(e=>({name:e.name,label:e.getAttribute('aria-label'),value:e.value,rect:rect(e)})),
   actions:[...document.querySelectorAll('.workout-editor button,.workout-editor summary')].filter(show).map(e=>({label:e.getAttribute('aria-label')||e.textContent,rect:rect(e)})),
   history:document.querySelector('.set-history')?.innerText,prescription:document.querySelector('.training-prescription')?.innerText,
   stats:[...document.querySelectorAll('.exercise-analysis-stat,.stat')].map(e=>e.innerText),
   analysisInputs:[...document.querySelectorAll('.strength-period-controls input,.strength-period-controls select')].map(e=>({aria:e.getAttribute('aria-label'),value:e.value}))};
  }""")
  self.dump('screens/'+name,m);return m
def settle(page):
 page.evaluate('() => document.fonts.ready');page.wait_for_timeout(400)
def top(page):
 page.evaluate('scrollTo({top:0,left:0,behavior:"instant"})');page.wait_for_timeout(100)
def today(page):
 page.get_by_role('link',name='Today',exact=True).click();settle(page)
def workout(page):
 today(page);page.get_by_role('button',name='Continue workout',exact=True).click();page.locator('.workout-editor').wait_for();settle(page)
def check_values(run,page,label):
 vals=[page.get_by_role('textbox',name='Set '+str(i)+' Total weight kg',exact=True).input_value() for i in [1,2,3]]
 run.check(label,vals==['100','80','80'],values=vals)
def authored_check(run,source,actual,label,notes_suffix=''):
 owner=actual['manifest']['ownerId'];frames=H.owner_mapped(source['records'],owner);expected={r['value']['kind']+':'+r['value']['id']:r['value'] for r in frames if r['type']=='record'};current=H.records(actual)
 changes=H.all_differences(expected,{k:current.get(k) for k in expected});added={k:v for k,v in current.items() if k not in expected}
 allowed=['$.sessions:'+H.MEDIA[0]['session']+'.data.note','$.sessions:'+H.MEDIA[0]['session']+'.revision','$.sessions:'+H.MEDIA[0]['session']+'.updatedAt'] if notes_suffix else []
 unexpected=[x for x in changes if x['path'] not in allowed]
 notes_ok=current['sessions:'+H.MEDIA[0]['session']]['data']['note']==expected['sessions:'+H.MEDIA[0]['session']]['data']['note']+notes_suffix
 checks={'original91ValuesRetained':not unexpected,'authoredSessionNoteExact':notes_ok,'exactlyTwoAddedCompletedSets':len(added)==2 and all(v['kind']=='sets' and v['data']['weight']==80 and v['data']['reps']==5 and v['data']['effort']==7 and v['data']['sessionId']==H.MEDIA[0]['session'] and v['data']['status']=='completed' for v in added.values()),
 'originalHeaderAndPlanDraftsExact':not H.all_differences(frames[0],actual['records'][0]),'originalBytesEqual':all(actual['entries'][v['id']]['bytes']==source['entries'][v['id']]['bytes'] for v in H.MEDIA)}
 run.dump('native/'+label+'-changes',{'checks':checks,'originalChanges':changes,'unexpectedChanges':unexpected,'added':added})
 run.check(label,all(checks.values()),checks=checks)
TEXT=(ROOT/'skills/productive-ui/scripts/text-enlargement.mjs').read_text().replace('export ','')
def text_case(run,page,mode):
 page.set_viewport_size({'width':390,'height':667});page.reload();page.locator('.workout-editor').wait_for();settle(page);top(page)
 page.evaluate('() => {'+TEXT+'; window.__t248={enlargeText,observeEnlargedText,restoreText};}')
 fonts=page.evaluate('opts=>window.__t248.enlargeText(opts)',{'factor':2,'includeRoot':mode=='root'})
 m=run.shot('editor-390x667-2x-'+mode,page);run.dump('audit/text-'+mode,fonts)
 run.check('text-'+mode+'-enlarged',fonts['complete'],root=fonts['rootFontSize'])
 run.check('text-'+mode+'-no-horizontal-overflow',m['scrollWidth']<=390,scrollWidth=m['scrollWidth'])
 for key in ['Set 2 Total weight kg','Set 2 Reps','Set 2 RPE']:
  c=page.get_by_label(key,exact=True);c.scroll_into_view_if_needed()
  b=c.bounding_box();run.check('text-'+mode+'-'+key+'-reachable',bool(b and b['width']>=44 and b['height']>=44),bounds=b)
 finish=page.get_by_role('button',name='Finish workout',exact=True);finish.scroll_into_view_if_needed();run.shot('editor-2x-'+mode+'-finish',page)
 run.dump('audit/text-'+mode+'-post',page.evaluate('()=>window.__t248.observeEnlargedText("after-scroll")'))
 page.evaluate('()=>window.__t248.restoreText()')
run=Run();page=None
try:
 source=H.unpack_native(H.FIXTURE);old=H.records(source)['sessions:'+H.MEDIA[0]['session']]['data']['note'];suffix='\n睡眠正常，最後一組動作穩定。'
 profile=run.art/'profile-main';origin='http://127.0.0.1:'+str(PORT);context,page,profile=run.browser('offline',profile,offline=True)
 page.goto(origin+'/',wait_until='domcontentloaded');page.locator('.sidebar').wait_for(state='attached')
 offline_path,offline_bundle=U.export_native(run,page,'offline-next-edit');authored_check(run,source,offline_bundle,'offline-native-authored',suffix)
 page.set_viewport_size({'width':1440,'height':960});U.all_originals(run,page,origin,offline_bundle,'offline')
 run.close_browser('offline');origin=run.start_server('main',PORT);context,page,profile=run.browser('reconnected',profile)
 page.goto(origin+'/',wait_until='domcontentloaded');page.locator('.sidebar').wait_for(state='attached');workout(page);check_values(run,page,'reconnected-values')
 page.get_by_role('button',name='Workout notes',exact=True).click();dialog=page.get_by_role('dialog',name='Workout notes',exact=True);notes=dialog.get_by_role('textbox',name='Workout notes',exact=True)
 run.check('reconnected-next-edit-retained',notes.input_value()==old+suffix);dialog.get_by_role('button',name='Close',exact=True).click()
 page.set_viewport_size({'width':390,'height':667});top(page);run.shot('finish-before-action',page);page.get_by_role('button',name='Finish workout',exact=True).click();settle(page);run.shot('finish-completed',page)
 page.set_viewport_size({'width':1440,'height':960});final_path,final=U.export_native(run,page,'final');session=H.records(final)['sessions:'+H.MEDIA[0]['session']]
 run.check('finish-recorded-complete',session['data']['status']=='completed',status=session['data']['status'])
 run.close_browser('reconnected');run.stop_server('main')
 fresh=run.start_server('restored',PORT+1);context,page,_=run.browser('restored');run.sign_in(page,fresh,'restored','Avery');U.restore_and_leave(run,page,final_path,'restored-final');_,restored=U.export_native(run,page,'restored')
 U.compare_native(run,final,restored,'complete-export-restore')
 U.open_draft(page);U.inspect_form(run,page,H.draft(source),'restored-adjacent-plan');U.close_form(page)
 page.goto(fresh+'/#/train?session='+H.MEDIA[0]['session'],wait_until='domcontentloaded');page.locator('.workout-editor').wait_for();page.get_by_role('button',name='Workout notes',exact=True).click();dialog=page.get_by_role('dialog',name='Workout notes',exact=True);notes=dialog.get_by_role('textbox',name='Workout notes',exact=True)
 notes.click();notes.press('Control+End');page.keyboard.insert_text('\nNext restored edit: rack 3.');dialog.get_by_role('button',name='Save',exact=True).click();page.wait_for_timeout(700);page.reload();page.get_by_role('button',name='Workout notes',exact=True).click()
 run.check('restored-next-edit-reload',page.get_by_role('dialog',name='Workout notes',exact=True).get_by_role('textbox',name='Workout notes',exact=True).input_value()==old+suffix+'\nNext restored edit: rack 3.')
 run.report['complete']=True
except Exception as e:
 run.report['error']={'message':str(e),'traceback':traceback.format_exc()};run.check('run-completed',False,error=str(e))
 if page is not None:
  try:run.shot('first-failure',page)
  except Exception:pass
 print(traceback.format_exc(),flush=True)
finally:
 run.close();print('ATLAS248_DONE',run.label,flush=True)
