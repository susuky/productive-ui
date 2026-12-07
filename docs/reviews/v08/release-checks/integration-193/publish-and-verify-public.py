#!/usr/bin/env python3
"""Publish only the MANRI gallery tile and run focused public checks after the actual native frames are inspected."""
def run(pw, attempt='qualified'):
    import json,re,os,subprocess,threading,http.server,socket,difflib,shutil,datetime,traceback
    from pathlib import Path
    from urllib.parse import urlparse,unquote
    from PIL import Image
    from playwright.sync_api import expect
    R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-193';E=R/'evidence/v08/release-checks/integration-193';W=R/'.artifacts/release-integration-193'
    native=json.loads((E/'native'/('verification-'+attempt+'.json')).read_text())
    assert native['completeOriginalWorkloadExact'] and native['wholeChromeServerOffCanonicalColdReplay']
    prefix='canonical19-182-'+attempt
    source=E/'screens'/(prefix+'-hero-desktop.jpg')
    with Image.open(source) as im:assert im.size==(1440,1000)
    assert (D/'screen-view-ledger.md').exists(),'Inspect canonical frames and record actual screen views first.'
    gallery='docs/work/index.html'
    old=(R/gallery).read_text()
    match=re.search(r'<article class="work-card" data-category="creative" data-search="慢日 manri[\s\S]*?</article>',old)
    assert match and match.group(0).count('assets/manri18.jpg')==1
    old_tile=match.group(0)
    new_tile=old_tile.replace('assets/manri18.jpg','assets/manri19.jpg').replace('width="1440" height="900"','width="1440" height="1000"').replace('慢日 pairs a natural studio portrait with its restrained Tainan identity','慢日 MANRI pairs a Tainan family scene with a portrait maker and native reference-image inquiry')
    revised=old[:match.start()]+new_tile+old[match.end():]
    assert revised.replace(new_tile,old_tile,1)==old
    assert 'assets/stillwork52.jpg' in revised and 'assets/bookshop16.jpg' in revised
    assert not (E/'source-before'/gallery).exists(),'Gallery already published; inspect saved proof.'
    imagepath=R/'docs/work/assets/manri19.jpg'
    assert not imagepath.exists(),'Do not replace an existing representative image.'
    pre=E/'source-before'/gallery;pre.parent.mkdir(parents=True,exist_ok=True);pre.write_text(old)
    assert (R/gallery).read_text()==old
    imagepath.write_bytes(source.read_bytes());(R/gallery).write_text(revised)
    post=E/'source-after'/gallery;post.parent.mkdir(parents=True,exist_ok=True);post.write_text(revised)
    (D/'gallery.patch').write_text(''.join(difflib.unified_diff(old.splitlines(True),revised.splitlines(True),fromfile='before/'+gallery,tofile='after/'+gallery)))
    (E/'gallery-source.json').write_text(json.dumps({'source':str(source.relative_to(R)),'published':'docs/work/assets/manri19.jpg','width':1440,'height':1000,'entireScreenshotBytesEqual':source.read_bytes()==imagepath.read_bytes(),'capturedCanonicalNativeInput':True,'onlyManriTileChanged':True},ensure_ascii=False,indent=2)+'\n')
    # Focused links: newly changed text, canonical root source, and current gallery assets.
    plan=json.loads((E/'prepared-inputs.json').read_text())
    links=[]
    def local_target(path,url):
        u=urlparse(url)
        if u.scheme in ['mailto','tel','data','javascript']:return None
        if u.netloc:
            prefix='https://github.com/susuky/productive-ui/blob/main/'
            if url.startswith(prefix):return R/unquote(url[len(prefix):].split('#',1)[0])
            return None
        if not u.path:return None
        return (R/path).parent/unquote(u.path)
    for op in plan['edits']:
        for url in re.findall(r'(?:href="|]\()([^")\s]+)',op['new']):
            target=local_target(op['path'],url)
            if target is not None:
                assert target.exists(),(op['path'],url,str(target))
                links.append({'source':op['path'],'url':url,'exists':True})
    for path in ['docs/studies/plain-brief-photography/index.html',gallery]:
        txt=(R/path).read_text()
        for url in re.findall(r'(?:href|src)="([^"]+)"',txt):
            target=local_target(path,url)
            if target is not None:
                assert target.exists(),(path,url,str(target))
                links.append({'source':path,'url':url,'exists':True})
    sw=(R/'docs/studies/plain-brief-photography/sw.js').read_text()
    files=json.loads(re.search(r'const FILES=(.*);',sw).group(1))
    for url in files:
        target=local_target('docs/studies/plain-brief-photography/sw.js',url)
        assert target.exists(),url
        links.append({'source':'canonical sw.js FILES','url':url,'exists':True})
    (E/'focused-links.json').write_text(json.dumps(links,ensure_ascii=False,indent=2)+'\n')
    controls={}
    for f in ['owner-config.js','credits.html','offline.js','style.css']:
        p='docs/studies/plain-brief-photography/'+f
        controls[p]=(R/p).read_text()==plan['baseline'][p];assert controls[p],p
    for p in ['docs/compare/index.html','docs/evidence/index.html']:
        txt=(R/p).read_text()
        assert '<strong>Stillwork 52, Book 16 and MANRI 19</strong>' in txt
        for label,score in [('Stillwork 51','90'),('頁邊 14','87'),('MANRI 17','86')]:
            assert re.search(re.escape(label)+r' · cold 180</a></th><td>'+score+'/100',txt),(p,label,score)
        for data in re.findall(r'<script type="application/ld\+json">(.*?)</script>',txt,re.S):json.loads(data)
    (E/'focused-metadata-history.json').write_text(json.dumps({'canonicalPreservedFiles':controls,'jsonLdParses':True,'cold180VersionScoreRowsRetained':True,'noNewIndependentGrade':True},ensure_ascii=False,indent=2)+'\n')
    server=None;thread=None;ctx=None;errors=[]
    log=(E/'public-server.log').open('a')
    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self,*a,**kw):super().__init__(*a,directory=str(R/'docs'),**kw)
        def log_message(self,fmt,*args):log.write(fmt%args+'\n');log.flush()
    def port(p):
        with socket.socket() as s:s.settimeout(.15);return s.connect_ex(('127.0.0.1',p))==0
    proof=[]
    try:
        assert not port(24395) and port(19544)
        server=http.server.ThreadingHTTPServer(('127.0.0.1',24395),Handler)
        thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
        profile=W/'profiles'/('public-'+attempt)
        assert not profile.exists()
        ctx=pw.chromium.launch_persistent_context(str(profile),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':1440,'height':1000},args=['--no-sandbox','--disable-dev-shm-usage'])
        page=ctx.pages[0];page.on('pageerror',lambda e:errors.append(str(e)))
        for name in ['work','compare','evidence']:
            response=page.goto('http://127.0.0.1:24395/'+name+'/',wait_until='networkidle')
            assert response.status==200
            page.evaluate('document.fonts.ready')
            if name=='work':
                tile=page.locator('.work-card[data-category="creative"]').filter(has=page.locator('img[src="assets/manri19.jpg"]'))
                expect(tile).to_have_count(1)
                image=tile.locator('img');image.scroll_into_view_if_needed();image.evaluate('(im)=>im.decode()')
                dims=image.evaluate('(im)=>({w:im.naturalWidth,h:im.naturalHeight,src:im.getAttribute("src")})')
                assert dims=={'w':1440,'h':1000,'src':'assets/manri19.jpg'}
                page.evaluate('window.scrollTo(0,0)')
                page.screenshot(path=str(E/'screens/public-work-desktop.jpg'),type='jpeg',quality=88,animations='disabled')
                page.set_viewport_size({'width':390,'height':844});tile.scroll_into_view_if_needed()
                page.screenshot(path=str(E/'screens/public-work-manri-phone.jpg'),type='jpeg',quality=88,animations='disabled')
                page.set_viewport_size({'width':1440,'height':1000})
            else:
                section=page.locator('#current-products')
                expect(section).to_contain_text('Stillwork 52, Book 16 and MANRI 19')
                section.screenshot(path=str(E/'screens'/('public-'+name+'-current-products.jpg')),type='jpeg',quality=88,animations='disabled')
            proof.append({'path':'docs/'+name+'/index.html','httpStatus':response.status,'actualBrowserChecked':True})
        assert not errors,errors
        (E/'public-browser.json').write_text(json.dumps({'checks':proof,'pageErrors':errors,'observedAt':datetime.datetime.now(datetime.timezone.utc).isoformat()},ensure_ascii=False,indent=2)+'\n')
        return {'galleryPublished':True,'focusedLocalLinks':len(links),'metadataAndHistoricalRows':True,'publicBrowserChecks':proof,'pageErrors':errors}
    except Exception:
        (E/'public-failure.json').write_text(json.dumps({'traceback':traceback.format_exc(),'pageErrors':errors},ensure_ascii=False,indent=2)+'\n')
        raise
    finally:
        if ctx:ctx.close()
        if server:server.shutdown();server.server_close();thread.join(3)
        log.close()
        (E/'public-runtime-closure.json').write_text(json.dumps({'ports':{str(p):port(p) for p in [24394,24395,19544]},'contextClosed':True},indent=2)+'\n')
