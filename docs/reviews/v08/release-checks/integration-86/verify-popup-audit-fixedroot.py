from pathlib import Path
import json
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/release-checks/integration-86/popup-audit-svg';E.mkdir(parents=True,exist_ok=True)
old=(R/'.artifacts/release-integration-86/audit-interface-before-popup.mjs').read_text()
new=(R/'skills/productive-ui/scripts/audit-interface.mjs').read_text()
def function(s):return '('+s[s.index('export function auditInterface'):].replace('export ','',1).strip()+')'
es=(R/'skills/productive-ui/scripts/text-enlargement.mjs').read_text()
enlarge='('+es[es.index('export async function enlargeText'):es.index('export async function observeEnlargedText')].replace('export ','',1).strip()+')'
original=R/'evidence/v08/ordinary-cold-88/stillwork-workspace-native.json'
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
 try:
  ctx=browser.new_context(viewport={'width':320,'height':568})
  p=ctx.new_page();p.goto('http://127.0.0.1:19544/studies/stillwork/refinement-41/demo/')
  p.evaluate("document.documentElement.style.setProperty('font-size','16px','important');document.documentElement.style.setProperty('zoom','1','important')")
  p.get_by_label('Workspace options',exact=True).click()
  with p.expect_file_chooser() as ev:p.get_by_role('button',name='Import backup',exact=True).click()
  ev.value.set_files(str(original));p.get_by_role('button',name='Import workspace',exact=True).click()
  if not p.get_by_role('button',name='Documents',exact=True).filter(visible=True).count():p.locator('.scene-picker>summary').click()
  p.get_by_role('button',name='Documents',exact=True).filter(visible=True).click()
  workspace=json.loads(original.read_text())['workspace']
  title=next(n['title'] for n in workspace['notes'] if n['id']==workspace['selectedNote'])
  p.get_by_role('button').filter(has_text=title).first.click()
  p.get_by_label('Document actions',exact=True).click()
  normal=p.evaluate(function(new),{})
  p.screenshot(path=str(E/'normal-menu.png'))
  metrics=p.evaluate(enlarge,{'factor':2,'includeRoot':False})
  assert metrics['complete']
  before=p.evaluate(function(old),{});after=p.evaluate(function(new),{})
  p.screenshot(path=str(E/'doubled-menu.png'))
  rootWidth=p.evaluate('document.documentElement.scrollWidth')
  findings=[x for x in after['findings'] if x['rule']=='popup-control-outside-viewport']
  (E/'raw-observation.json').write_text(json.dumps({'rootWidth':rootWidth,'metrics':metrics,'audit':after},ensure_ascii=False,indent=2)+'\n')
  assert rootWidth==320
  assert not any(x['rule']=='page-overflow' for x in before['findings'])
  assert findings and any('heading' in x['name'].lower() for x in findings),findings
  assert not any(x['rule']=='popup-control-outside-viewport' for x in normal['findings'])
  result={'pass':True,'frozenProduct':'Stillwork41','viewport':[320,568],'rootScrollWidth':rootWidth,'oldAudit':before,'newAudit':after,'normalOpenMenu':normal,'true2x':metrics,'detectedClippedControls':findings}
  (E/'verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
  print(json.dumps({'pass':True,'rootScrollWidth':rootWidth,'clippedControls':findings},ensure_ascii=False))
  ctx.close()
 finally:browser.close()
