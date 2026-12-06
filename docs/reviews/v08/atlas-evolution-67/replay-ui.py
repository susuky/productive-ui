#!/usr/bin/env python3
"""Reproduce the matched native fixture and viewport evidence in an isolated runtime."""
from pathlib import Path
import argparse, json, os, socket, struct, subprocess, sys, time
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui')
BASE_A=R/'.artifacts/atlas-evolution-67'
BASE_E=R/'evidence/v08/atlas-evolution-67'
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
parser=argparse.ArgumentParser()
parser.add_argument('--variant',choices=['before','after'],default='after')
parser.add_argument('--run-name',required=True)
parser.add_argument('--port',type=int,required=True)
args=parser.parse_args()
A=BASE_A/args.run_name; E=BASE_E/args.run_name
A.mkdir(parents=True,exist_ok=False); E.mkdir(parents=True,exist_ok=False)
textsrc=(R/'skills/productive-ui/scripts/text-enlargement.mjs').read_text().replace('export ','')
metersrc=(R/'skills/productive-ui/scripts/measure-workspace.mjs').read_text().replace('export ','')
contexts={}


def launch(name,width=1440,height=960):
 ctx=pw.chromium.launch_persistent_context(str(A/('profile-'+name)),executable_path=CHROME,headless=True,viewport={'width':width,'height':height},accept_downloads=True,args=['--no-sandbox']);ctx.set_default_timeout(12000);contexts[name]=ctx;return ctx,ctx.pages[0]

def launch_runtime(name,port,dist):
 sock=socket.socket();sock.bind(('127.0.0.1',port));sock.close()
 path=A/name; log=(A/(name+'-launcher.log')).open('w')
 proc=subprocess.Popen([sys.executable,str(R/'docs/reviews/v08/atlas-refinement-44/start-review-runtime.py'),'--workspace',str(path),'--port',str(port),'--dist',str(dist),'--empty'],cwd=R,stdout=log,stderr=subprocess.STDOUT)
 return {'name':name,'port':port,'path':path,'process':proc,'log':log}

def settle(p):p.evaluate('async()=>{await document.fonts.ready;await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)}');p.wait_for_timeout(260)

def frame(p,name,selectors):
 settle(p); data={'url':p.url,'viewport':p.viewport_size,'text':p.locator('body').inner_text(),'rootFont':p.evaluate('getComputedStyle(document.documentElement).fontSize'),'pageWidth':p.evaluate('document.documentElement.scrollWidth'),'controls':{}}
 for s in selectors:
  if not p.locator(s).count():continue
  v={'geometry':p.locator(s).first.evaluate('(e)=>({rect:e.getBoundingClientRect().toJSON(),clientHeight:e.clientHeight,scrollHeight:e.scrollHeight,clientWidth:e.clientWidth,scrollWidth:e.scrollWidth,scrollTop:e.scrollTop,font:getComputedStyle(e).fontSize,lineHeight:getComputedStyle(e).lineHeight,appearance:getComputedStyle(e).appearance,value:e.value??null})')}
  try:v['workspace']=p.evaluate('(opts=>{'+metersrc+';return measureWorkspace(opts);})',{'workspace':s})
  except Exception as ex:v['workspaceError']=str(ex)
  data['controls'][s]=v
 (E/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2));p.screenshot(path=str(E/(name+'.png')));print('FRAME',name,{s:{'y':v['geometry']['rect']['y'],'width':v['geometry']['rect']['width'],'height':v['geometry']['rect']['height'],'scrollHeight':v['geometry']['scrollHeight'],'font':v['geometry']['font']} for s,v in data['controls'].items()})

