import asyncio,json,sys,traceback,ast,datetime
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path.cwd()
ART=ROOT/'.artifacts/ordinary-evolution-101'
EVI=ROOT/'evidence/v08/ordinary-evolution-101'
DOC=ROOT/'docs/reviews/v08/ordinary-evolution-101'
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
URLS={'stillwork':'http://127.0.0.1:19544/studies/stillwork/refinement-43/demo/','bookshop':'http://127.0.0.1:19544/studies/plain-brief-bookshop/refinement-6/','photography':'http://127.0.0.1:19544/studies/plain-brief-photography/refinement-9/'}
p=ctx=page=None
def out(x): print(json.dumps(x,ensure_ascii=False,default=str),flush=True)
async def shot(name,full=False):
    await page.screenshot(path=str(EVI/(name+'.jpg')),full_page=full,quality=82)
async def snap(name):
    s=await page.locator('body').aria_snapshot()
    (EVI/(name+'.txt')).write_text(s)
    out({'snapshot':name,'content':s})
async def launch(profile='original'):
    global ctx,page
    ctx=await p.chromium.launch_persistent_context(str(ART/('profile-'+profile)),executable_path=CHROME,headless=True,viewport={'width':1440,'height':960},accept_downloads=True,args=['--no-sandbox'])
    page=ctx.pages[0]
    page.set_default_timeout(10000)
    return page
async def run():
    global p
    p=await async_playwright().start()
    await launch()
    out({'ready':True})
    ns=globals()
    for line in sys.stdin:
        try:
            q=json.loads(line)
            if q.get('close'):
                await ctx.close()
                await p.stop()
                out({'closed':True})
                break
            (ART/'commands.jsonl').open('a').write(json.dumps(q,ensure_ascii=False)+'\n')
            r=eval(compile(q['code'],'<audit-step>','exec',flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT),ns)
            if asyncio.iscoroutine(r): await r
            out({'done':q.get('id')})
        except Exception:
            out({'error':traceback.format_exc()})
asyncio.run(run())
