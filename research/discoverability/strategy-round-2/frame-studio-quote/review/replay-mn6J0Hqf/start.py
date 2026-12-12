from playwright.sync_api import sync_playwright
from pathlib import Path
import functools, http.server, threading, json, datetime, os, contextlib, sys
ROOT=Path(__file__).resolve().parents[2]
BASE='/productive-ui/studies/frame-studio/'
REV=Path(__file__).resolve().parent
executable=next((Path.home()/'.cache/ms-playwright/chromium_headless_shell-1255').rglob('chrome-headless-shell'))
config=json.loads((ROOT/'comparison.json').read_text())
sites={'original':'original',**{e['alias']:e['site'] for e in config['entries']}}
def save(path,x):
    path.write_text(json.dumps(x,ensure_ascii=False,indent=2))
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
@contextlib.contextmanager
def server(site):
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT/sites[site])))
    thread=threading.Thread(target=server.serve_forever,daemon=True)
    thread.start()
    try:yield 'http://127.0.0.1:%s'%server.server_port+BASE
    finally:server.shutdown(); server.server_close()
@contextlib.contextmanager
def browser_start():
    with sync_playwright() as p:
        b=p.chromium.launch(headless=True,executable_path=executable, args=['--disable-gpu'])
        try:yield b
        finally:b.close()
def use(b,w,h):
    context=b.new_context(viewport={'width':w,'height':h},has_touch=w<1000,is_mobile=w<1000,accept_downloads=True,locale='zh-TW')
    page=context.new_page()
    page.set_default_timeout(3000)
    return page
def detail(page,file):
    page.wait_for_timeout(200)
    text=page.locator('body').aria_snapshot()
    (REV/(file+'.txt')).write_text(text)
    page.screenshot(path=REV/(file+'.png'))
    print(text[:3600])
if __name__=='__main__':
    with browser_start() as b, server('original') as url:
        page=use(b,1440,900); page.goto(url)
        detail(page,'initial-original')
        print(page.evaluate('Object.keys(localStorage)'))

