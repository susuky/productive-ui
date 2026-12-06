#!/usr/bin/env python3
"""Owned interactive Playwright review process; contains no product source reads."""
import sys, json, traceback, datetime, subprocess, time
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
OUT=ROOT/'.artifacts/atlas-experience-51'
EVIDENCE=ROOT/'evidence/v08/atlas-experience-51'
DOC=ROOT/'docs/reviews/v08/atlas-experience-51'
for d in [OUT,EVIDENCE,DOC]: d.mkdir(parents=True,exist_ok=True)
owned_runtime=[]
pw=sync_playwright().start()
ctx=None
page=None

def save_json(name,value):
 p=EVIDENCE/name
 p.parent.mkdir(parents=True,exist_ok=True)
 p.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
 return str(p)

def snap(name):
 p=EVIDENCE/(name+'.png')
 page.screenshot(path=str(p),full_page=False)
 text=page.locator('body').inner_text()
 save_json(name+'.json',{'url':page.url,'viewport':page.viewport_size,'body':text,'controls':page.locator('input,textarea,button,[contenteditable],select').evaluate_all('(els)=>els.map(e=>({tag:e.tagName,role:e.getAttribute("role"),type:e.getAttribute("type"),name:e.getAttribute("aria-label"),placeholder:e.getAttribute("placeholder"),title:e.getAttribute("title"),text:e.innerText,value:e.value,contenteditable:e.getAttribute("contenteditable")}))')})
 return {'screenshot':str(p),'body':text}

def start_runtime(name,port,preview):
 log=open(OUT/(name+'-runtime.log'),'a')
 proc=subprocess.Popen(['python3',str(ROOT/'docs/reviews/v08/kanso-refinement-42/start-review-runtime.py'),'--workspace',str(OUT/name),'--port',str(port),'--preview',str(preview),'--dist',str(ROOT/'.artifacts/kanso-refinement-42/dist-integrated-actual')],cwd=ROOT,stdout=log,stderr=subprocess.STDOUT)
 owned_runtime.append((proc,log))
 return {'pid':proc.pid,'port':port,'workspace':str(OUT/name)}

def launch(profile='kanso-profile',port=21850,viewport=None):
 global ctx,page
 if ctx is not None: ctx.close()
 ctx=pw.chromium.launch_persistent_context(str(OUT/profile),headless=True,executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',viewport=viewport or {'width':1440,'height':1000},accept_downloads=True,permissions=['clipboard-read','clipboard-write'])
 page=ctx.pages[0] if ctx.pages else ctx.new_page()
 page.goto('http://127.0.0.1:'+str(port),wait_until='networkidle')
 return {'version':ctx.browser.version if ctx.browser else None,'url':page.url,'viewport':page.viewport_size}

print(json.dumps({'ready':True,'out':str(OUT)},ensure_ascii=False),flush=True)
for line in sys.stdin:
 try:
  msg=json.loads(line)
  if msg.get('op')=='stop':
   if ctx is not None: ctx.close()
   for proc,log in owned_runtime:
    proc.terminate()
    proc.wait(timeout=30)
    log.close()
   pw.stop()
   print(json.dumps({'id':msg.get('id'),'stopped':True}),flush=True)
   break
  code=msg['code']
  with (EVIDENCE/'commands.jsonl').open('a') as log:
   log.write(json.dumps({'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'id':msg.get('id'),'code':code},ensure_ascii=False)+'\n')
  result=None
  exec(compile(code,'review-command','exec'),globals())
  response={'id':msg.get('id'),'ok':True,'result':result}
 except Exception as e:
  response={'id':msg.get('id') if 'msg' in globals() else None,'ok':False,'error':str(e),'traceback':traceback.format_exc()}
 with (EVIDENCE/'results.jsonl').open('a') as log: log.write(json.dumps(response,ensure_ascii=False,default=str)+'\n')
 print(json.dumps(response,ensure_ascii=False,default=str),flush=True)
