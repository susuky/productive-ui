from pathlib import Path
import json,subprocess,datetime,traceback,sys,copy
from urllib.parse import urlsplit
from email import policy
from email.parser import BytesParser
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/ordinary-evolution-182';E=R/'evidence/v08/ordinary-evolution-182';W=R/'.artifacts/ordinary-evolution-182'
C='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';O='http://127.0.0.1:24395'
F=json.loads((E/'fixtures/full-long-input.json').read_text());base=F['original']; original=R/F['originalFixture']; doublejs=(D/'true2x.js').read_text()
events=[];results=[];lifecycle=[];whole=[];current=None
def dump(name,data):
 p=E/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def progress(message):
 print(message,flush=True)
 with (E/'logs/progress.txt').open('a')as f:f.write(datetime.datetime.now(datetime.timezone.utc).isoformat()+' '+message+'\n')
def launch(pw,name):
 df=subprocess.check_output(['df','-P','/'],text=True);assert int(df.splitlines()[1].split()[4].strip('%'))<80
 profile=W/('profile-'+name);assert not profile.exists()
 ctx=pw.chromium.launch_persistent_context(str(profile),executable_path=C,headless=True,viewport={'width':1440,'height':900},accept_downloads=True)
 p=ctx.pages[0];p.set_default_timeout(12000);p.on('pageerror',lambda error:events.append({'phase':name,'error':str(error)}))
 lifecycle.append({'phase':name,'profile':str(profile.relative_to(R)),'startPages':[x.url for x in ctx.pages],'df':df,'closed':False})
 assert [x.url for x in ctx.pages]==['about:blank']
 return ctx,p
def close(c):
 c.close();lifecycle[-1]['closed']=True;dump('logs/browser-lifecycle.json',lifecycle)
def export(p,selector,name):
 if selector=='#download-draft' and not p.locator(selector).is_visible():p.locator('summary[aria-label="移轉草稿"]').click()
 with p.expect_download()as ev:p.locator(selector).click()
 out=E/'native'/name;ev.value.save_as(str(out));return out
def native_import(p,file):
 if not p.locator('#inquiry-view').is_visible():p.get_by_role('link',name='詢問草稿',exact=True).click()
 if not p.locator('#import-button').is_visible():p.locator('summary[aria-label="移轉草稿"]').click()
 with p.expect_file_chooser()as fc:p.locator('#import-button').click()
 fc.value.set_files(str(file));p.wait_for_function('document.querySelector("#export-status").textContent.includes("已匯入")')
def values(p):return p.locator('#inquiry-form [name]').evaluate_all('(es)=>Object.fromEntries(es.map(e=>[e.name,e.value]))')
def whole_edit(p,field,intended,expected,phase):
 el=p.locator('#'+field);previous=el.input_value();el.click();p.keyboard.press('Control+a');p.keyboard.insert_text(intended)
 actual=el.input_value();assert actual==expected,(phase,field,'native value')
 p.keyboard.press('Control+z');undone=el.input_value();assert undone==previous,(phase,field,'Undo')
 p.keyboard.press('Control+y');redone=el.input_value();assert redone==expected,(phase,field,'Redo')
 record={'phase':phase,'field':field,'previousFull':previous,'intendedFull':intended,'actualFull':actual,'undoFull':undone,'redoFull':redone,'nativeInput':'Ctrl+A, keyboard.insert_text, Ctrl+Z, Ctrl+Y','intendedCharacters':len(intended),'actualCharacters':len(actual),'completeInputRetained':actual==intended,'undoRestoresPrevious':undone==previous,'redoRestoresActual':redone==actual}
 whole.append(record);dump('native/whole-field-edit-undo-redo.json',whole)
def check_record(file,expectedFields,label,savedAt=None):
 data=json.loads(file.read_text());expected=copy.deepcopy(base);expected.update(expectedFields)
 for k in ['updatedAt','savedAt']:expected[k]=data[k]
 assert data==expected,(label,'complete record mismatch')
 assert data['updatedAt'] and data['savedAt']
 if savedAt:assert data['savedAt']==savedAt and data['updatedAt']>savedAt
 dump('native/'+label+'-complete-record-comparison.json',{'allFieldsEqual':True,'expected':expected,'actual':data,'naturalMetadata':{'updatedAt':data['updatedAt'],'savedAt':data['savedAt']},'bytes':file.stat().st_size})
 return data
