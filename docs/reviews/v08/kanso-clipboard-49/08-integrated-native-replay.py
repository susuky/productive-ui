#!/usr/bin/env python3
from pathlib import Path
ROOT=Path('/home/nvidia/ping/productive-ui')
helper_source=(ROOT/'docs/reviews/v08/kanso-refinement-48/04-native-workflows.py').read_text().split('context=None;imported_context=None')[0]
helper_source=helper_source.replace('kanso-refinement-48/workflows-01','release-integration-49/kanso/native-replay',1)
exec(compile(helper_source,'48-native-helpers','exec'))
ART=ROOT/'.artifacts/kanso-clipboard-49'
ARCHIVE=ROOT/'evidence/v08/daily-cold-45/kanso-workspace-export-kanso-workspace.zip'
with zipfile.ZipFile(ARCHIVE) as archive:ORIGINAL=json.loads(archive.read('workspace.json'))
BUILD=ART/'dist-integrated-actual'
entry_html=(BUILD/'index.html').read_text()
import re
expected_entry=re.search(r'<script[^>]+src="([^"]+)"',entry_html).group(1)
original_main='d6cd34ee-0f41-4a75-be73-ae390a8a6271'
edit=json.loads((ROOT/'evidence/v08/kanso-clipboard-49/middle-edit-complete.json').read_text())
literal=json.loads((ROOT/'evidence/v08/kanso-clipboard-49/after-v2-current-bundle-literal-complete.json').read_text())
enlarge_source=(ROOT/'skills/productive-ui/scripts/text-enlargement.mjs').read_text().replace('export ','')
enlarge_js='async()=>{'+enlarge_source+';return await enlargeText(2);}'
owned=[]
contexts=[]
def launch(name,port,dist):
 output=(EV/(name+'-runtime.log')).open('w')
 process=subprocess.Popen(['python3',str(ROOT/'docs/reviews/v08/kanso-refinement-42/start-review-runtime.py'),'--workspace',str(ART/(name+'-data')),'--port',str(port),'--preview',str(port+1),'--dist',str(dist)],stdout=output,stderr=subprocess.STDOUT,start_new_session=True)
 owned.append((process,output));base='http://127.0.0.1:'+str(port)
 expected=(dist/'index.html').read_bytes()
 for _ in range(300):
  if process.poll() is not None:raise RuntimeError('runtime exited: '+name)
  try:
   with urllib.request.urlopen(base,timeout=1) as response:
    if response.read()==expected:return base
  except Exception:pass
  time.sleep(.2)
 raise RuntimeError('runtime not ready: '+name)
def new_browser(pw,name):
 context=pw.chromium.launch_persistent_context(str(ART/('integrated-profile-'+name)),executable_path=CHROME,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],viewport={'width':1440,'height':1000},accept_downloads=True,permissions=['clipboard-read','clipboard-write'])
 contexts.append(context)
 page=context.new_page()
 page.on('pageerror',lambda e:log({'pageError':str(e)}))
 return context,page
def native_export(page,name):
 page.keyboard.press('Escape')
 return export_workspace(page,name)
def matrix(page,name,base):
 page.goto(base+'/?note='+original_main,wait_until='networkidle')
 page.get_by_role('textbox',name='筆記內容',exact=True).wait_for()
 original_text=text(page)
 values=[]
 for label,w,h,scale in [('desktop',1440,1000,1),('320',320,640,1),('390x480',390,480,1),('desktop-text-200',1440,1000,2)]:
  page.evaluate('window.__puiTextEnlargement?.restore()');page.set_viewport_size({'width':w,'height':h})
  page.wait_for_timeout(220)
  if scale==2:save(name+'-'+label+'-fonts',page.evaluate(enlarge_js))
  page.locator('.note-workspace').hover();page.mouse.wheel(0,-30000);page.wait_for_timeout(180)
  title=page.get_by_role('textbox',name='筆記標題',exact=True)
  record={'label':label,'viewport':page.viewport_size,'body':text(page),'title':title.input_value(),'fullTextEqual':text(page)==original_text,'geometry':page.evaluate('({width:innerWidth,scrollWidth:document.documentElement.scrollWidth})')}
  values.append(record)
  page.screenshot(path=str(EV/(name+'-'+label+'.jpg')))
 page.evaluate('window.__puiTextEnlargement?.restore()');page.set_viewport_size({'width':1440,'height':1000})
 save(name+'-matrix',values)
 return values
