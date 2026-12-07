import difflib
from email import policy
from email.parser import BytesParser
async def still_export(name):
 s=p.locator('summary[aria-label="Transfer"]')
 if not await s.evaluate('(e)=>e.parentElement.open'):await s.click()
 await download(p.get_by_role('button',name='Export workspace',exact=True),name)
 if await s.evaluate('(e)=>e.parentElement.open'):await s.click()
async def book_export(name):
 await p.get_by_role('button',name='書目與資料',exact=True).click()
 await download(p.get_by_role('button',name='匯出全部資料',exact=True),name)
 await p.get_by_role('button',name='完成',exact=True).click()
async def photo_export(name):
 s=p.locator('summary[aria-label="移轉草稿"]')
 if not await s.evaluate('(e)=>e.parentElement.open'):await s.click()
 await download(p.get_by_role('button',name='下載草稿'),name)
 if await s.evaluate('(e)=>e.parentElement.open'):await s.click()
def compare_json(name,before,after):
 a=Path(before).read_bytes();b=Path(after).read_bytes()
 d=differences(json.loads(a),json.loads(b))
 (E/(name+'-full-differences.json')).write_text(json.dumps(d,ensure_ascii=False,indent=2))
 raw=''.join(difflib.unified_diff(a.decode('utf-8').splitlines(keepends=True),b.decode('utf-8').splitlines(keepends=True),fromfile=str(before),tofile=str(after)))
 (E/(name+'-raw-json.diff')).write_bytes(raw.encode('utf-8'))
 print('COMPARE',name,'differences',[x['path'] for x in d],flush=True)
 return d
def compare_text(name,before,after):
 a=Path(before).read_bytes();b=Path(after).read_bytes()
 raw=''.join(difflib.unified_diff(a.decode('utf-8').splitlines(keepends=True),b.decode('utf-8').splitlines(keepends=True),fromfile=str(before),tofile=str(after)))
 (E/(name+'-raw.diff')).write_bytes(raw.encode('utf-8'))
 result={'before':str(before),'after':str(after),'bytesEqual':a==b,'beforeBytes':len(a),'afterBytes':len(b)}
 (E/(name+'-result.json')).write_text(json.dumps(result,indent=2))
 print('TEXT_COMPARE',name,result,flush=True)
 return result
def decode_eml(name,path):
 raw=Path(path).read_bytes();msg=BytesParser(policy=policy.default).parsebytes(raw)
 result={'allRawHeaders':list(msg.raw_items()),'recipient':str(msg['To']),'subject':str(msg['Subject']),'parts':[]}
 for i,part in enumerate(msg.walk()):
  if part.is_multipart():continue
  data=part.get_payload(decode=True)
  suffix='.json' if part.get_filename() else '.txt'
  dest=E/(name+'-part-'+str(i)+suffix);dest.write_bytes(data)
  result['parts'].append({'index':i,'allRawHeaders':list(part.raw_items()),'contentType':part.get_content_type(),'filename':part.get_filename(),'content':data.decode('utf-8'),'file':str(dest)})
 (E/(name+'-complete-eml-structure.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
 print('EML',name,'recipient',result['recipient'],'subject',result['subject'],'parts',[(x['contentType'],x['filename']) for x in result['parts']],flush=True)
 return result
async def native_cursor(locator,offset):
 await locator.focus()
 await locator.press('Control+Home')
 position=await locator.evaluate('(e)=>e.selectionStart')
 while position<offset:
  await locator.press('Control+ArrowRight')
  current=await locator.evaluate('(e)=>e.selectionStart')
  if current==position:await locator.press('ArrowRight')
  position=await locator.evaluate('(e)=>e.selectionStart')
 while position>offset:
  await locator.press('ArrowLeft')
  position=await locator.evaluate('(e)=>e.selectionStart')
 print('NATIVE_CURSOR',position,flush=True)
async def align_flow(flow):
 if flow=='still':
  await p.locator('.document-content').evaluate("(e)=>e.scrollTo({top:0,behavior:'instant'})")
 elif flow=='book':
  await p.evaluate("scrollTo({top:document.querySelector('#bookGrid').getBoundingClientRect().top+scrollY,behavior:'instant'})")
 elif flow=='manager':
  await p.locator('#modal').evaluate("(e)=>e.scrollTo({top:0,behavior:'instant'})")
 elif flow=='photo':
  await p.evaluate("scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})")
 await p.wait_for_timeout(100)
async def matrix(flow,variant):
 selectors={
 'still':['.editor-workspace','.editor-panel','.document-content','.outline','#note-title','#note-body'],
 'book':['#bookGrid .book','#bookGrid .cover-button','#bookGrid .book-title-button','#bookGrid .book-footer','#bookGrid .reserve-button'],
 'manager':['#modal','.dialog-heading','#dialogTitle','.manager-toolbar','.dialog-heading>.button','.manager-toolbar>.button'],
 'photo':['.site-footer','.site-footer>div','.site-footer>div>a','.site-footer>div>button']}
 for w,h in [(1440,960),(390,844),(320,568),(390,480)]:
  await textscale(1,variant+'-'+flow+'-reset-'+str(w)+'-'+str(h))
  await size(w,h)
  for factor in [1,2]:
   label=variant+'-'+flow+'-'+str(w)+'-'+str(h)+('-normal' if factor==1 else '-text200')
   await textscale(factor,label)
   await align_flow(flow)
   await shot(label)
   await geometry(selectors[flow],label)
 print('MATRIX_DONE',variant,flow,flush=True)
