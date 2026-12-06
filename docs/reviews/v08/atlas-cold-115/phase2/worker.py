import asyncio, json, sys, traceback, textwrap, termios
from pathlib import Path
from playwright.async_api import async_playwright
import subprocess, os, time

BASE=Path('/home/nvidia/ping/productive-ui')
D=BASE/'docs/reviews/v08/atlas-cold-115/phase2'
E=BASE/'evidence/v08/atlas-cold-115/phase2'
W=BASE/'.artifacts/atlas-cold-115/phase2'
for path in (D,E,W): path.mkdir(parents=True,exist_ok=True)
CHILDREN=[]
CONTEXTS=[]

async def main():
    if sys.stdin.isatty():
        mode=termios.tcgetattr(sys.stdin.fileno())
        mode[3] &= ~(termios.ECHO|termios.ICANON)
        termios.tcsetattr(sys.stdin.fileno(),termios.TCSANOW,mode)
    p=await async_playwright().start()
    globals()['p']=p
    print('PHASE2_WORKER_READY',os.getpid(),flush=True)
    while True:
        line=await asyncio.to_thread(sys.stdin.readline)
        if not line: break
        try:
            msg=json.loads(line)
            if msg.get('close'): break
            exec('async def __step__():\n'+textwrap.indent(msg['code'],'    '),globals())
            await globals()['__step__']()
            print('STEP_COMPLETE',msg.get('name','unnamed'),flush=True)
        except Exception:
            print('STEP_FAILED',msg.get('name','unnamed'),flush=True)
            traceback.print_exc()
    for c in CONTEXTS:
        try: await c.close()
        except Exception: pass
    for child in CHILDREN:
        if child.poll() is None:
            child.terminate()
            child.wait(timeout=10)
    await p.stop()
    print('PHASE2_WORKER_CLOSED',flush=True)

asyncio.run(main())
