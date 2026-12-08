"""Observe recorded-set disclosure with the same complete native Atlas file."""
from pathlib import Path
import argparse,importlib.util,json,sys,traceback
ROOT=Path('/home/nvidia/ping/productive-ui')
sys.path.insert(0,str(ROOT/'docs/reviews/v08/atlas-draft-225'))
import replay_support as H
H.ART=ROOT/'.artifacts/actual-refinement-239/atlas-gallery'
H.EVIDENCE=ROOT/'evidence/v08/actual-refinement-239/atlas-gallery'
for p in [H.ART,H.EVIDENCE]:p.mkdir(parents=True,exist_ok=True)
for variant,folder in [('before','release-integration-231'),('candidate','actual-refinement-239')]:
 for suffix in ['source','dist']:
  link=H.ART/(variant+'-'+suffix)
  if not link.exists():link.symlink_to(ROOT/'.artifacts'/folder/('atlas-'+suffix),target_is_directory=True)
spec=importlib.util.spec_from_file_location('atlas239_ui',ROOT/'docs/reviews/v08/release-checks/integration-231/atlas-replay-ui-qualified.py')
U=importlib.util.module_from_spec(spec);spec.loader.exec_module(U)
parser=argparse.ArgumentParser();parser.add_argument('variant',choices=['before','candidate'])
parser.add_argument('--attempt',required=True);parser.add_argument('--port',type=int,required=True)
args=parser.parse_args()
run=H.Run(args.variant,args.attempt,args.port)
def observe(page,name):
 page.evaluate('() => document.fonts.ready')
 page.evaluate('() => new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
 value=page.evaluate("""() => ({
  width:innerWidth,scrollWidth:document.documentElement.scrollWidth,
  controls:[...document.querySelectorAll('.set-completed-toggle')].map(e=>({text:e.textContent,label:e.getAttribute('aria-label'),expanded:e.getAttribute('aria-expanded')})),
  plans:[...document.querySelectorAll('.set-plan-reference')].map(e=>e.textContent),
  values:[...document.querySelectorAll('.routine-set-table input')].map(e=>({name:e.name,value:e.value}))
 })""")
 run.dump(name,value);run.shot(name,page);return value
try:
 origin=run.start_server('main',args.port)
 context,page,profile=run.browser('main')
 run.sign_in(page,origin,'main','atlas239-'+args.variant+'-'+args.attempt)
 bundle=U.restore_and_leave(run,page,H.FIXTURE,'complete-fixture')
 _,initial=U.export_native(run,page,'initial')
 page.locator('.sidebar').get_by_role('link',name='Today',exact=True).click()
 page.locator('.today-workout-actions .btn.primary').wait_for()
 for label,viewport in [('today-desktop',{'width':1440,'height':900}),('today-phone',{'width':390,'height':844})]:
  page.set_viewport_size(viewport)
  observe(page,label)
 page.set_viewport_size({'width':1440,'height':1000})
 page.locator('.today-workout-actions .btn.primary').click()
 page.locator('.workout-editor').wait_for()
 page.locator('.set-completed-toggle').first.wait_for()
 desktop=observe(page,'desktop-1440')
 run.check('recorded-disclosure-present',bool(desktop['controls']))
 run.check('planned-prescription-remains-visible',bool(desktop['plans']),plans=desktop['plans'])
 run.check('recorded-count-has-no-completion-denominator',all('/' not in c['text'] and '/' not in c['label'] for c in desktop['controls']),controls=desktop['controls'])
 toggle=page.locator('.set-completed-toggle').first
 initial_expanded=toggle.get_attribute('aria-expanded')
 toggle.click();run.check('disclosure-collapses',toggle.get_attribute('aria-expanded')!=initial_expanded)
 toggle.click();run.check('disclosure-restores',toggle.get_attribute('aria-expanded')==initial_expanded)
 for width in [390,320]:
  page.set_viewport_size({'width':width,'height':800})
  current=observe(page,'editor-'+str(width))
  run.check('no-overflow-'+str(width),current['scrollWidth']<=width+1)
  run.check('set-values-unchanged-'+str(width),current['values']==desktop['values'])
 page.set_viewport_size({'width':1440,'height':1000})
 _,after=U.export_native(run,page,'after-disclosure')
 U.compare_native(run,initial,after,'disclosure-full-native')
 run.check('no-page-errors',not run.report['pageErrors'])
 run.report['complete']=True
except Exception:
 run.report['failure']=traceback.format_exc();raise
finally:
 run.close()
print(json.dumps({'complete':run.report['complete'],'checks':run.report['checks']},ensure_ascii=False))
if args.variant=='candidate' and not all(c['passed'] for c in run.report['checks']):sys.exit(1)