def complete_outputs(p,label,native):
 txt=export(p,'#download-text',label+'.txt')
 p.locator('#open-handoff').click();eml=export(p,'#download-email',label+'.eml');p.locator('#close-handoff').click()
 msg=BytesParser(policy=policy.default).parsebytes(eml.read_bytes());parts=list(msg.iter_parts());assert len(parts)==2
 body=parts[0].get_payload(decode=True);attachment=parts[1].get_payload(decode=True)
 assert body==txt.read_bytes() and attachment==native.read_bytes()
 record=json.loads(native.read_text())
 assert str(msg['Subject'])=='拍攝詢問｜'+record['purpose']
 for field in ['purpose','notes','contact']:assert record[field].encode() in body
 parsed={'headers':dict(msg.items()),'parts':[{'contentType':x.get_content_type(),'filename':x.get_filename(),'decodedBytes':len(x.get_payload(decode=True))}for x in parts],'bodyMatchesFullTXT':True,'attachmentMatchesFullNativeJSON':True,'nativeBytes':native.stat().st_size,'txtBytes':txt.stat().st_size,'emlBytes':eml.stat().st_size}
 (E/'native'/f'{label}-eml-decoded.txt').write_bytes(body);(E/'native'/f'{label}-eml-attachment.json').write_bytes(attachment);dump('native/'+label+'-mime.json',parsed)
 return parsed
def media(c,p,url,label):
 p.set_viewport_size({'width':1440,'height':900});p.goto(url,wait_until='networkidle')
 p.locator('.gallery .photo-card').last.scroll_into_view_if_needed();p.locator('.about-photo').scroll_into_view_if_needed();p.get_by_role('link',name='詢問草稿',exact=True).click();p.locator('#summary-photo').scroll_into_view_if_needed();p.wait_for_timeout(200)
 imgs=p.locator('img').evaluate_all('(es)=>es.map(e=>({alt:e.alt,src:e.currentSrc||e.src,width:e.naturalWidth,height:e.naturalHeight}))')
 orig=json.loads((R/'evidence/v08/ordinary-cold-172/photography-original-media.json').read_text())
 assert [{**x,'src':urlsplit(x['src']).path}for x in imgs]==[{**x,'src':urlsplit(x['src']).path}for x in orig['images']]
 assets=[]
 for i,x in enumerate(orig['assets']):
  response=c.request.get(O+urlsplit(x['url']).path);raw=response.body();assert response.ok and raw==Path(x['file']).read_bytes()
  output=E/'native'/f'{label}-original-{i}.jpg';output.write_bytes(raw);assets.append({'file':str(output.relative_to(R)),'originalFile':x['file'],'fullOriginalBytesEqual':True,'bytes':len(raw)})
 dump('native/'+label+'-complete-media.json',{'images':imgs,'completeOriginalMetadataEqual':True,'assets':assets})
 return {'metadataRecords':len(imgs),'originalJPEGs':len(assets),'allCompleteBytesEqual':True}
def visual(p,url,label,expected):
 rows=[]
 for width,height in [(320,568),(390,844)]:
  for scale in [1,2]:
   for view in ['home','inquiry']:
    p.set_viewport_size({'width':width,'height':height});p.goto(url+('#inquiry'if view=='inquiry'else''),wait_until='networkidle')
    metrics=p.evaluate(doublejs)if scale==2 else {'rootFont':p.evaluate('getComputedStyle(document.documentElement).fontSize'),'zoom':p.evaluate('getComputedStyle(document.documentElement).zoom'),'overflow':p.evaluate('document.documentElement.scrollWidth>innerWidth'),'mismatches':[],'nodes':[]}
    assert metrics['rootFont']=='16px' and metrics['zoom']=='1' and not metrics['mismatches']
    tag=f'{label}-{view}-{width}-{scale}x';dump('logs/'+tag+'-text.json',metrics)
    if view=='inquiry':
     v=values(p)
     for field,value in expected.items():assert v[field]==value,(label,width,scale,field)
     dump('native/'+tag+'-all-ui-values.json',v)
    p.screenshot(path=str(E/'screens'/f'{tag}.jpg'),type='jpeg',quality=90)
    if view=='inquiry':
     p.locator('#notes').click();p.keyboard.press('Control+End');p.screenshot(path=str(E/'screens'/f'{tag}-notes-tail.jpg'),type='jpeg',quality=90)
    rows.append({'label':tag,'width':width,'height':height,'scale':scale,'view':view,'rootFont':metrics['rootFont'],'zoom':metrics['zoom'],'fontNodes':len(metrics['nodes']),'mismatches':len(metrics['mismatches']),'horizontalOverflow':metrics['overflow']})
 dump('logs/'+label+'-visual-matrix.json',rows);return rows
