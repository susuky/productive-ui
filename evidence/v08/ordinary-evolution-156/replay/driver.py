import json,sys,traceback,time,os
from pathlib import Path
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/ordinary-evolution-156'
A=R/'.artifacts/ordinary-evolution-156'
F=R/'evidence/v08/ordinary-cold-151'
pw=sync_playwright().start()
ctx=pw.chromium.launch_persistent_context(str(A/'design-profile'),headless=True,viewport={'width':1440,'height':960},accept_downloads=True,args=['--disable-dev-shm-usage','--no-sandbox'])
p=ctx.pages[0]
print('READY',flush=True)
for line in sys.stdin:
 try:
  q=json.loads(line);code=q['code'];(E/'driver-input.jsonl').open('a').write(json.dumps(q,ensure_ascii=False)+'\n');exec(compile(code,'<cell>','exec'),globals());print('CELL_OK',flush=True)
 except Exception:
  err=traceback.format_exc();(E/'driver-errors.txt').open('a').write(err+'\n');print(err,flush=True)
