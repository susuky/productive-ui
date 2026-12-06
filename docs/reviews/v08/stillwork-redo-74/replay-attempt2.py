from pathlib import Path
import json,traceback
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui'); E=R/'evidence/v08/stillwork-redo-74'; W=R/'.artifacts/stillwork-redo-74'
FIX=R/'evidence/v08/stillwork-evolution-65/after-native-final.json'
ORIGINAL=json.loads(FIX.read_text()); CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
report={'checks':[],'observations':{},'pageErrors':[]}
def save(n,v):(E/(n+'.json')).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def check(n,v):
 report['checks'].append({'name':n,'passed':bool(v)}); print(('PASS ' if v else 'FAIL ')+n,flush=True)
 assert v,n
def options(p):
 for sel in ['#back-notes','#back-inbox']:
  if p.locator(sel).is_visible():p.locator(sel).click()
 if p.locator('.demo-options').get_attribute('open') is None:p.get_by_label('Workspace options',exact=True).click()
def export(p,name):
 options(p)
 with p.expect_download() as d:p.locator('#export-workspace').click()
 d.value.save_as(str(E/(name+'.json')))
 return json.loads((E/(name+'.json')).read_text())
def import_native(p,path):
 options(p)
 with p.expect_file_chooser() as fc:p.get_by_role('button',name='Import backup',exact=True).click()
 fc.value.set_files(str(path));p.locator('#confirm-notes-import').click()
def open_note(p,nid):
 if p.locator('.demo-options').get_attribute('open') is not None:p.get_by_label('Workspace options',exact=True).click()
 if p.locator('[data-nav=editor]').is_visible():p.locator('[data-nav=editor]').click()
 else:p.locator('.scene-picker > summary').click();p.locator('button[data-scene=editor]').click()
 p.locator('[data-note="'+str(nid)+'"]').click();p.locator('#note-body').wait_for(state='visible')
def launch(pw,path,offline=False,size=None):
 c=pw.chromium.launch_persistent_context(str(path),executable_path=CHROME,headless=True,args=['--no-sandbox'],viewport=size or {'width':1440,'height':960},accept_downloads=True,offline=offline)
 p=c.new_page();p.on('pageerror',lambda e:report['pageErrors'].append(str(e)))
 return c,p
