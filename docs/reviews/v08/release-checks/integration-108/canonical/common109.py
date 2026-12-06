from pathlib import Path
import json,traceback,re
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[6];OUT=ROOT/'evidence/v08/release-checks/integration-108/canonical109';ART=ROOT/'.artifacts/release-integration-108/canonical109';OLD=ROOT/'evidence/v08/ordinary-evolution-109'
OUT.mkdir(parents=True,exist_ok=True);ART.mkdir(parents=True,exist_ok=True)
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
BASE='http://127.0.0.1:19544'
URLS={'stillwork':BASE+'/demo/','bookshop':BASE+'/studies/plain-brief-bookshop/refinement-7/','photography':BASE+'/studies/plain-brief-photography/'}
FILES={'stillwork':'stillwork-B-final-workspace.json','bookshop':'bookshop-B-final-workspace.json','photography':'photography-B-draft.json'}
KEYS={'stillwork':'productive-ui-demo-v1','bookshop':'yebian-bookshop.v1','photography':'manri.inquiry.v1'}
def write(n,d):
 (OUT/(n+'.json')).write_text(json.dumps(d,ensure_ascii=False,indent=2));print('SAVED '+n,flush=True)
def snap(p,n):
 p.screenshot(path=str(OUT/(n+'.jpg')),type='jpeg',quality=84)
def download(p,button,name):
 with p.expect_download() as ev:button.click()
 d=ev.value;d.save_as(str(OUT/name));write(name+'-delivery',{'suggested_filename':d.suggested_filename,'failure':d.failure(),'bytes':(OUT/name).stat().st_size})
 return OUT/name
def goto(p,n):
 p.goto(URLS[n]+('#inquiry' if n=='photography' else ''),wait_until='networkidle')
def import_native(p,n,path):
 if n=='stillwork':
  p.get_by_label('Workspace backup',exact=True).click()
  with p.expect_file_chooser() as ev:p.get_by_role('button',name='Import backup',exact=True).click()
  ev.value.set_files(str(path));p.get_by_role('button',name='Import workspace',exact=True).click()
 elif n=='bookshop':
  p.get_by_role('button',name='書目與資料',exact=True).click();p.locator('#backupFile').set_input_files(str(path));p.get_by_role('button',name='匯入並取代',exact=True).click();p.get_by_role('button',name='關閉',exact=True).click()
 else:
  p.get_by_label('移轉草稿',exact=True).click()
  with p.expect_file_chooser() as ev:p.get_by_role('button',name='匯入草稿 ↑',exact=True).click()
  ev.value.set_files(str(path));p.get_by_role('button',name='復原匯入',exact=True).wait_for();p.get_by_label('移轉草稿',exact=True).click()
def export_native(p,n,name):
 if n=='stillwork':
  if not p.get_by_role('button',name='Export workspace',exact=True).is_visible():p.get_by_label('Workspace backup',exact=True).click()
  path=download(p,p.get_by_role('button',name='Export workspace',exact=True),name)
 elif n=='bookshop':
  if not p.get_by_role('button',name='匯出全部資料',exact=True).is_visible():p.get_by_role('button',name='書目與資料',exact=True).click()
  path=download(p,p.get_by_role('button',name='匯出全部資料',exact=True),name)
 else:
  if not p.get_by_role('button',name='下載草稿 ↓',exact=True).is_visible():p.get_by_label('移轉草稿',exact=True).click()
  path=download(p,p.get_by_role('button',name='下載草稿 ↓',exact=True),name)
 return json.loads(path.read_text())
def semantic(n,obj):
 if n=='stillwork':return obj['workspace']
 if n=='bookshop':return obj['data']
 return {k:v for k,v in obj.items() if k not in ['updatedAt','savedAt']}
def navigate_sw(p,label):
 nav=p.get_by_role('button',name=label,exact=True).filter(visible=True)
 if not nav.count():p.locator('.scene-picker>summary').click()
 p.get_by_role('button',name=label,exact=True).filter(visible=True).click()
def middle_edit(p,loc,marker,insert,label):
 before=loc.input_value();pos=before.index(marker)+len(marker);loc.click();loc.evaluate('(e,p)=>e.setSelectionRange(p,p)',pos);p.keyboard.insert_text(insert)
 after=loc.input_value();p.keyboard.press('Control+z');undo=loc.input_value();p.keyboard.press('Control+Shift+z');redo=loc.input_value()
 write(label,{'before':before,'after':after,'undo':undo,'redo':redo,'expected_after':before[:pos]+insert+before[pos:],'undo_exact':undo==before,'redo_exact':redo==after,'insert_exact':after==before[:pos]+insert+before[pos:]})
 assert undo==before and redo==after and after==before[:pos]+insert+before[pos:]
 return after
