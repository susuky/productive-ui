#!/usr/bin/env python3
"""Inspect only the new SVG control footprint at390px,true2x; no native workflow replay."""
def run(pw,attempt='svg-qualified'):
    from pathlib import Path
    import json,threading,http.server,socket,datetime,traceback
    R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/morrow-evolution-195';W=R/'.artifacts/morrow-evolution-195'
    proof=json.loads((E/('svg-verification-'+attempt+'.json')).read_text());assert proof['nativeSvgChooser'] and proof['firstSaveReloadAndFreshEntireBytes']
    def port(p):
        with socket.socket() as s:s.settimeout(.15);return s.connect_ex(('127.0.0.1',p))==0
    assert not port(24395) and port(19544)
    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self,*a,**kw):super().__init__(*a,directory=str(R/'docs'),**kw)
        def log_message(self,*args):pass
    server=http.server.ThreadingHTTPServer(('127.0.0.1',24395),Handler);thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start();ctx=None
    try:
        profile=W/'profiles'/(attempt+'-new-originals');assert profile.exists()
        ctx=pw.chromium.launch_persistent_context(str(profile),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':390,'height':844},args=['--no-sandbox','--disable-dev-shm-usage'])
        p=ctx.pages[0];p.goto('http://127.0.0.1:24395/studies/morrow-press/refinement-3/',wait_until='networkidle')
        p.locator('#back').click();p.locator('[data-job="MP-1043"]').click();p.locator('#edit-details').click()
        audit=p.evaluate(r"""()=>{
          const snapshots=[...document.querySelectorAll('*')].filter(n=>n instanceof HTMLElement&&n!==document.documentElement).map((n,i)=>{const c=getComputedStyle(n);return{n,i,font:parseFloat(c.fontSize),line:c.lineHeight,pixels:parseFloat(c.lineHeight)};});
          const style=document.createElement('style');style.id='svg195-text2x';
          style.textContent=snapshots.map(s=>{s.n.dataset.svg195=String(s.i);return '[data-svg195="'+s.i+'"]{font-size:'+s.font*2+'px!important;'+(Number.isFinite(s.pixels)?'line-height:'+s.pixels*2+'px!important;':'')+'}';}).join('\n');document.head.append(style);
          return snapshots.map(s=>{const c=getComputedStyle(s.n),r=s.n.getBoundingClientRect();return{tag:s.n.tagName,id:s.n.id,visible:r.width>0&&r.height>0,fontBefore:s.font,fontAfter:parseFloat(c.fontSize),fontDoubled:Math.abs(parseFloat(c.fontSize)-s.font*2)<.02,lineBefore:s.line,lineAfter:c.lineHeight,linePolicy:Number.isFinite(s.pixels)?'finite doubled':'unknown/native normal',finiteLineDoubled:!Number.isFinite(s.pixels)||Math.abs(parseFloat(c.lineHeight)-s.pixels*2)<.02};});
        }""")
        p.locator('#upload-art').scroll_into_view_if_needed();p.locator('#upload-art').focus()
        metrics=p.evaluate(r"""()=>{
          const s=document.querySelector('#detail-art'),b=document.querySelector('#upload-art'),r=document.querySelector('.artwork-control').getBoundingClientRect(),sr=s.getBoundingClientRect(),br=b.getBoundingClientRect(),cs=getComputedStyle(b),ctx=document.createElement('canvas').getContext('2d');ctx.font=cs.fontStyle+' '+cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;const m=ctx.measureText(b.textContent);
          return{viewport:[innerWidth,innerHeight],root:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom,dpr:devicePixelRatio,selectedFilename:s.value,buttonText:b.textContent,selectedFont:getComputedStyle(s).fontSize,buttonFont:cs.fontSize,sameRow:Math.abs(sr.top-br.top)<1&&Math.abs(sr.bottom-br.bottom)<1,rowInsideViewport:r.left>=0&&r.right<=innerWidth,buttonFullyVisible:br.top>=0&&br.bottom<=innerHeight,buttonTextFits:m.width<=br.width-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)-2&&m.actualBoundingBoxAscent+m.actualBoundingBoxDescent<=br.height-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)-2,selectWidth:sr.width,buttonWidth:br.width,controlHeight:br.height};
        }""")
        assert all(x['fontDoubled'] and x['finiteLineDoubled'] for x in audit if x['visible'])
        assert metrics['viewport']==[390,844] and metrics['root']=='16px' and metrics['zoom']=='1' and metrics['dpr']==1
        assert metrics['selectedFilename']=='operator-original-tide.svg'
        assert metrics['sameRow'] and metrics['rowInsideViewport'] and metrics['buttonFullyVisible'] and metrics['buttonTextFits'],metrics
        p.screenshot(path=str(E/'screens'/('svg-control-390-true2x.jpg')),type='jpeg',quality=88,animations='disabled')
        (E/'svg-control-390-true2x.json').write_text(json.dumps({'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'metrics':metrics,'fontLineHeightAudit':audit},ensure_ascii=False,indent=2)+'\n')
        return metrics
    except Exception:
        (E/'svg-text-layout-failure.json').write_text(json.dumps({'traceback':traceback.format_exc()},indent=2)+'\n');raise
    finally:
        if ctx:ctx.close()
        server.shutdown();server.server_close();thread.join(3)
        (E/'svg-text-layout-closure.json').write_text(json.dumps({'ports':{str(p):port(p) for p in [24394,24395,19544]},'contextClosed':True},indent=2)+'\n')
