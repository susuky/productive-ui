def switch_frontends(atlas_dist,kanso_dist,label):
    for child,out,name in children:
        if child.poll() is None:
            os.killpg(child.pid,signal.SIGTERM);child.wait(timeout=5)
            log('fixture-switch-stop',name=name,pid=child.pid,returncode=child.returncode)
    launch(['node','--experimental-transform-types','scripts/local-server.ts'],'/home/nvidia/ping/training-atlas',{'HOST':'127.0.0.1','PORT':'6251','LOCAL_DB':str(P/'atlas.sqlite'),'LOCAL_WEB_DIR':atlas_dist,'LOCAL_DEV_AUTH_ENABLED':'true','DEV_AUTH_SECRET':secret,'CODEX_ENABLED':'false'},'atlas-'+label)
    launch(['node',str(ROOT/'docs/cases/products/kanso/v08/iteration-13/fixture.mjs')],str(ROOT),{'KANSO_V08_DIST':kanso_dist,'KANSO_V08_DATA':str(P/'kanso'),'KANSO_V08_PORT':'6252','KANSO_V08_PREVIEW':'6253','KANSO_V12_CANVAS':str(ROOT/'docs/cases/products/kanso/v08/iteration-15/fixture-canvas.json')},'kanso-'+label)
    wait_http('http://127.0.0.1:6251/');wait_http('http://127.0.0.1:6252/')

def capture_normal_pairs(label):
    pairs=[]
    for w,h in [(1440,900),(320,568)]:
        restore(a);restore(k)
        a.set_viewport_size({'width':w,'height':h});k.set_viewport_size({'width':w,'height':h})
        a.reload();a.locator('.workout-editor').wait_for();a.wait_for_timeout(300)
        a.evaluate('window.scrollTo(0,0)')
        assert a.locator('.workout-command-bar > .session-activity-control').count()==(1 if label=='before' else 0)
        ad=snap(f'pair-atlas-{label}-{w}x{h}',a)
        k.reload();k.get_by_role('button',name='顯示全部內容',exact=True).wait_for();k.get_by_role('button',name='顯示全部內容',exact=True).click();k.wait_for_timeout(400)
        if k.get_by_role('button',name='收合繪圖工具',exact=True).count():k.get_by_role('button',name='收合繪圖工具',exact=True).click()
        kd=snap(f'pair-kanso-{label}-{w}x{h}',k)
        geo={'at':now(),'label':label,'viewport':[w,h],'atlas':a.locator('.routine-block tbody[data-next-set=true] input,.mobile-nav').evaluate_all('(xs)=>xs.filter(x=>x.getClientRects().length).map(x=>({name:x.getAttribute("aria-label"),cls:x.className,rect:x.getBoundingClientRect().toJSON()}))'),'kanso':k.evaluate(geom_js),'atlasScroll':a.evaluate('({x:scrollX,y:scrollY})')}
        (E/f'pair-{label}-{w}x{h}-geometry.json').write_text(json.dumps(geo,ensure_ascii=False,indent=2))
        pairs.extend([f'pair-atlas-{label}-{w}x{h}.png',f'pair-kanso-{label}-{w}x{h}.png'])
    emit({'pairedScreens':label,'files':pairs})

switch_frontends('/tmp/atlas-v08/dist-iteration21-release','/tmp/kanso-v08/dist-iteration20-isolated-release','pair-before')
capture_normal_pairs('before')
switch_frontends('/tmp/atlas-v08/dist-iteration22-release','/tmp/kanso-v08/dist-iteration21-isolated-release','candidate-final')
capture_normal_pairs('after')
