#!/usr/bin/env python3
"""Owned Atlas candidate implementation and native UI replay."""
import sys, json, traceback, datetime, subprocess, time, os, re, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
OUT=ROOT/'.artifacts/atlas-experience-51'
SRC=OUT/'source'
EVIDENCE=ROOT/'evidence/v08/atlas-experience-51'
DOC=ROOT/'docs/reviews/v08/atlas-experience-51'
AUTHOR_ROOT=ROOT/'evidence/v08/daily-cold-45'
author=json.loads((AUTHOR_ROOT/'atlas-author-input-complete.json').read_text())
original_native=next(AUTHOR_ROOT.glob('atlas-native-source-training-atlas-*.atlas'))
helper=(ROOT/'skills/productive-ui/scripts/text-enlargement.mjs').read_text().replace('export ','')
enlarge_js='async()=>{'+helper+';return await enlargeText(2)}'
observe_js='async()=>{'+helper+';return await observeEnlargedText()}'
restore_js='()=>{'+helper+';return restoreText()}'
owned_runtime=[]
import socket
pw=sync_playwright().start()
ctx=None
page=None
try:
 import termios
 attrs=termios.tcgetattr(sys.stdin);attrs[3] &= ~termios.ECHO;termios.tcsetattr(sys.stdin,termios.TCSANOW,attrs)
except (ImportError,termios.error):
 pass

def save_json(name,value):
 p=EVIDENCE/name;p.parent.mkdir(parents=True,exist_ok=True)
 p.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
 return str(p)

def snap(name):
 p=EVIDENCE/(name+'.png');page.screenshot(path=str(p),full_page=False)
 body=page.locator('body').inner_text()
 save_json(name+'.json',{'url':page.url,'viewport':page.viewport_size,'body':body,'controls':page.locator('input,textarea,button,[contenteditable],select').evaluate_all('(els)=>els.map(e=>({tag:e.tagName,role:e.getAttribute("role"),type:e.getAttribute("type"),name:e.getAttribute("aria-label"),placeholder:e.getAttribute("placeholder"),title:e.getAttribute("title"),text:e.innerText,value:e.value}))')})
 return {'screenshot':str(p),'body':body}

def atlas_runtime(name,port,dist=None):
 workspace=OUT/name
 log=open(OUT/(name+'-launcher.log'),'a')
 if workspace.exists():
  access=json.loads((workspace/'local-development-access.json').read_text())['accessCode']
  env=os.environ.copy();env.update(HOST='127.0.0.1',PORT=str(port),LOCAL_DB=str(workspace/'atlas.sqlite'),LOCAL_WEB_DIR=str(workspace/'frontend'),LOCAL_DEV_AUTH_ENABLED='true',DEV_AUTH_SECRET=access,CODEX_ENABLED='false')
  proc=subprocess.Popen(['node','--experimental-transform-types','scripts/local-server.ts'],cwd=workspace/'source',env=env,stdout=log,stderr=subprocess.STDOUT)
 else:
  proc=subprocess.Popen(['python3',str(ROOT/'docs/reviews/v08/atlas-refinement-44/start-review-runtime.py'),'--workspace',str(workspace),'--port',str(port),'--empty','--dist',str(dist)],cwd=ROOT,stdout=log,stderr=subprocess.STDOUT)
 owned_runtime.append((proc,log))
 deadline=time.monotonic()+30
 while True:
  if proc.poll() is not None:raise RuntimeError('Owned runtime exited before listening: '+name)
  try:
   with socket.create_connection(('127.0.0.1',port),timeout=.2):break
  except OSError:
   if time.monotonic()>=deadline:raise RuntimeError('Owned runtime did not listen: '+name)
   time.sleep(.1)
 return {'pid':proc.pid,'port':port}

def launch(profile='profile-before',port=21951,viewport=None):
 global ctx,page
 if ctx is not None:ctx.close()
 ctx=pw.chromium.launch_persistent_context(str(OUT/profile),headless=True,executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',viewport=viewport or {'width':1440,'height':1000},accept_downloads=True,permissions=['clipboard-read','clipboard-write'])
 page=ctx.pages[0] if ctx.pages else ctx.new_page();page.set_default_timeout(8000)
 page.goto('http://127.0.0.1:'+str(port),wait_until='networkidle')
 return {'url':page.url,'viewport':page.viewport_size}

def login(runtime,account):
 access=json.loads((OUT/runtime/'local-development-access.json').read_text())['accessCode']
 page.locator('input[type=text]').fill(account)
 page.locator('input[type=password]').fill(access)
 page.get_by_role('button',name='登入',exact=True).click()
 page.get_by_role('link',name='資料與設定',exact=True).wait_for()

def run(label,args,cwd=SRC):
 p=subprocess.run(args,cwd=cwd,capture_output=True,text=True)
 (EVIDENCE/(label+'.log')).write_text(p.stdout+p.stderr+'\nExit code: '+str(p.returncode)+'\n')
 return {'exit':p.returncode,'tail':(p.stdout+p.stderr)[-5000:]}

def change_file(rel,old,new):
 p=SRC/rel;s=p.read_text();assert s.count(old)==1,(rel,s.count(old));p.write_text(s.replace(old,new))

def readpart(f,a=1,b=99999):
 return '\n'.join(f'{i+1}: {s}' for i,s in enumerate((SRC/f).read_text().splitlines()) if a<=i+1<=b)

print(json.dumps({'ready':True,'out':str(OUT)},ensure_ascii=False),flush=True)
for line in sys.stdin:
 try:
  msg=json.loads(line)
  if msg.get('op')=='stop':
   if ctx is not None:ctx.close()
   for proc,log in owned_runtime:
    proc.terminate();proc.wait(timeout=30);log.close()
   pw.stop();print(json.dumps({'id':msg.get('id'),'stopped':True}),flush=True);break
  code=msg['code']
  with (EVIDENCE/'commands.jsonl').open('a') as log:log.write(json.dumps({'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'id':msg.get('id'),'code':code},ensure_ascii=False)+'\n')
  result=None
  exec(compile(code,'atlas-command','exec'),globals())
  response={'id':msg.get('id'),'ok':True,'result':result}
 except Exception as e:
  response={'id':msg.get('id') if 'msg' in globals() else None,'ok':False,'error':str(e),'traceback':traceback.format_exc()}
 with (EVIDENCE/'results.jsonl').open('a') as log:log.write(json.dumps(response,ensure_ascii=False,default=str)+'\n')
 print(json.dumps(response,ensure_ascii=False,default=str),flush=True)