result={'passed':False,'stage':'start'}
with sync_playwright() as pw:
 try:
  before_base=launch('before',21874,ROOT/'.artifacts/kanso-refinement-42/dist-integrated-actual')
  after_base=launch('after',21876,BUILD)
  before_context,before=new_browser(pw,'before')
  after_context,page=new_browser(pw,'after')
  result['stage']='matched-matrix'
  result['before']=matrix(before,'before',before_base)
  result['after']=matrix(page,'after',after_base)
  assert all(item['fullTextEqual'] and item['geometry']['scrollWidth']<=item['geometry']['width'] for item in result['after'])
  loaded=page.locator('script[src]').evaluate_all('(els)=>els.map(e=>e.getAttribute("src"))')
  assert expected_entry in loaded,(expected_entry,loaded)
  result['loadedEntry']=expected_entry
  page.goto(edit['url'],wait_until='networkidle');page.get_by_role('textbox',name='筆記內容',exact=True).wait_for()
  result['middleEdit']={'expected':edit['expected'],'actual':text(page),'equal':text(page)==edit['expected']}
  assert result['middleEdit']['equal']
  assert copy_external(page,'integrated-middle-external-copy',edit['expected'])['equal']
  page.goto(literal['url'],wait_until='networkidle');page.get_by_role('textbox',name='筆記內容',exact=True).wait_for()
  result['literal']={'input':literal['input'],'actual':text(page),'links':page.get_by_role('textbox',name='筆記內容',exact=True).locator('a').evaluate_all('(els)=>els.map(e=>({text:e.innerText,href:e.getAttribute("href")}))')}
  assert result['literal']['input']==result['literal']['actual'] and not result['literal']['links']
  archive,source=native_export(page,'integrated-before-browser-reopen')
  original_checks=[{'id':note['id'],'differences':differences(note,next((n for n in source['notes'] if n['id']==note['id']),None))} for note in ORIGINAL['notes']]
  result['originalNotes']=original_checks
  assert all(not row['differences'] for row in original_checks)
  before_context.close();contexts.remove(before_context)
  after_context.close();contexts.remove(after_context)
  after_context,page=new_browser(pw,'after')
  page.goto(literal['url'],wait_until='networkidle');page.get_by_role('textbox',name='筆記內容',exact=True).wait_for()
  assert text(page)==literal['input']
  restarted_archive,restarted=native_export(page,'integrated-after-browser-reopen')
  result['reopenDifferences']=differences(source,restarted)
  assert source['notes']==restarted['notes'] and source['links']==restarted['links']
  result['stage']='fresh-native-transfer'
  fresh_base=launch('native-fresh-final',21882,BUILD)
  fresh_context,fresh=new_browser(pw,'fresh')
  fresh.goto(fresh_base,wait_until='networkidle')
  fresh.get_by_role('button',name='寫下第一篇筆記',exact=True).wait_for()
  fresh.screenshot(path=str(EV/'fresh-empty-before-import.jpg'))
  import_workspace(fresh,fresh_base,restarted_archive,len(restarted['notes']))
  fresh_context.close();contexts.remove(fresh_context)
  fresh_context,fresh=new_browser(pw,'fresh')
  fresh.goto(fresh_base+'/?note='+original_main,wait_until='networkidle')
  fresh.get_by_role('textbox',name='筆記內容',exact=True).wait_for()
  fresh.screenshot(path=str(EV/'fresh-original-after-browser-reopen.jpg'))
  fresh_archive,transferred=native_export(fresh,'fresh-after-browser-reopen')
  result['transferDifferences']=differences(restarted,transferred)
  result['allNotes']=[{'id':note['id'],'differences':differences(note,next((n for n in transferred['notes'] if n['id']==note['id']),None))} for note in restarted['notes']]
  result['allLinksEqual']=restarted['links']==transferred['links']
  result['allNotesEqual']=all(not item['differences'] for item in result['allNotes'])
  assert result['allLinksEqual'] and result['allNotesEqual']
  result['attachments']=[]
  with zipfile.ZipFile(restarted_archive) as a,zipfile.ZipFile(fresh_archive) as b:
   for attachment in restarted['attachments']:
    matched=next(row for row in transferred['attachments'] if row['id']==attachment['id'])
    original_bytes=a.read('attachments/'+attachment['path'])
    transferred_bytes=b.read('attachments/'+matched['path'])
    result['attachments'].append({'id':attachment['id'],'bytes':len(original_bytes),'equal':original_bytes==transferred_bytes})
  assert all(row['equal'] for row in result['attachments'])
  result.update(passed=True,stage='complete',originalNotes=len(ORIGINAL['notes']),transferredNotes=len(transferred['notes']))
 except Exception:
  result['error']=traceback.format_exc()
  try:page.screenshot(path=str(EV/'first-unsuccessful-step.jpg'))
  except Exception:pass
  raise
 finally:
  save('result',result)
  print(json.dumps({key:result.get(key) for key in ['passed','stage','error','originalNotes','transferredNotes','allNotesEqual','allLinksEqual']},ensure_ascii=False),flush=True)
  for context in contexts:
   try:context.close()
   except Exception:pass
  for process,output in owned:
   if process.poll() is None:
    process.terminate()
    try:process.wait(timeout=15)
    except subprocess.TimeoutExpired:process.kill();process.wait(timeout=5)
   output.close()