def shot(p,name):p.screenshot(path=str(E/(name+'.png')))
def eqnative(a,b):return {k:v for k,v in a.items() if k!='exportedAt'}=={k:v for k,v in b.items() if k!='exportedAt'}
def main():
 with sync_playwright() as pw:
  for version in [38,39]:
   label='before' if version==38 else 'after'; url=f'http://127.0.0.1:19544/studies/stillwork/refinement-{version}/demo/'
   c,p=launch(pw,W/('run2-profile-'+label));p.goto(url,wait_until='networkidle');import_native(p,FIX)
   imported=export(p,label+'-native-imported');check(label+' all imported native fields exact',eqnative(ORIGINAL,imported))
   nid=ORIGINAL['workspace']['noteOrder'][0];open_note(p,nid)
   field=p.locator('#note-body');original=field.input_value();a=len(original)//3;z=min(a+72,len(original))
   inserted='更新：保留完整雙語交接資料，彩排改到一樓閱讀角。\nRedo keeps every surrounding paragraph — Élodie、日本語、繁體中文。'
   edited=original[:a]+inserted+original[z:]
   field.focus();field.evaluate('(e,s)=>e.setSelectionRange(s[0],s[1])',[a,z]);p.keyboard.insert_text(inserted)
   check(label+' real middle edit retains all surrounding text',field.input_value()==edited);shot(p,label+'-middle-edited')
   field.press('Control+z');undone=field.input_value();check(label+' Undo restores complete original',undone==original);shot(p,label+'-undo')
   field.press('Control+Shift+z');shift=field.input_value();shot(p,label+'-redo-shift')
   if shift==edited:field.press('Control+z')
   field.press('Control+y');y=field.input_value();shot(p,label+'-redo-y')
   observation={'original':original,'edited':edited,'afterUndo':undone,'afterShiftRedo':shift,'afterYRedo':y,'shiftRedoWorks':shift==edited,'yRedoWorks':y==edited}
   report['observations'][label]=observation;save(label+'-complete-edit-values',observation)
   if version==38:
    check('baseline reproduces both missing Redo shortcuts',shift==original and y==original);c.close();continue
   check('fixed Ctrl+Shift+Z restores complete middle edit',shift==edited);check('fixed Ctrl+Y restores complete middle edit',y==edited)
   title=p.locator('#note-title');title_before=title.input_value();title.focus();title.press('End');p.keyboard.insert_text(' · revised')
   title_after=title.input_value();title.press('Control+z');check('Title Undo keeps body intact',title.input_value()==title_before and field.input_value()==edited)
   title.press('Control+Shift+z');check('Title Redo keeps body intact',title.input_value()==title_after and field.input_value()==edited)
   field.focus();field.press('Control+End');p.keyboard.insert_text('\nAbandoned branch.')
   field.press('Control+z');check('Undo restores pre-branch complete text',field.input_value()==edited)
   p.keyboard.insert_text('\nAccepted branch — 完整續寫。');branched=field.input_value();field.press('Control+y')
   check('New edit clears abandoned Redo branch',field.input_value()==branched)
   field.press('Control+z');check('New branch can be undone',field.input_value()==edited)
   field.press('Control+Shift+z');check('New branch can be redone',field.input_value()==branched)
   p.locator('#save-note').click();final=export(p,'after-native-final')
   fw=final['workspace'];ow=ORIGINAL['workspace']
   saved=next(n for n in fw['notes'] if n['id']==nid)
   check('Saved target retains full title and body',saved['title']==title_after and saved['body']==branched)
   check('All conversations/replies/drafts unchanged',fw['tickets']==ow['tickets'])
   check('All other saved notes unchanged',[n for n in fw['notes'] if n['id']!=nid]==[n for n in ow['notes'] if n['id']!=nid])
   check('All other unsaved notes unchanged',[n for n in fw['noteDrafts'] if n['id']!=nid]==[n for n in ow['noteDrafts'] if n['id']!=nid])
   check('Document identities, order and relationships retained',fw['noteOrder']==ow['noteOrder'] and all(saved.get(k)==next(n for n in ow['notes']+ow['noteDrafts'] if n['id']==nid).get(k) for k in ['id','conversationId']))
   check('Prior activity retained',fw['activity'][:len(ow['activity'])]==ow['activity'])
   p.evaluate('navigator.serviceWorker.ready');p.reload(wait_until='networkidle');p.wait_for_function('navigator.serviceWorker.controller!==null')
   c.new_cdp_session(p).send('Network.clearBrowserCache');c.close()
   c,p=launch(pw,W/('run2-profile-'+label),True,{'width':390,'height':480});res=p.goto(url,wait_until='networkidle')
   check('Whole browser closes before offline first navigation',res.status==200 and res.from_service_worker)
   reopened=export(p,'after-native-offline-reopened');check('All complete native fields survive offline reopen',eqnative(final,reopened))
   open_note(p,nid);check('Offline UI retains complete document',p.locator('#note-body').input_value()==branched and p.locator('#note-title').input_value()==title_after);shot(p,'after-offline-short');c.close()
   c,p=launch(pw,W/'run2-fresh-transfer');p.goto(url,wait_until='networkidle');import_native(p,E/'after-native-final.json')
   transferred=export(p,'after-native-fresh-transfer');check('Fresh empty profile imports every native field exactly',eqnative(final,transferred));c.close()
 check('No page errors',not report['pageErrors'])
 report['passed']=True;save('verification',report)
if __name__=='__main__':
 try:main()
 except Exception as e:
  report['exception']=str(e);report['traceback']=traceback.format_exc();save('verification',report);raise
