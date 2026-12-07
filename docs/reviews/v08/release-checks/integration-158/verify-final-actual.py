#!/usr/bin/env python3
"""Operate the integrated actual frontend with the complete native Kanso150 workspace."""
from pathlib import Path
from datetime import datetime,timezone
import json,os,signal,shutil,socket,subprocess,time,zipfile
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-158'
BASE=R/'evidence/v08/release-checks/integration-158'
E=BASE/'final'
E.mkdir(parents=True,exist_ok=True)
W=R/'.artifacts/release-integration-158'
S=R/'docs/reviews/v08/kanso-evolution-155/scripts'
build=W/'dist-integrated-final'
archive=R/'evidence/v08/kanso-evolution-155/native-original-source-150.zip'
def save(name,value):
    (E/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
assert json.loads((BASE/'actual-checks.json').read_text())['passed']
assert int(subprocess.check_output(['df','-P','/'],text=True).splitlines()[-1].split()[4].rstrip('%'))<80
for port in [24330,24331]:
    with socket.socket() as sock: assert sock.connect_ex(('127.0.0.1',port))!=0
with zipfile.ZipFile(archive) as z:
    native=json.loads(z.read('workspace.json'))
expected=next(n['title'] for n in native['notes'] if n['id']=='3d5e63dd-45b2-45f7-b556-aa7965032e59')
profile=W/'actual-ui-profile'
data=W/'actual-ui-runtime'
assert not profile.exists() and not data.exists()
log=(E/'actual-ui-runtime.log').open('w')
runtime=subprocess.Popen(['node','.artifacts/kanso-cold-135-launcher.mjs',str(build),str(data),'24330'],cwd=R,stdout=log,stderr=subprocess.STDOUT,start_new_session=True)
observations=[];errors=[]
try:
    with sync_playwright() as pw:
        for _ in range(100):
            with socket.socket() as sock: ready=sock.connect_ex(('127.0.0.1',24330))==0
            if ready: break
            assert runtime.poll() is None
            time.sleep(.1)
        assert ready
        context=pw.chromium.launch_persistent_context(str(profile),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,accept_downloads=True,viewport={'width':1440,'height':960},args=['--no-sandbox'])
        page=context.pages[0] if context.pages else context.new_page()
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.goto('http://127.0.0.1:24330/',wait_until='domcontentloaded')
        page.get_by_role('button',name='設定',exact=True).click()
        page.get_by_role('button',name='匯入檔案',exact=True).click()
        page.locator('input[type=file]').set_input_files(str(archive))
        page.wait_for_selector('.bn-editor')
        page.wait_for_function('(v)=>document.querySelector(".document-title")?.value===v',arg=expected)
        page.keyboard.press('Escape')
        save('actual-native-import',{'archive':str(archive),'notes':len(native['notes']),'notebooks':len(native['notebooks']),'title':page.locator('.document-title').input_value(),'url':page.url})
        def capture(label,width,height,double,menu=None):
            page.set_viewport_size({'width':width,'height':height})
            page.reload(wait_until='domcontentloaded')
            page.wait_for_selector('.bn-editor')
            page.wait_for_timeout(450)
            page.evaluate('document.fonts.ready')
            page.locator('.note-workspace').hover()
            page.mouse.wheel(0,-100000)
            page.mouse.move(0,0)
            page.wait_for_timeout(160)
            if menu=='location':
                page.locator('.mobile-tabs-trigger').click()
            elif menu=='saved':
                page.get_by_role('button',name='已同步',exact=True).click()
                page.locator('.save-status-detail:popover-open').wait_for(state='visible')
            if double: page.evaluate((S/'text200.js').read_text())
            page.wait_for_timeout(250)
            geometry=page.evaluate((S/'geometry.js').read_text())
            save(label+'-geometry',geometry)
            font=None
            if double:
                font=page.evaluate((S/'font-audit.js').read_text())
                save(label+'-font-audit',font)
            notebook=page.locator('.mobile-current-notebook').evaluate('(e)=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return {text:e.textContent,whiteSpace:s.whiteSpace,lineClamp:s.webkitLineClamp,width:r.width,height:r.height,lineHeight:s.lineHeight}}')
            save(label+'-notebook',notebook)
            page.screenshot(path=str(E/(label+'.png')))
            item={'label':label,'viewport':{'width':width,'height':height},'doubleText':double,'locationMenu':menu=='location','savedStateDetail':page.locator('.save-status-detail:popover-open').inner_text() if menu=='saved' else None,'toolbarHeight':geometry['toolbar']['height'],'rootOverflow':geometry['overflow'],'titleExact':page.locator('.document-title').input_value()==expected,'notebook':notebook,'fontMismatches':len(font['mismatches']) if font else None,'fontUncovered':len(font['uncovered']) if font else None}
            observations.append(item)
            save('actual-ui-observations',observations)
            print(json.dumps(item,ensure_ascii=False),flush=True)
            assert item['rootOverflow']==0 and item['titleExact']
            if double: assert not font['mismatches'] and not font['uncovered']
        for width,height in [(1440,960),(390,480),(320,568)]:
            for double in [False,True]:
                capture(f'actual-{width}x{height}-text{2 if double else 1}',width,height,double)
        capture('actual-location-320x568-text2',320,568,True,'location')
        capture('actual-saved-320x568-text2',320,568,True,'saved')
        context.close()
    assert errors==[]
    save('actual-ui-verification',{'at':datetime.now(timezone.utc).isoformat(),'passed':True,'build':str(build),'completeNativeArchive':str(archive),'observations':observations,'pageerrors':errors})
finally:
    if runtime.poll() is None:
        os.killpg(runtime.pid,signal.SIGTERM)
        try: runtime.wait(timeout=10)
        except subprocess.TimeoutExpired:
            os.killpg(runtime.pid,signal.SIGKILL);runtime.wait(timeout=5)
    log.close()
    ports={}
    for port in [24330,24331]:
        with socket.socket() as sock: ports[str(port)]=sock.connect_ex(('127.0.0.1',port))
    save('actual-ui-cleanup',{'runtimePid':runtime.pid,'runtimeExit':runtime.returncode,'portsConnectEx':ports,'profileRemoved':False})
    if all(v!=0 for v in ports.values()):
        for p in [profile,data]:
            if p.exists():shutil.rmtree(p)
        save('actual-ui-cleanup',{'runtimePid':runtime.pid,'runtimeExit':runtime.returncode,'portsConnectEx':ports,'profileRemoved':True})
print('ACTUAL158_UI_COMPLETE',len(observations),flush=True)
