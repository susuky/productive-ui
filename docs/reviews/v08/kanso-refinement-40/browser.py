from pathlib import Path
import json,sys,traceback,datetime,time,zipfile
from playwright.sync_api import sync_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
EV=ROOT/'evidence/v08/kanso-refinement-40'
ART=ROOT/'.artifacts/kanso-refinement-40'
ORIG=EV/'original-review'
inputs=json.loads((ORIG/'original-inputs.json').read_text())
pw=sync_playwright().start()
browser=pw.chromium.launch(headless=True,args=['--no-sandbox'])
contexts={};pages={};page=None
def fresh(key,port,width=1440,height=900):
 global page
 contexts[key]=browser.new_context(viewport={'width':width,'height':height},locale='zh-TW',timezone_id='UTC',accept_downloads=True)
 pages[key]=contexts[key].new_page();page=pages[key];page.set_default_timeout(10000)
 page.goto('http://127.0.0.1:'+str(port))
 page.get_by_role('button',name='設定',exact=True).wait_for()
 return page
def use(key):
 global page
 page=pages[key]
 return page
def dump():
 return {'url':page.url,'viewport':page.viewport_size,'text':page.locator('body').inner_text(),'controls':page.locator('button,input,textarea,select,[role="button"],[contenteditable="true"],[role="textbox"],a,summary').evaluate_all("(els)=>els.map(e=>({tag:e.tagName,role:e.getAttribute('role'),type:e.getAttribute('type'),text:(e.innerText||'').slice(0,180),label:e.getAttribute('aria-label'),placeholder:e.getAttribute('placeholder'),title:e.getAttribute('title'),disabled:e.disabled,editable:e.contentEditable}))")}
def capture(name):
 p=EV/name;p.parent.mkdir(parents=True,exist_ok=True)
 page.screenshot(path=str(p)+'.jpg',quality=85,type='jpeg',full_page=False)
 data=dump();Path(str(p)+'.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
 return data
def click(locator):locator.click()
def apply_text(name):
 src=(ROOT/'docs/reviews/v08/kanso-refinement-40/text-enlargement.mjs').read_text().replace('export ','')
 page.evaluate(src+'\nwindow.enlargeText=enlargeText;window.observeEnlargedText=observeEnlargedText;window.restoreText=restoreText;')
 first=page.evaluate('async()=>await enlargeText(2)')
 out=page.evaluate('(label)=>observeEnlargedText(label)',name)
 p=EV/(name+'-text-metrics.json');p.parent.mkdir(parents=True,exist_ok=True)
 p.write_text(json.dumps({'initial':first,'observation':out},ensure_ascii=False,indent=2))
 capture(name)
 return {k:v for k,v in out.items() if k not in ['measurements','added']}
def export_canvas(name):
 page.locator('summary[aria-label="白板檔案與操作"]').click()
 with page.expect_download() as dl:page.get_by_role('button',name='白板 .excalidraw',exact=True).click()
 p=EV/name;p.parent.mkdir(parents=True,exist_ok=True);dl.value.save_as(str(p))
 return json.loads(p.read_text())
def export_workspace(name):
 page.get_by_role('button',name='設定',exact=True).click()
 with page.expect_download() as dl:page.get_by_role('button',name='匯出工作空間',exact=True).click()
 p=EV/name;p.parent.mkdir(parents=True,exist_ok=True);dl.value.save_as(str(p))
 data=json.loads(zipfile.ZipFile(p).read('workspace.json'))
 p.with_suffix('.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
 return data
def import_workspace():
 page.get_by_role('button',name='設定',exact=True).click()
 with page.expect_file_chooser() as chooser:page.get_by_role('button',name='匯入檔案',exact=True).click()
 chooser.value.set_files(str(ORIG/'kanso-workspace-before.zip'))
 page.get_by_text('已匯入 17 篇筆記',exact=False).wait_for()
def search_open(term,title):
 page.get_by_role('button',name='命令面板',exact=True).click()
 page.get_by_role('combobox',name='搜尋與指令',exact=True).fill(term)
 page.get_by_role('option').filter(has_text=title).click()
def diffs(a,b,path='$'):
 out=[]
 if type(a)!=type(b):return [{'path':path,'before':a,'after':b}]
 if isinstance(a,dict):
  for k in sorted(set(a)|set(b)):
   if k not in a:out.append({'path':path+'.'+k,'beforeMissing':True,'after':b[k]})
   elif k not in b:out.append({'path':path+'.'+k,'before':a[k],'afterMissing':True})
   else:out+=diffs(a[k],b[k],path+'.'+k)
 elif isinstance(a,list):
  for i in range(max(len(a),len(b))):
   if i>=len(a):out.append({'path':path+'['+str(i)+']','beforeMissing':True,'after':b[i]})
   elif i>=len(b):out.append({'path':path+'['+str(i)+']','before':a[i],'afterMissing':True})
   else:out+=diffs(a[i],b[i],path+'['+str(i)+']')
 elif a!=b:out.append({'path':path,'before':a,'after':b})
 return out
def save(name,data):
 p=EV/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(data,ensure_ascii=False,indent=2))
print('BROWSER_READY',flush=True)
for line in sys.stdin:
 try:
  req=json.loads(line)
  if req.get('close'):
   for ctx in contexts.values():ctx.close()
   browser.close();pw.stop();print(json.dumps({'id':req.get('id'),'closed':True}),flush=True);break
  code=req['code']
  with (EV/'actions.ndjson').open('a') as out:out.write(json.dumps({'id':req.get('id'),'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'code':code},ensure_ascii=False)+'\n')
  globals().pop('result',None);exec(code,globals())
  response={'id':req.get('id'),'ok':True,'result':globals().get('result')}
 except Exception as error:response={'id':req.get('id') if 'req' in globals() else None,'ok':False,'error':str(error),'trace':traceback.format_exc()}
 with (EV/'actions.ndjson').open('a') as out:out.write(json.dumps(response,ensure_ascii=False,default=str)+'\n')
 print(json.dumps(response,ensure_ascii=False,default=str),flush=True)
