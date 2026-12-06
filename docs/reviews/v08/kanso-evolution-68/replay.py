#!/usr/bin/env python3
"""Replay Kanso68 from the complete sealed61 native archive in empty runtimes."""
from pathlib import Path
import argparse, copy, json, os, signal, socket, subprocess, time, traceback, urllib.request, zipfile
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[4]
DOC=Path(__file__).resolve().parent
ART=ROOT/'.artifacts/kanso-evolution-68'
EVIDENCE=ROOT/'evidence/v08/kanso-evolution-68'
ARCHIVE=EVIDENCE/'kanso-native-source-final.zip'
ORIGINAL=json.loads(zipfile.ZipFile(ARCHIVE).read('workspace.json'))
AUTHORED=json.loads((EVIDENCE/'kanso-expected-final-complete.json').read_text())
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
PYTHON='/home/nvidia/ping/markword/.venv/bin/python'
LAUNCH=ROOT/'docs/reviews/v08/kanso-refinement-42/start-review-runtime.py'
NOTE_IDS=[note['id'] for note in ORIGINAL['notes']]
MAIN=NOTE_IDS[0]
ADDITION='\n\n回訪補記：今天把三篇原稿帶到志工桌上逐一核對，保留原句與資料頁連結，星期五再用同一份紀錄接續討論。Offline return keeps the complete writing.'
SCALE=(DOC/'text-enlargement.mjs').read_text()
SCALE=SCALE[SCALE.index('export async function enlargeText'):SCALE.index('export async function observeEnlargedText')].replace('export async function enlargeText','async function',1)
AUDIT=(DOC/'audit-interface.mjs').read_text().split('export function auditInterface',1)[1]
AUDIT='function auditInterface'+AUDIT
AXE=(ROOT/'node_modules/axe-core/axe.min.js').read_text()
METER=(DOC/'measure-workspace.mjs').read_text()
METER=METER[METER.index('export function measureWorkspace'):].replace('export function measureWorkspace','function',1)
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--run',default='native-final')
parser.add_argument('--port',type=int,default=22668)
args=parser.parse_args()
OUT=EVIDENCE/args.run; RUN=ART/args.run
OUT.mkdir(parents=True,exist_ok=False);RUN.mkdir(parents=True,exist_ok=False)
owned=[];contexts=[];page=None
result={'passed':False,'run':args.run,'originalArchive':str(ARCHIVE.relative_to(ROOT)),'cases':{},'notes':len(NOTE_IDS)}
def save(name,data):
 (OUT/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def event(name,**values):
 entry={'event':name,**values}
 with (OUT/'events.jsonl').open('a') as f:f.write(json.dumps(entry,ensure_ascii=False)+'\n')
 print(json.dumps(entry,ensure_ascii=False),flush=True)
def snap(p,name):
 p.evaluate('document.fonts.ready');p.wait_for_timeout(100)
 p.screenshot(path=str(OUT/(name+'.png')))
 save(name,{'url':p.url,'viewport':p.viewport_size,'text':p.locator('body').inner_text()})
def runtime(label,port,dist):
 for number in (port,port+1):
  sock=socket.socket();sock.settimeout(.2);listening=sock.connect_ex(('127.0.0.1',number))==0;sock.close()
  if listening:raise RuntimeError('Port already listening: '+str(number))
 data=RUN/(label+'-data')
 assert not data.exists()
 log=(OUT/(label+'-runtime.log')).open('w')
 proc=subprocess.Popen([PYTHON,str(LAUNCH),'--workspace',str(data),'--port',str(port),'--preview',str(port+1),'--dist',str(dist)],cwd=ROOT,stdout=log,stderr=subprocess.STDOUT,start_new_session=True)
 owned.append((proc,log));base='http://127.0.0.1:'+str(port)
 for _ in range(150):
  if proc.poll() is not None:raise RuntimeError(label+' runtime exited')
  try:
   urllib.request.urlopen(base,timeout=1);return base
  except Exception:time.sleep(.1)
 raise RuntimeError(label+' did not start')
def browser(pw,label):
 ctx=pw.chromium.launch_persistent_context(str(RUN/(label+'-profile')),executable_path=CHROME,headless=True,args=['--no-sandbox'],viewport={'width':1440,'height':960},accept_downloads=True,permissions=['clipboard-read','clipboard-write'])
 contexts.append(ctx);p=ctx.pages[0];p.set_default_timeout(15000)
 p.on('pageerror',lambda e:event('pageerror',browser=label,error=str(e)))
 return ctx,p
def close_browser(ctx):
 ctx.close();contexts.remove(ctx)
def open_note(p,base,note_id=MAIN):
 p.goto(base+'/?note='+note_id)
 p.get_by_role('textbox',name='筆記內容',exact=True).wait_for()
 p.wait_for_timeout(200)
def body(p):return p.get_by_role('textbox',name='筆記內容',exact=True).inner_text()
def settled(p):p.wait_for_timeout(120)
def wait_saved(p):
 p.wait_for_function("()=>document.querySelector('.save-status')?.textContent.includes('已儲存')",timeout=45000)
 p.wait_for_timeout(150)
def reset_scale(p):
 p.evaluate('window.__puiTextEnlargement?.restore()')
 p.wait_for_timeout(100)
def top(p):
 p.evaluate("()=>{document.activeElement?.blur();document.querySelector('.note-workspace')?.scrollTo(0,0)}")
 p.wait_for_timeout(150)
def import_ui(p,base,archive,label):
 p.goto(base);p.get_by_role('button',name='寫下第一篇筆記',exact=True).wait_for()
 empty=p.request.get(base+'/api/notes?scope=all&limit=1000').json()
 save(label+'-empty',{'ui':p.locator('body').inner_text(),'native':empty})
 assert empty.get('total',len(empty.get('notes',[])))==0
 p.get_by_role('button',name='設定',exact=True).click()
 with p.expect_file_chooser() as chooser:p.get_by_role('button',name='匯入檔案',exact=True).click()
 chooser.value.set_files(str(archive))
 p.get_by_role('textbox',name='筆記內容',exact=True).wait_for(timeout=45000)
 p.wait_for_timeout(300)
 assert len(p.request.get(base+'/api/notes?scope=all&limit=1000').json()['notes'])==3
 event('native-import',label=label,archive=archive.name)
def export_ui(p,label):
 reset_scale(p);p.set_viewport_size({'width':1440,'height':960});settled(p)
 p.get_by_role('button',name='設定',exact=True).click()
 with p.expect_download(timeout=45000) as download:p.get_by_role('button',name='匯出工作空間',exact=True).click()
 path=OUT/(label+'.zip');download.value.save_as(path)
 data=json.loads(zipfile.ZipFile(path).read('workspace.json'));save(label+'-workspace',data)
 p.keyboard.press('Escape');settled(p)
 event('native-export',label=label,notes=len(data['notes']))
 return path,data
def normalized(value):
 value=copy.deepcopy(value)
 for key,items in value.items():
  if isinstance(items,list) and items and all(isinstance(item,dict) and 'id' in item for item in items):
   value[key]=sorted(items,key=lambda item:item['id'])
 return value
def differences(a,b,path='$'):
 if type(a)!=type(b):return [{'path':path,'before':a,'after':b}]
 if isinstance(a,dict):
  out=[]
  for key in sorted(set(a)|set(b)):
   if key not in a or key not in b:out.append({'path':path+'.'+key,'before':a.get(key,'<missing>'),'after':b.get(key,'<missing>')})
   else:out+=differences(a[key],b[key],path+'.'+key)
  return out
 if isinstance(a,list):
  if len(a)!=len(b):return [{'path':path,'before':a,'after':b}]
  out=[]
  for i,(left,right) in enumerate(zip(a,b)):out+=differences(left,right,path+'['+str(i)+']')
  return out
 return [] if a==b else [{'path':path,'before':a,'after':b}]
def native_compare(first_path,first,second_path,second,label,require_equal=True):
 diff=differences(normalized(first),normalized(second))
 envelope=[item for item in diff if item['path']=='$.exported_at' or item['path']=='$.sourceOrigins' or item['path'].startswith('$.sourceOrigins[')]
 other=[item for item in diff if item not in envelope]
 with zipfile.ZipFile(first_path) as one,zipfile.ZipFile(second_path) as two:
  entries=sorted(set(one.namelist())|set(two.namelist()))
  changed=[name for name in entries if name!='workspace.json' and (name not in one.namelist() or name not in two.namelist() or one.read(name)!=two.read(name))]
 proof={'allFieldsRecursivelyCompared':True,'allNonWorkspaceEntriesCompared':True,'differences':diff,'envelopeChanges':envelope,'workspaceDataDifferences':other,'otherArchiveEntryDifferences':changed,'noteIDs':[note['id'] for note in first['notes']]}
 save(label,proof)
 if require_equal:assert not other and not changed,{'comparison':label,'paths':[item['path'] for item in other],'entries':changed}
 return {'workspaceDataDifferences':len(other),'otherArchiveEntryDifferences':changed,'envelopeChanges':envelope}
def matrix(p,label):
 measurements={}
 for view,w,h,mode in [('desktop',1440,960,'normal'),('320',320,780,'normal'),('short',390,480,'normal'),('desktop',1440,960,'fixed2x'),('320',320,780,'fixed2x'),('short',390,480,'fixed2x'),('desktop',1440,960,'root2x'),('short',390,480,'root2x')]:
  reset_scale(p);p.set_viewport_size({'width':w,'height':h});settled(p);top(p)
  name=label+'-'+view+'-'+mode
  proof=None
  if mode!='normal':
   proof=p.evaluate(SCALE,{'factor':2,'includeRoot':mode=='root2x'});save(name+'-fonts',proof)
   assert proof['complete'],{k:v for k,v in proof.items() if k not in ['measurements','added']}
   if mode=='fixed2x':assert proof['rootFontSize']=={'original':'16px','actual':'16px'}
  observation=p.evaluate(METER,{'workspace':'.bn-editor','records':'.bn-block-outer','text':'.bn-inline-content'})
  observation['firstParagraphTop']=p.locator('.bn-inline-content').first.evaluate('(e)=>e.getBoundingClientRect().top')
  observation['title']=p.locator('.document-title').evaluate('(e)=>({rect:e.getBoundingClientRect().toJSON(),font:getComputedStyle(e).fontSize,lineHeight:getComputedStyle(e).lineHeight,fullValue:e.value})')
  observation['fonts']=None if proof is None else {k:v for k,v in proof.items() if k not in ['measurements','added']}
  save(name+'-geometry',observation);snap(p,name)
  measurements[view+'-'+mode]=observation
  event('matrix',label=name,paragraphTop=observation['firstParagraphTop'],writingHeight=observation['workspace']['visibleHeight'],fontsComplete=proof['complete'] if proof else None)
 reset_scale(p);p.set_viewport_size({'width':1440,'height':960});settled(p);top(p)
 return measurements
def chips(p):return p.locator('.document-tag-chip > span').all_text_contents()
def original_tags():return ORIGINAL['notes'][0]['tags']
def read_tags(p,variant):
 if variant=='before':return [tag.strip() for tag in p.get_by_role('textbox',name='筆記標籤',exact=True).input_value().split(',') if tag.strip()]
 p.locator('.document-tags-trigger').click();settled(p);values=chips(p)
 p.get_by_role('button',name='取消',exact=True).click();settled(p)
 return values
def verify_notes(p,base,expected,label,variant):
 read=[]
 for note_id,authored in zip(NOTE_IDS,expected):
  open_note(p,base,note_id)
  item={'id':note_id,'title':p.get_by_role('textbox',name='筆記標題',exact=True).input_value(),'body':body(p),'tags':read_tags(p,variant)}
  read.append(item);assert all(item[key]==authored[key] for key in ['title','body','tags']),{'id':note_id,'actual':item,'expected':authored}
 save(label,{'expected':expected,'actual':read,'allCompleteFieldsEqual':True})
 open_note(p,base)
 return read
def tag_workflow(p,base,variant):
 initial=original_tags();trace={'initial':initial,'states':{}}
 if variant=='before':
  field=p.get_by_role('textbox',name='筆記標籤',exact=True)
  field.fill('協作');field.press('Enter');wait_saved(p)
  trace['states']['singleTagEnter']=p.request.get(base+'/api/notes/'+MAIN).json()['tags']
  field.fill(', '.join(initial+['協作','雨天備案','志工']));field.press('Enter');wait_saved(p)
  trace['states']['completeCommaList']=p.request.get(base+'/api/notes/'+MAIN).json()['tags']
  assert trace['states']['completeCommaList']==initial+['協作','雨天備案','志工']
  field.fill(', '.join(initial));field.press('Enter');wait_saved(p)
 else:
  p.locator('.document-tags-trigger').click();settled(p)
  field=p.get_by_role('textbox',name='筆記標籤',exact=True)
  field.fill('協作');field.press('Enter');settled(p)
  trace['states']['singleTagEnter']=chips(p);assert chips(p)==initial+['協作']
  assert p.get_by_role('dialog',name='編輯筆記標籤',exact=True).is_visible()
  trace['nativeBeforeDone']=p.request.get(base+'/api/notes/'+MAIN).json()['tags'];assert trace['nativeBeforeDone']==initial
  p.evaluate('async value=>navigator.clipboard.writeText(value)','雨天備案, 志工，日誌');field.press('Control+v');settled(p)
  trace['states']['commaPaste']=chips(p);assert chips(p)==initial+['協作','雨天備案','志工']
  p.get_by_role('button',name='移除標籤 日誌',exact=True).click();settled(p)
  trace['states']['removed']=chips(p);assert '日誌' not in chips(p)
  field.press('Control+z');settled(p);trace['states']['undo']=chips(p);assert chips(p)==initial+['協作','雨天備案','志工']
  snap(p,variant+'-tag-draft')
  p.get_by_role('button',name='取消',exact=True).click();settled(p)
  p.locator('.document-tags-trigger').click();settled(p);trace['states']['afterCancel']=chips(p);assert chips(p)==initial
  field.fill('協作');field.press('Enter');settled(p)
  p.evaluate('async value=>navigator.clipboard.writeText(value)','雨天備案, 志工');field.press('Control+v');settled(p)
  p.get_by_role('button',name='完成',exact=True).click();wait_saved(p);p.reload();p.get_by_role('textbox',name='筆記內容',exact=True).wait_for()
  trace['states']['savedReopened']=read_tags(p,variant);assert trace['states']['savedReopened']==initial+['協作','雨天備案','志工']
  p.locator('.document-tags-trigger').click();settled(p)
  for tag in ['協作','雨天備案','志工']:
   p.get_by_role('button',name='移除標籤 '+tag,exact=True).click();settled(p)
  p.get_by_role('button',name='完成',exact=True).click();wait_saved(p)
 trace['finalNativeTags']=p.request.get(base+'/api/notes/'+MAIN).json()['tags'];assert trace['finalNativeTags']==initial
 save(variant+'-tag-authoring',trace);event('tag-authoring',variant=variant)
 return trace
def middle_edit(p,variant):
 original=AUTHORED['notes'][0]['body'];paragraph=original.split('\n\n')[3]
 target=p.locator('.bn-inline-content').filter(has_text=paragraph).first
 target.scroll_into_view_if_needed();target.click(position={'x':2,'y':10});p.keyboard.press('Home')
 for _ in paragraph:p.keyboard.press('Shift+ArrowRight')
 selected=p.evaluate('()=>getSelection()?.toString()')
 assert selected==paragraph,{'selected':selected,'expected':paragraph}
 snap(p,variant+'-middle-selected')
 replacement=paragraph.replace('下午兩點','下午三點');assert replacement!=paragraph
 p.keyboard.insert_text(replacement);wait_saved(p)
 edited=original.replace(paragraph,replacement,1)
 assert body(p)==edited
 p.keyboard.press('Control+z');wait_saved(p)
 assert body(p)==original
 proof={'originalComplete':original,'selectedComplete':selected,'replacementComplete':replacement,'editedComplete':edited,'afterUndoComplete':body(p),'equalAfterUndo':True}
 save(variant+'-middle-edit-undo',proof);snap(p,variant+'-middle-undo')
 return {'selectionChars':len(selected),'fullBeforeChars':len(original),'fullAfterUndoChars':len(body(p))}
def search_move_link(p,base,variant):
 p.goto(base+'/?view=list&scope=all')
 p.get_by_role('textbox',name='搜尋筆記',exact=True).fill('三十秒')
 row=p.locator('.note-row[data-list-note-id="'+MAIN+'"]');row.wait_for();p.wait_for_timeout(400)
 excerpt=row.inner_text();assert '三十秒' in excerpt;snap(p,variant+'-search-match')
 row.locator('.note-open').click();p.get_by_role('textbox',name='筆記內容',exact=True).wait_for();settled(p)
 assert body(p)==AUTHORED['notes'][0]['body']
 locations=[]
 for destination in ['收件匣',AUTHORED['notebook']]:
  p.locator('.document-menu > summary').click()
  p.locator('.document-menu > .popover-menu').get_by_role('button',name='移至…',exact=True).click()
  p.get_by_role('option',name=destination,exact=True).click();settled(p);wait_saved(p)
  note=p.request.get(base+'/api/notes/'+MAIN).json();locations.append({'destination':destination,'id':note['id'],'notebook_id':note['notebook_id'],'parentPageId':note.get('parentPageId')})
 assert locations[0]['notebook_id']=='inbox'
 assert locations[1]['notebook_id']==ORIGINAL['notes'][0]['notebook_id']
 open_note(p,base);link=follow_link(p,base,variant+'-link-before-transfer')
 proof={'search':'三十秒','actualExcerpt':excerpt,'locations':locations,'link':link}
 save(variant+'-search-move-link',proof);return proof
def follow_link(p,base,label):
 open_note(p,base)
 link=p.get_by_role('link',name='資料頁',exact=True);href=link.get_attribute('href')
 link.click(modifiers=['Control']);p.wait_for_timeout(400)
 actual=next((q for q in p.context.pages if NOTE_IDS[1] in q.url),p)
 actual.get_by_role('textbox',name='筆記內容',exact=True).wait_for()
 proof={'sourceHref':href,'destinationURL':actual.url,'title':actual.get_by_role('textbox',name='筆記標題',exact=True).input_value(),'body':body(actual)}
 assert NOTE_IDS[1] in actual.url and proof['title']==AUTHORED['notes'][1]['title'] and proof['body']==AUTHORED['notes'][1]['body']
 save(label,proof);snap(actual,label)
 if actual!=p:actual.close()
 return {'sourceHref':href,'destinationURL':proof['destinationURL'],'completeDestinationEqual':True}
def offline(p,ctx,base,variant):
 open_note(p,base);p.set_viewport_size({'width':1440,'height':960})
 p.get_by_role('button',name='設定',exact=True).click()
 p.get_by_role('button',name='離線下載',exact=True).click()
 p.get_by_role('combobox',name='離線下載範圍').select_option(label='完整工作區')
 p.get_by_role('button',name='下載',exact=True).click()
 p.wait_for_timeout(1500);snap(p,variant+'-offline-download')
 p.get_by_role('dialog').get_by_role('button',name='關閉',exact=True).click()
 p.wait_for_function('()=>!!navigator.serviceWorker.controller')
 ctx.set_offline(True);p.reload();p.get_by_role('textbox',name='筆記內容',exact=True).wait_for();settled(p)
 assert body(p)==AUTHORED['notes'][0]['body']
 editor=p.get_by_role('textbox',name='筆記內容',exact=True);editor.click();editor.press('Control+End')
 p.evaluate('async value=>navigator.clipboard.writeText(value)',ADDITION);editor.press('Control+v');p.wait_for_timeout(500)
 expected=AUTHORED['notes'][0]['body']+ADDITION;assert body(p)==expected
 save(variant+'-offline-continuation',{'completeOriginal':AUTHORED['notes'][0]['body'],'completeAddition':ADDITION,'completeExpected':expected,'completeActual':body(p),'equal':True})
 snap(p,variant+'-offline-written')
 ctx.set_offline(False);wait_saved(p)
 open_note(p,base);assert body(p)==expected
 event('offline-continuation',variant=variant,characters=len(expected))
def audit(p,label,root='body'):
 save(label+'-interface',p.evaluate(AUDIT,{'root':root}))
 p.evaluate(AXE)
 save(label+'-axe',p.evaluate("async root=>axe.run(root==='body'?document:document.querySelector(root),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})",root))
 event('audit',label=label)
def enlarged_controls(p,base):
 open_note(p,base);p.set_viewport_size({'width':320,'height':780});settled(p)
 p.locator('.document-tags-trigger').click();settled(p)
 audit(p,'after-tags-active','.document-tags-panel')
 proof=p.evaluate(SCALE,{'factor':2,'includeRoot':False});save('after-tags-320-fixed2x-fonts',proof);assert proof['complete']
 controls={}
 for selector in ['.document-tag-input > input','.document-tag-actions > button:first-child','.document-tag-actions > button:last-child']:
  controls[selector]=p.evaluate(METER,{'workspace':selector})
  assert controls[selector]['workspace']['fullyVisible'],{'selector':selector,'geometry':controls[selector]}
 save('after-tags-320-fixed2x-controls',controls);snap(p,'after-tags-320-fixed2x')
 field=p.get_by_role('textbox',name='筆記標籤',exact=True);field.fill('放大輸入');field.press('Enter');settled(p)
 assert '放大輸入' in chips(p);save('after-tags-fixed2x-post-input-font-observation',p.evaluate("()=>window.__puiTextEnlargement.observe('after-enter')"))
 p.get_by_role('button',name='取消',exact=True).click();reset_scale(p)
 open_note(p,base);p.set_viewport_size({'width':320,'height':780});settled(p)
 p.locator('.document-tags-trigger').click();settled(p)
 field=p.get_by_role('textbox',name='筆記標籤',exact=True);field.fill('放大輸入');field.press('Enter');settled(p)
 proof=p.evaluate(SCALE,{'factor':2,'includeRoot':False});save('after-tags-post-input-320-fixed2x-fonts',proof);assert proof['complete']
 snap(p,'after-tags-post-input-320-fixed2x')
 p.get_by_role('button',name='取消',exact=True).click();reset_scale(p)
 open_note(p,base);p.set_viewport_size({'width':320,'height':780});settled(p)
 p.locator('.mobile-tabs-trigger').click();settled(p)
 proof=p.evaluate(SCALE,{'factor':2,'includeRoot':False});save('after-context-320-fixed2x-fonts',proof);assert proof['complete']
 assert p.locator('.open-notes-location').inner_text()==AUTHORED['notebook']
 assert AUTHORED['notes'][0]['title'] in p.locator('.mobile-tabs-panel').inner_text()
 snap(p,'after-context-320-fixed2x')
 p.keyboard.press('Escape');reset_scale(p)
 open_note(p,base);p.set_viewport_size({'width':390,'height':480});top(p)
 proof=p.evaluate(SCALE,{'factor':2,'includeRoot':False});save('after-title-short-fixed2x-fonts',proof);assert proof['complete']
 p.get_by_role('button',name='展開完整標題',exact=True).click();settled(p)
 full=p.locator('.document-title').evaluate('(e)=>({value:e.value,clientHeight:e.clientHeight,scrollHeight:e.scrollHeight})')
 assert full['value']==AUTHORED['notes'][0]['title'] and full['clientHeight']>=full['scrollHeight']-2
 save('after-title-expanded-font-observation',p.evaluate("()=>window.__puiTextEnlargement.observe('after-expansion')"))
 reset_scale(p);open_note(p,base);p.set_viewport_size({'width':390,'height':480});top(p)
 p.get_by_role('button',name='展開完整標題',exact=True).click();settled(p)
 proof=p.evaluate(SCALE,{'factor':2,'includeRoot':False});save('after-title-expanded-short-fixed2x-fonts',proof);assert proof['complete']
 full=p.locator('.document-title').evaluate('(e)=>({value:e.value,clientHeight:e.clientHeight,scrollHeight:e.scrollHeight})')
 assert full['value']==AUTHORED['notes'][0]['title'] and full['clientHeight']>=full['scrollHeight']-2
 snap(p,'after-title-expanded-short-fixed2x');save('after-title-expanded-short-fixed2x',full)
 p.get_by_role('button',name='收合標題',exact=True).click();settled(p)
 save('after-title-post-toggle-font-observation',p.evaluate("()=>window.__puiTextEnlargement.observe('after-title-toggle')"))
 reset_scale(p);open_note(p,base);p.set_viewport_size({'width':1440,'height':960});settled(p)
 p.locator('.workspace-tools-menu > summary').click()
 items=p.locator('.workspace-tools-options').inner_text()
 assert all(label in items for label in ['任務','知識圖譜','白板','教材'])
 snap(p,'after-tools-menu');p.keyboard.press('Escape')
 save('after-tools-preserved',{'labels':items})
def run():
 global page
 with sync_playwright() as pw:
  for index,variant in enumerate(['before','after']):
   result['stage']=variant+'-start'
   dist=ROOT/'.artifacts/kanso-refinement-59/dist-integrated-actual' if variant=='before' else ART/'dist-final'
   base=runtime(variant,args.port+index*2,dist);ctx,page=browser(pw,variant)
   import_ui(page,base,ARCHIVE,variant)
   open_note(page,base)
   button=page.get_by_role('button',name='展開 '+AUTHORED['notebook'],exact=True)
   if button.count():button.click()
   untouched_path,untouched=export_ui(page,variant+'-untouched-native')
   case={'originalFields':native_compare(ARCHIVE,ORIGINAL,untouched_path,untouched,variant+'-original-native-comparison')}
   result['cases'][variant]=case
   open_note(page,base)
   result['stage']=variant+'-matrix';case['matrix']=matrix(page,variant)
   audit(page,variant+'-default')
   if variant=='after':enlarged_controls(page,base)
   result['stage']=variant+'-tags';case['tags']=tag_workflow(page,base,variant)
   result['stage']=variant+'-middle';case['middle']=middle_edit(page,variant)
   result['stage']=variant+'-neighbors';case['neighbors']=search_move_link(page,base,variant)
   result['stage']=variant+'-offline';offline(page,ctx,base,variant)
   final_expected=copy.deepcopy(AUTHORED['notes']);final_expected[0]['body']+=ADDITION
   close_browser(ctx);ctx,page=browser(pw,variant)
   result['stage']=variant+'-browser-reopen'
   verify_notes(page,base,final_expected,variant+'-source-full-browser-reopen',variant)
   source_path,source=export_ui(page,variant+'-final-native')
   native_compare(ARCHIVE,ORIGINAL,source_path,source,variant+'-all-original-to-authored-field-changes',False)
   close_browser(ctx)
   dest=variant+'-import';dest_base=runtime(dest,args.port+4+index*2,dist);dest_ctx,page=browser(pw,dest)
   result['stage']=variant+'-fresh-import';import_ui(page,dest_base,source_path,dest)
   close_browser(dest_ctx);dest_ctx,page=browser(pw,dest)
   verify_notes(page,dest_base,final_expected,variant+'-import-full-browser-reopen',variant)
   case['importedLink']=follow_link(page,dest_base,variant+'-link-after-fresh-import-restart')
   open_note(page,dest_base)
   dest_path,dest_data=export_ui(page,variant+'-import-reopened-native')
   case['roundtrip']=native_compare(source_path,source,dest_path,dest_data,variant+'-roundtrip-every-field')
   close_browser(dest_ctx)
  result['passed']=True;result['stage']='complete'
try:run()
except Exception as error:
 result['error']=str(error);result['traceback']=traceback.format_exc()
 event('failure',stage=result.get('stage'),error=str(error));print(result['traceback'],flush=True)
 if page:
  try:snap(page,'failure')
  except Exception:pass
finally:
 for ctx in list(contexts):
  try:ctx.close()
  except Exception:pass
 for proc,log in owned:
  try:
   os.killpg(proc.pid,signal.SIGTERM);proc.wait(timeout=12)
  except ProcessLookupError:pass
  except subprocess.TimeoutExpired:os.killpg(proc.pid,signal.SIGKILL);proc.wait()
  log.close()
 save('verification',result)
 event('complete',passed=result['passed'],stage=result.get('stage'))
raise SystemExit(0 if result['passed'] else 1)
