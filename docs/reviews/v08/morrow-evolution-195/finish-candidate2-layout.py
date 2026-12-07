#!/usr/bin/env python3
"""Finish only candidate2's interrupted control measurement; retain the complete original native run and failure."""
def run(pw):
    from pathlib import Path
    import json,socket,http.server,threading,datetime,subprocess,traceback
    from playwright.sync_api import expect
    R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/morrow-evolution-195';W=R/'.artifacts/morrow-evolution-195'
    plan=json.loads((E/'prepared-source.json').read_text())
    for f,body in plan['candidate'].items():assert (R/'docs/studies/morrow-press/refinement-2'/f).read_text()==body,f
    comparisons=[]
    for p in sorted((E/'native').glob('qualified-*-comparison.json')):
        v=json.loads(p.read_text());assert v['entireObjectEqual'] and all(x['entireOriginalSvgBytesEqual'] for x in v['originalArtwork']),p
        comparisons.append(str(p.relative_to(R)))
    required=['after2-contact-save-reload','fresh2-complete-reload','broken-pending-explicit-repair-save-reload','broken-reload-explicit-repair-save-reload']
    for name in required:
        p=E/'native'/('qualified-'+name+'-comparison.json');v=json.loads(p.read_text());assert v['entireExportBytesEqual'],p
    failure=json.loads((E/'failure-qualified.json').read_text())
    assert "could not convert string to float: 'normal'" in failure['traceback']
    assert all(not errors for name,errors in failure['pageErrors'].items() if name!='before1')
    def port(p):
        with socket.socket() as s:s.settimeout(.15);return s.connect_ex(('127.0.0.1',p))==0
    assert not port(24395) and port(19544)
    contexts=[];server=None;thread=None;errors=[];log=(E/'layout-resume-server.log').open('a')
    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self,*a,**kw):super().__init__(*a,directory=str(R/'docs'),**kw)
        def log_message(self,fmt,*args):log.write(fmt%args+'\n');log.flush()
    enlargement=r"""() => {
      const originals=[...document.querySelectorAll('*')].filter(n=>n instanceof HTMLElement&&n!==document.documentElement).map((n,i)=>{const c=getComputedStyle(n);return{n,i,font:parseFloat(c.fontSize),line:c.lineHeight,linePx:parseFloat(c.lineHeight)};});
      const style=document.createElement('style');style.id='text195-resume';
      style.textContent=originals.map(o=>{o.n.dataset.text195=String(o.i);return '[data-text195="'+o.i+'"]{font-size:'+o.font*2+'px!important;'+(Number.isFinite(o.linePx)?'line-height:'+o.linePx*2+'px!important;':'')+'}';}).join('\n');
      document.head.append(style);
      return originals.map(o=>{const c=getComputedStyle(o.n),r=o.n.getBoundingClientRect();return{id:o.n.id,tag:o.n.tagName,visible:r.width>0&&r.height>0,fontBefore:o.font,fontAfter:parseFloat(c.fontSize),fontDoubled:Math.abs(parseFloat(c.fontSize)-o.font*2)<.02,lineBefore:o.line,lineAfter:c.lineHeight,lineHeightPolicy:Number.isFinite(o.linePx)?'finite doubled':'unknown/native normal',finiteLineDoubled:!Number.isFinite(o.linePx)||Math.abs(parseFloat(c.lineHeight)-o.linePx*2)<.02};});
    }"""
    measure=r"""() => ({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,root:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom,sidebar:document.querySelector('.sidebar').getBoundingClientRect().width,controls:['search','filter'].map(id=>{
      const n=document.getElementById(id),c=getComputedStyle(n),r=n.getBoundingClientRect(),ctx=document.createElement('canvas').getContext('2d');
      ctx.font=c.fontStyle+' '+c.fontWeight+' '+c.fontSize+' '+c.fontFamily;
      const text=n.tagName==='SELECT'?n.selectedOptions[0].label:(n.value||n.placeholder),m=ctx.measureText(text);
      const available=r.height-parseFloat(c.paddingTop)-parseFloat(c.paddingBottom)-parseFloat(c.borderTopWidth)-parseFloat(c.borderBottomWidth);
      return{id,text,height:r.height,font:parseFloat(c.fontSize),lineHeight:c.lineHeight,lineHeightPolicy:Number.isFinite(parseFloat(c.lineHeight))?'finite numeric':'unknown/native normal',availableTextHeight:available,glyphInkHeight:m.actualBoundingBoxAscent+m.actualBoundingBoxDescent,glyphInkFits:available+1>=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent};
    })})"""
    results=[]
    try:
        server=http.server.ThreadingHTTPServer(('127.0.0.1',24395),Handler);thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
        for version in [1,2]:
            profile=W/'profiles'/('qualified-text'+str(version));assert profile.exists()
            c=pw.chromium.launch_persistent_context(str(profile),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':1440,'height':1000},args=['--no-sandbox','--disable-dev-shm-usage'])
            contexts.append(c);p=c.pages[0];p.on('pageerror',lambda e:errors.append(str(e)))
            p.goto('http://127.0.0.1:24395/studies/morrow-press/refinement-'+str(version)+'/',wait_until='networkidle')
            expect(p.locator('#notes')).to_have_value(json.loads((E/'fixtures/native-saved-and-pending.json').read_text())['drafts']['LF-2601']['notes'])
            normal=p.evaluate(measure);audit=p.evaluate(enlargement);large=p.evaluate(measure)
            assert large['root']=='16px' and large['zoom']=='1' and large['width']==1440 and large['height']==1000 and large['dpr']==1 and large['sidebar']==240
            assert all(a['fontDoubled'] and a['finiteLineDoubled'] for a in audit if a['visible'])
            p.screenshot(path=str(E/'screens'/('layout-resume-text'+str(version)+'-true2x.jpg')),type='jpeg',quality=88,animations='disabled')
            if version==2:
                for control in large['controls']:
                    assert control['glyphInkFits'],control
                    if control['lineHeightPolicy']=='finite numeric':assert control['availableTextHeight']+1>=float(control['lineHeight'].removesuffix('px')),control
            (E/'visual'/('layout-resume-text'+str(version)+'-font-lineheight.json')).write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n')
            results.append({'version':version,'normal':normal,'true2x':large})
            c.close();contexts.remove(c)
        assert not errors
        (E/'visual/layout-resume-controls.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
        report={'completedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'candidate':2,'sourceImmutable':True,'nativeComparisonsFromOriginalRun':comparisons,'allOriginalNativeFlowsComplete':True,'exactFirstVersionFailureRetained':True,'bothOriginalBrokenFilesExplicitRepairAndNativeUndoPassed':True,'originalHarnessFailure':'failure-qualified.json: native select lineHeight normal was parsed as float after all native paths passed','layoutContinuationOnly':True,'normalLineHeightReportedAsUnknown':True,'visibleFontsAndFiniteLineHeightsDoubled':True,'root16Zoom1':True,'controlMeasurements':results,'pageErrors':errors}
        (E/'candidate2-verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');return report
    except Exception:
        (E/'layout-resume-failure.json').write_text(json.dumps({'traceback':traceback.format_exc()},indent=2)+'\n');raise
    finally:
        for c in contexts:c.close()
        if server:server.shutdown();server.server_close();thread.join(3)
        log.close()
        (E/'layout-resume-closure.json').write_text(json.dumps({'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'ports':{str(p):port(p) for p in [24394,24395,19544]},'contextsClosed':True},indent=2)+'\n')
