from pathlib import Path
from datetime import datetime, timezone
import argparse,json,zipfile
from playwright.sync_api import sync_playwright
ROOT=Path.cwd()
DOC=ROOT/'docs/reviews/v08/manri-evolution-69'
EV=ROOT/'evidence/v08/manri-evolution-69'
APP=ROOT/'docs/studies/plain-brief-photography/refinement-5'
ART=ROOT/'.artifacts/manri-evolution-69'
parser=argparse.ArgumentParser();parser.add_argument('--run-label',default='zip-offline-new');args=parser.parse_args()
work=ART/args.run_label
if work.exists():raise RuntimeError('Use a new run label.')
work.mkdir(parents=True)
archive=DOC/'manri-refinement-5-offline.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as z:
    for f in sorted(APP.rglob('*')):
        if f.is_file():z.write(f,'manri-refinement-5/'+str(f.relative_to(APP)))
with zipfile.ZipFile(archive) as z:z.extractall(work/'unpacked')
entry=work/'unpacked/manri-refinement-5/index.html'
native=json.loads((EV/'photography-native-import-continued.json').read_text())
report={'startedAt':datetime.now(timezone.utc).isoformat(),'archive':str(archive.relative_to(ROOT)),'entry':str(entry),'offlineBeforeFirstNavigation':True,'pageErrors':[],'closures':[]}
FIELDS=['service','people','month','date','timing','location','purpose','notes','name','contact']
def snapshot(p):
    return p.evaluate("(keys)=>({native:JSON.parse(localStorage.getItem('manri.inquiry.v1')),fields:Object.fromEntries(keys.map(k=>[k,document.getElementById(k).value])),references:[...document.querySelectorAll('#selected-refs .ref-item img')].map(e=>({src:e.getAttribute('src'),alt:e.alt}))})",FIELDS)
def compare(a,b):
    return [{'path':k,'expected':a.get(k),'actual':b.get(k),'equal':a.get(k)==b.get(k)} for k in sorted(set(a)|set(b))]
def launch(pw):
    c=pw.chromium.launch_persistent_context(str(work/'profile'),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],viewport={'width':1440,'height':1000},permissions=['clipboard-read','clipboard-write'],accept_downloads=True,locale='zh-TW')
    c.set_offline(True);p=c.pages[0];p.on('pageerror',lambda e:report['pageErrors'].append(str(e)));return c,p
def close(c):
    b=c.browser;c.close();report['closures'].append({'browserConnectedAfterClose':b.is_connected()})
c=None
with sync_playwright() as pw:
    try:
        c,p=launch(pw);p.goto(entry.as_uri(),wait_until='load');p.evaluate('document.fonts.ready')
        report['home'] = p.evaluate("()=>({serifLoaded:document.fonts.check('500 24px ManriSerif'),imageWidth:document.querySelector('.hero-photo img').naturalWidth,photoCount:document.querySelectorAll('#gallery .photo-card').length,pageWidth:document.documentElement.scrollWidth})")
        assert report['home']['serifLoaded'] and report['home']['imageWidth']==1400 and report['home']['photoCount']==6
        p.screenshot(path=str(EV/(args.run_label+'-home.jpg')),type='jpeg',quality=85)
        p.locator('.inquiry-link').click();p.locator('#draft-menu > summary').click()
        with p.expect_file_chooser() as picker:p.locator('#import-button').click()
        picker.value.set_files(str(EV/'photography-native-import-continued.json'))
        p.wait_for_function("document.getElementById('export-status').textContent.startsWith('已匯入草稿。')")
        state=snapshot(p);report['import']=state;report['nativeRows']=compare(native,state['native'])
        assert all(x['equal'] or x['path'] in ['updatedAt','savedAt'] for x in report['nativeRows'])
        assert state['fields']=={k:native[k] for k in FIELDS}
        p.locator('#copy-inquiry').click();p.wait_for_function("document.getElementById('copy-status').textContent.includes('已複製完整')")
        copied=p.evaluate('navigator.clipboard.readText()');assert copied==p.locator('#inquiry-text').input_value() and native['notes'] in copied
        (EV/(args.run_label+'-copy.txt')).write_text(copied)
        p.locator('#draft-menu > summary').click()
        with p.expect_download() as pending:p.locator('#download-draft').click()
        target=EV/(args.run_label+'-native.json');pending.value.save_as(str(target))
        downloaded=json.loads(target.read_text());report['downloadRows']=compare(native,downloaded)
        assert all(x['equal'] or x['path'] in ['updatedAt','savedAt'] for x in report['downloadRows'])
        saved=snapshot(p);close(c);c=None
        c,p=launch(pw);p.goto(entry.as_uri()+'#inquiry',wait_until='load');p.evaluate('document.fonts.ready')
        restored=snapshot(p);report['restored']=restored;assert restored['native']==saved['native']
        p.screenshot(path=str(EV/(args.run_label+'-reopened.jpg')),type='jpeg',quality=85)
        assert not report['pageErrors'];report['passed']=True
    except BaseException as error:
        report['passed']=False;report['error']=str(error);raise
    finally:
        if c:close(c)
        report['finishedAt']=datetime.now(timezone.utc).isoformat()
        (EV/(args.run_label+'-report.json')).write_text(json.dumps(report,ensure_ascii=False,indent=2))
        print(json.dumps({'passed':report.get('passed'),'archive':str(archive),'report':str(EV/(args.run_label+'-report.json'))},ensure_ascii=False),flush=True)