def run():
 global current
 with sync_playwright()as pw:
  afterfile=None;afterrecord=None
  for label,version in [('before17',17),('after18',18)]:
   c,p=launch(pw,label);current=p;url=O+f'/studies/plain-brief-photography/refinement-{version}/'
   try:
    p.goto(url,wait_until='networkidle');blank=p.evaluate('Object.keys(localStorage)');assert blank==[]
    p.screenshot(path=str(E/'screens'/f'{label}-initial-1440.jpg'),type='jpeg',quality=90)
    native_import(p,original);initial=export(p,'#download-draft',label+'-original-import.json');assert initial.read_bytes()==original.read_bytes()
    progress(label+' full original172 native import byte-identical')
    limit={'purpose':200,'notes':5000,'contact':200}
    expect={k:(v[:limit[k]]if version==17 else v)for k,v in F['savedInput'].items()}
    for k,intended in F['savedInput'].items():whole_edit(p,k,intended,expect[k],label+'-saved')
    p.locator('#save-draft').click();saved=export(p,'#download-draft',label+'-first-save.json');savedrecord=check_record(saved,expect,label+'-first-save')
    p.reload(wait_until='networkidle')
    for k,value in expect.items():assert p.locator('#'+k).input_value()==value
    reloadout=export(p,'#download-draft',label+'-first-save-reload.json');assert reloadout.read_bytes()==saved.read_bytes()
    progress(label+' full-field UndoRedo and first native Save/reload complete')
    pending={k:(v[:limit[k]]if version==17 else v)for k,v in F['pendingInput'].items()}
    for k,intended in F['pendingInput'].items():whole_edit(p,k,intended,pending[k],label+'-pending')
    p.locator('#inquiry-title').click()
    outfile=export(p,'#download-draft',label+'-saved-plus-pending.json');record=check_record(outfile,pending,label+'-saved-plus-pending',savedrecord['savedAt'])
    mime=complete_outputs(p,label+'-saved-plus-pending',outfile)
    p.reload(wait_until='networkidle')
    for k,value in pending.items():assert p.locator('#'+k).input_value()==value
    reloadpending=export(p,'#download-draft',label+'-pending-reload.json');assert reloadpending.read_bytes()==outfile.read_bytes()
    visualrows=visual(p,url,label,pending);med=media(c,p,url,label)
    p.goto(url,wait_until='networkidle');p.set_viewport_size({'width':1440,'height':900});p.screenshot(path=str(E/'screens'/f'{label}-final-home-1440.jpg'),type='jpeg',quality=90)
    results.append({'phase':label,'version':version,'initialBlankStorageKeys':blank,'originalImportFullBytesEqual':True,'firstSaveReloadFullBytesEqual':True,'pendingReloadFullBytesEqual':True,'allNonEditedFieldsRetained':True,'savedFullInputRetained':version==18,'pendingFullInputRetained':version==18,'actualFieldCharacters':{k:len(v)for k,v in pending.items()},'savedAtRetainedInPending':record['savedAt']==savedrecord['savedAt'],'media':med,'mime':mime,'visual':visualrows,'nativeExport':str(outfile.relative_to(R))})
    if version==18:afterfile=outfile;afterrecord=record
    progress(label+' JSON TXT EML whole objects and all original media complete')
   except Exception:
    p.screenshot(path=str(E/'failed-cases'/f'{label}-failure.jpg'),type='jpeg',quality=90);dump('failed-cases/'+label+'-ui-values.json',values(p));raise
   finally:close(c);current=None
  c,p=launch(pw,'fresh18');current=p;url=O+'/studies/plain-brief-photography/refinement-18/'
  try:
   p.goto(url,wait_until='networkidle');blank=p.evaluate('Object.keys(localStorage)');assert blank==[];native_import(p,afterfile)
   out=export(p,'#download-draft','fresh18-native-reexport.json');assert out.read_bytes()==afterfile.read_bytes() and json.loads(out.read_text())==afterrecord
   v=values(p)
   for k,value in F['pendingInput'].items():assert v[k]==value
   dump('native/fresh18-all-ui-values.json',v)
   mime=complete_outputs(p,'fresh18-native-reexport',out);med=media(c,p,url,'fresh18')
   p.reload(wait_until='networkidle');reloaded=export(p,'#download-draft','fresh18-reload-reexport.json');assert reloaded.read_bytes()==afterfile.read_bytes()
   results.append({'phase':'fresh18','initialBlankStorageKeys':blank,'completeNativeObjectsEqual':True,'completeNativeBytesEqual':True,'reloadFullBytesEqual':True,'nativeBytes':out.stat().st_size,'media':med,'mime':mime})
   progress('fresh18 blank-profile native import/reexport and MIME bytes complete')
  finally:close(c);current=None
 assert not events
 dump('verification.json',{'passed':True,'originalFixture':str(original.relative_to(R)),'independentLongFixture':'fixtures/full-long-input.json','results':results,'wholeFieldNativeEdits':len(whole),'pageErrors':events,'browserLifecycle':lifecycle,'storageLogicChanged':False,'offlineLogicChanged':False,'offlineChain':'Original172 cold server-off whole-browser offline proof retained;182 changes onlyHTML input limits and cache namespace.'})
try:run()
except Exception as error:
 dump('failed-cases/run-failure.json',{'error':str(error),'traceback':traceback.format_exc(),'completedResults':results,'pageErrors':events,'lifecycle':lifecycle});progress('FAILED '+repr(error));raise
progress('PASS all native182 comparisons complete')
