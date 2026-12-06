#!/usr/bin/env python3
"""Replayable UI-only Playwright worker for atlas-evolution-112.
Run with markword venv Python. Commands are newline JSON objects with id/code.
Only DOM, keyboard, pointer, browser settings and native downloads are used.
"""
import asyncio, json, sys, traceback, textwrap
from pathlib import Path
from datetime import datetime, timezone
from playwright.async_api import async_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
OWN=ROOT/'.artifacts/atlas-evolution-112'
EVID=ROOT/'evidence/v08/atlas-evolution-112'
EVID.mkdir(parents=True,exist_ok=True)
s={}
class Tee:
    def __init__(self,target): self.target=target
    def write(self,value):
        self.target.write(value);self.target.flush()
        with (EVID/'raw-results.txt').open('a') as f:f.write(value)
    def flush(self):self.target.flush()
sys.stdout=Tee(sys.stdout);sys.stderr=Tee(sys.stderr)
def disk_gate():
    import subprocess
    value=int(subprocess.check_output(['df','--output=pcent','/'],text=True).splitlines()[1].strip().rstrip('%'))
    assert value<80,value
    print('ROOT_USAGE_PERCENT',value);return value
def savejson(name,value): (EVID/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
async def snap():
    print(json.dumps({"url":page.url,"text":await page.locator('body').inner_text(),
      "inputs":await page.locator('input,textarea,select,[contenteditable=true]').evaluate_all("(es)=>es.map(e=>({tag:e.tagName,type:e.type,placeholder:e.getAttribute('placeholder'),name:e.getAttribute('name'),aria:e.getAttribute('aria-label'),value:e.value,role:e.getAttribute('role')}))")},ensure_ascii=False))
async def shot(name):
    await page.screenshot(path=str(EVID/name),full_page=False)
    print("SCREENSHOT "+str(EVID/name))
async def main():
    global pw,context,page
    pw=await async_playwright().start()
    context=None
    page=None
    print(json.dumps({"event":"ready","time":datetime.now(timezone.utc).isoformat()}),flush=True)
    while True:
        line=await asyncio.to_thread(sys.stdin.readline)
        if not line:break
        try:
            cmd=json.loads(line)
            if cmd.get('op')=='quit':break
            with (EVID/'ui-replay.jsonl').open('a') as f:f.write(json.dumps(cmd,ensure_ascii=False)+'\n')
            print("BEGIN "+str(cmd.get('id')),flush=True)
            exec('async def _action():\n    global page,context,pw,s\n'+textwrap.indent(cmd['code'],'    '),globals())
            await _action()
            print("END "+str(cmd.get('id')),flush=True)
        except Exception:
            traceback.print_exc()
            print("FAILED "+str(cmd.get('id')),flush=True)
    if context: await context.close()
    await pw.stop()
    print("WORKER_CLOSED",flush=True)
asyncio.run(main())