def enlarge(p,name,root=False):
 result=p.evaluate('(async options=>{'+textsrc+';return enlargeText(options);})',{'factor':2,'includeRoot':root});(E/(name+'-text2x.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2));print('SCALE',name,{k:v for k,v in result.items() if k not in ['measurements','added']})

def reset_text(p):p.evaluate('()=>window.__puiTextEnlargement?.restore()')

def parse_atlas(path):
 raw=Path(path).read_bytes(); magic=b'TRAINING-ATLAS-BACKUP\n'; assert raw.startswith(magic); n=struct.unpack('<I',raw[len(magic):len(magic)+4])[0]; header=json.loads(raw[len(magic)+4:len(magic)+4+n]); lines=raw[len(magic)+4+n+36:].decode().splitlines(); entries=[json.loads(line) for line in lines if line]; return {'container':header,'entries':entries}

def record_rows(bundle): return [e['value'] for e in bundle['entries'] if e['type']=='record']

def differences(a,b,path=''):
 if type(a)!=type(b): return [{'path':path,'before':a,'after':b}]
 if isinstance(a,dict):
  out=[]
  for k in sorted(a.keys()|b.keys()):
   if k not in a or k not in b: out.append({'path':path+'/'+k,'before':a.get(k),'after':b.get(k)})
   else: out.extend(differences(a[k],b[k],path+'/'+k))
  return out
 if isinstance(a,list):
  if len(a)!=len(b): return [{'path':path+'/length','before':len(a),'after':len(b)}]
  return [d for i,(x,y) in enumerate(zip(a,b)) for d in differences(x,y,path+'/'+str(i))]
 return [] if a==b else [{'path':path,'before':a,'after':b}]

def compare_native(first,second,name):
 a=parse_atlas(first); b=parse_atlas(second); ar=sorted(record_rows(a),key=lambda r:r['id']); br=sorted(record_rows(b),key=lambda r:r['id']); ds=differences(ar,br); edges=lambda rr: sorted((r['id'],k,v) for r in rr for k,v in r.get('data',{}).items() if k in ('sessionId','blockId','exerciseId'))
 out={'first':str(first),'second':str(second),'records':[len(ar),len(br)],'recordDifferences':ds,'relationshipCounts':[len(edges(ar)),len(edges(br))],'relationshipsEqual':edges(ar)==edges(br),'wrapperDifferences':differences({k:v for k,v in a.items() if k!='entries'},{k:v for k,v in b.items() if k!='entries'})+differences([e for e in a['entries'] if e['type']!='record'],[e for e in b['entries'] if e['type']!='record'])}; (E/(name+'.json')).write_text(json.dumps(out,ensure_ascii=False,indent=2)); print(name, out['records'],out['relationshipCounts'],'differences',len(ds),set(d['path'].rsplit('/',1)[-1] for d in ds),'edgesEqual',out['relationshipsEqual']); return out

def login_import(p,runtime,account,bundle,prefix):
 p.goto('http://127.0.0.1:'+str(runtime['port'])+'/#/'); p.locator('input[name=name]').fill(account); p.locator('input[name=secret]').fill(json.loads((runtime['path']/'local-development-access.json').read_text())['accessCode']); p.get_by_role('button',name='登入',exact=True).click(); p.get_by_role('button',name='開始訓練',exact=True).wait_for(); frame(p,prefix+'-empty',['main']); p.get_by_role('link',name='資料與設定',exact=True).first.click(); p.get_by_role('button',name='建立備份',exact=True).wait_for(); p.get_by_text('從完整備份還原',exact=True).click(); p.locator('input[accept=".atlas,application/octet-stream"]').set_input_files(str(bundle)); p.get_by_role('button',name='確認還原或接續',exact=True).wait_for(); p.get_by_role('button',name='確認還原或接續',exact=True).click(); p.get_by_text('紀錄與媒體附件已完整還原。',exact=True).wait_for(timeout=30000); print('NATIVE_IMPORTED',prefix)

def export_latest(p,name):
 reset_text(p); p.set_viewport_size({'width':1440,'height':960}); p.goto(p.url.split('/#')[0]+'/#/settings/data'); p.get_by_role('button',name='建立備份',exact=True).wait_for(); downloads=p.get_by_role('button',name='下載',exact=True); previous=downloads.count(); p.get_by_role('button',name='建立備份',exact=True).click(); downloads.nth(previous).wait_for(timeout=30000); print('BACKUP_ROWS',previous,downloads.count());
 with p.expect_download() as event: downloads.first.click()
 path=E/(name+'.atlas'); event.value.save_as(str(path)); print('EXPORTED_LATEST',name,path.stat().st_size); return path

def middle_edit_undo(p,selector,phrase,replacement,name,toggle=None):
 loc=p.locator(selector); before=loc.input_value(); start=before.index(phrase); loc.focus(); loc.evaluate('(e,range)=>e.setSelectionRange(range[0],range[1])',[start,start+len(phrase)]); p.keyboard.insert_text(replacement); expected=before[:start]+replacement+before[start+len(phrase):]; assert loc.input_value()==expected; handle=loc.element_handle(); frame(p,name+'-changed',[selector,'dialog[open] .modal','dialog[open] .modal-content']);
 if toggle:
  p.locator(toggle).click(); p.locator(toggle).click(); assert loc.evaluate('(e,original)=>e===original',handle)
 loc.focus(); p.keyboard.press('Control+z'); assert loc.input_value()==before; result={'original':before,'changed':expected,'restored':loc.input_value(),'selectedOriginal':phrase,'replacement':replacement,'selectionStart':start,'sameTextareaAcrossToggle':bool(toggle),'undoExact':True}; (E/(name+'-undo.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2)); print('UNDO',name,len(before),'sameElement',bool(toggle),'exact',True); return result

def matrix(page, label, selectors):
 for width,height in [(1440,960),(320,780),(390,480),(320,480)]:
  reset_text(page); page.set_viewport_size({'width':width,'height':height})
  page.locator('dialog[open] .modal').evaluate('(e)=>{e.scrollTop=0;e.querySelector(".modal-content").scrollTop=0}')
  frame(page,f'{label}-{width}x{height}-normal',selectors)
  enlarge(page,f'{label}-{width}x{height}')
  page.locator('dialog[open] .modal').evaluate('(e)=>{e.scrollTop=0;e.querySelector(".modal-content").scrollTop=0}')
  frame(page,f'{label}-{width}x{height}-text2x',selectors)

pw=sync_playwright().start(); runtime=None
try:
 dist=BASE_A/'dist-frozen' if args.variant=='after' else R/'.artifacts/release-integration-49/atlas/dist-review61'
 runtime=launch_runtime('runtime',args.port,dist)
 deadline=time.monotonic()+15
 while True:
  if runtime['process'].poll() is not None: raise RuntimeError('Runtime exited; inspect its launcher log.')
  with socket.socket() as probe:
   if probe.connect_ex(('127.0.0.1',args.port))==0: break
  if time.monotonic()>deadline: raise RuntimeError('Runtime startup timed out.')
  time.sleep(.1)
 ctx,page=launch('replay'); fixture=BASE_E/'originals/complete61-source.atlas'
 login_import(page,runtime,'atlas67-replay-'+args.variant,fixture,'native')
 initial=export_latest(page,'native-before'); comparison=compare_native(fixture,initial,'original-to-import')
 assert comparison['records']==[16,16] and comparison['relationshipCounts']==[24,24]
 assert comparison['relationshipsEqual'] and all(d['path'].endswith('/userId') for d in comparison['recordDifferences'])
 records=record_rows(parse_atlas(initial)); session=next(r for r in records if r['kind']=='sessions')
 lunch=next(r for r in records if r['kind']=='nutrition_records' and r['data']['name'].startswith('午間'))
 origin='http://127.0.0.1:'+str(args.port)
 page.goto(origin+'/#/nutrition'); page.get_by_text(lunch['data']['name'],exact=True).first.wait_for()
 frame(page,'navigation-desktop',['.sidebar nav','main','.nutrition-diary-row'])
 page.get_by_text(lunch['data']['name'],exact=True).first.click(); page.get_by_role('button',name='修改餐點',exact=True).click()
 meal_selectors=['.meal-primary-fields input[type=date]','.meal-primary-fields select','textarea.meal-note-editor','.nutrition-actions.sticky > .btn.primary','dialog[open] .modal','dialog[open] .modal-content']
 matrix(page,'meal',meal_selectors)
 if args.variant=='after':
  reset_text(page); page.get_by_role('button',name='編輯備註',exact=True).click()
  matrix(page,'meal-writing',['textarea.meal-note-editor','.nutrition-actions.sticky > .btn.primary','dialog[open] .modal'])
  middle_edit_undo(page,'textarea.meal-note-editor','一百七十五克','一百八十克','meal-middle','.meal-note-toggle')
 reset_text(page); page.keyboard.press('Escape'); page.goto(origin+'/#/train?session='+session['id'])
 page.get_by_role('button',name='當日筆記' if args.variant=='after' else '當日筆記與訓練設定',exact=True).click()
 matrix(page,'session-writing',['dialog[open] textarea[name=note]','dialog[open] .workout-form-actions','dialog[open] .modal','dialog[open] .modal-content'])
 if args.variant=='after':
  middle_edit_undo(page,'dialog[open] textarea[name=note]','最後兩次的速度仍然平穩','最後兩次維持穩定節奏','session-middle','.session-note-toggle')
 reset_text(page); page.keyboard.press('Escape'); after=export_latest(page,'native-after-viewing')
 unchanged=compare_native(initial,after,'presentation-records-exact')
 assert unchanged['recordDifferences']==[] and unchanged['relationshipsEqual']
 print('REPLAY_COMPLETE',args.variant,str(E),flush=True)
finally:
 for context in contexts.values():
  try: context.close()
  except Exception: pass
 pw.stop()
 if runtime is not None:
  runtime['process'].terminate()
  try: runtime['process'].wait(timeout=10)
  except subprocess.TimeoutExpired: runtime['process'].kill(); runtime['process'].wait()
  runtime['log'].close()
