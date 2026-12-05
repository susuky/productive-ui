import http.server, threading, urllib.request, urllib.error

servers=[]
class AtlasBuild(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def do_GET(self):
        if self.path.startswith('/v1/'): return self.proxy()
        if not Path(self.translate_path(self.path)).exists() and not self.path.startswith('/assets/'): self.path='/index.html'
        return super().do_GET()
    def do_POST(self): return self.proxy()
    def do_PUT(self): return self.proxy()
    def do_PATCH(self): return self.proxy()
    def do_DELETE(self): return self.proxy()
    def proxy(self):
        body=self.rfile.read(int(self.headers.get('Content-Length','0'))) or None
        headers={k:v for k,v in self.headers.items() if k.lower() not in ['host','connection','content-length','accept-encoding']}
        headers['Origin']='http://127.0.0.1:3015'
        req=urllib.request.Request('http://127.0.0.1:3015'+self.path,data=body,headers=headers,method=self.command)
        try: result=urllib.request.urlopen(req,timeout=30)
        except urllib.error.HTTPError as error: result=error
        data=result.read();self.send_response(result.status)
        for k,v in result.headers.items():
            if k.lower() not in ['content-length','transfer-encoding','connection']: self.send_header(k,v)
        self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)

def serve_atlas(port,build):
    from functools import partial
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',port),partial(AtlasBuild,directory=str(build)))
    threading.Thread(target=srv.serve_forever,daemon=True).start();servers.append(srv)

async def shot(page,folder,name):
    await page.screenshot(path=str(folder/'screens'/name),full_page=False)
    (folder/(name.replace('.png','.txt'))).write_text(await page.locator('body').inner_text())

async def atlas_context(port):
    setup=json.loads((afixture/'setup.json').read_text())
    state=json.loads(Path(setup['state']).read_text())
    for origin in state.get('origins',[]): origin['origin']=f'http://127.0.0.1:{port}'
    ctx=await browser.new_context(viewport={'width':1440,'height':900},locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block',storage_state=state)
    page=await ctx.new_page()
    await page.clock.install(time=datetime.datetime.fromisoformat(setup['at'].replace('Z','+00:00')))
    await page.goto(f'http://127.0.0.1:{port}')
    return ctx,page

async def measure_heading(page):
    return await page.evaluate('''() => {const h=[...document.querySelectorAll('h2')].find(e=>e.textContent==='觀測 32：比較測站與潮位變化');const s=document.querySelector('.note-workspace'),t=document.querySelector('.block-formatting');const rect=e=>{const r=e?.getBoundingClientRect();return r?{top:r.top,bottom:r.bottom,height:r.height,left:r.left,right:r.right}:null};return {heading:rect(h),toolbar:rect(t),surface:rect(s),scroll:s?.scrollTop,anchor:localStorage.getItem('kanso-scroll-v12-attention-block'),saved:localStorage.getItem('kanso-scroll-v12-attention')};}''')

async def kanso_deep(page,folder,prefix):
    await page.goto('http://127.0.0.1:'+str(4396 if prefix=='before' else 4398)+'/?note=v12-attention')
    await page.get_by_role('button',name='章節',exact=True).wait_for()
    await page.get_by_role('button',name='章節',exact=True).click()
    await page.get_by_role('button',name='觀測 32：比較測站與潮位變化',exact=True).click()
    await page.wait_for_timeout(400)
    await page.mouse.click(600,165)
    await page.keyboard.press('End')
    await page.keyboard.insert_text(' 測試補記：逆潮時再次核對。')
    await page.wait_for_timeout(900)
    await page.keyboard.press('Control+k')
    await page.get_by_role('combobox',name='搜尋與指令',exact=True).fill('取樣')
    await page.get_by_role('option',name=re.compile('^海岸資料的取樣策略')).click()
    await page.wait_for_timeout(350)
    await page.go_back();await page.wait_for_timeout(450)
    await shot(page,folder,prefix+'-deep-browser-back.png')
    await page.reload();await page.wait_for_timeout(600)
    results={'desktop':await measure_heading(page)}
    await shot(page,folder,prefix+'-deep-reload.png')
    for w,h in [(390,640),(320,568),(390,420)]:
        await page.set_viewport_size({'width':w,'height':h});await page.wait_for_timeout(400)
        results[f'{w}x{h}']=await measure_heading(page)
        await shot(page,folder,f'{prefix}-deep-{w}x{h}.png')
    (folder/(prefix+'-deep-geometry.json')).write_text(json.dumps(results,ensure_ascii=False,indent=2))
    return results
