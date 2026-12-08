#!/usr/bin/env python3
"""Observe real backup messages in three locales through native UI journeys."""
from pathlib import Path
from datetime import datetime, timezone
from contextlib import contextmanager
import argparse, json, os, socket, subprocess, sys, time, traceback
from playwright.sync_api import sync_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
DOC=ROOT/'docs/reviews/v08/locale-copy-230'
ART=ROOT/'.artifacts/locale-copy-230'
EV=ROOT/'evidence/v08/locale-copy-230'
ACTUAL=Path('/home/nvidia/ping/training-atlas')
STARTER=ROOT/'docs/reviews/v08/atlas-evolution-185/start-neutral-runtime.py'
CHROME=Path('/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome')
NODE=Path('/home/nvidia/.nvm/versions/node/v24.15.0/bin/node')
FIXTURE=ROOT/'evidence/v08/atlas-cold-205/native/clean-authored-full.atlas'
sys.path.insert(0,str(ROOT/'docs/reviews/v08/atlas-draft-225'))
from replay_support import unpack_native
parser=argparse.ArgumentParser()
parser.add_argument('--attempt',required=True)
args=parser.parse_args()
assert args.attempt.replace('-','').isalnum()
OUT=EV/'ui'/args.attempt
WORK=ART/'ui'/args.attempt
assert not OUT.exists() and not WORK.exists()
OUT.mkdir(parents=True);WORK.mkdir(parents=True)
messages={r['locale']:r for r in json.loads((EV/'actual-message-values.json').read_text())['reports']}
env=os.environ.copy();env['PATH']=str(NODE.parent)+':'+env.get('PATH','')
results=[]
def dump(path,value):
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
def emit(kind,**values):
    item={'at':datetime.now(timezone.utc).isoformat(),'event':kind,**values}
    with (OUT/'receipts.jsonl').open('a') as f:f.write(json.dumps(item,ensure_ascii=False)+'\n')
    print(json.dumps(item,ensure_ascii=False),flush=True)
def open_port(port):
    with socket.socket() as s:
        s.settimeout(.1);return s.connect_ex(('127.0.0.1',port))==0
def wait_port(port,proc):
    for _ in range(200):
        if open_port(port):return
        if proc.poll() is not None:raise RuntimeError('Owned process ended before opening port')
        time.sleep(.1)
    raise RuntimeError('Owned port did not open')
@contextmanager
def session(name,dist,locale):
    work=WORK/name;ev=OUT/name;work.mkdir();ev.mkdir()
    state=work/'state';profile=work/'profile'
    port,cdp=24650,24750
    assert not open_port(port) and not open_port(cdp)
    supervisor=chrome=browser=pw=None
    runtime_log=(ev/'runtime.log').open('w');chrome_log=(ev/'chrome.log').open('w')
    errors=[]
    try:
        supervisor=subprocess.Popen([sys.executable,str(STARTER),'--dist',str(dist),'--state',str(state),'--port',str(port),'--backend-root',str(ACTUAL)],cwd=ROOT,env=env,stdout=runtime_log,stderr=subprocess.STDOUT)
        wait_port(port,supervisor)
        chrome=subprocess.Popen([str(CHROME),'--headless=new','--no-sandbox','--disable-dev-shm-usage','--no-first-run','--no-default-browser-check','--remote-debugging-port='+str(cdp),'--user-data-dir='+str(profile),'--window-size=1440,900','about:blank'],cwd=ROOT,env=env,stdout=chrome_log,stderr=subprocess.STDOUT)
        wait_port(cdp,chrome)
        pw=sync_playwright().start()
        browser=pw.chromium.connect_over_cdp('http://127.0.0.1:'+str(cdp))
        context=browser.contexts[0];context.set_default_timeout(20000)
        page=context.pages[0];page.set_viewport_size({'width':1440,'height':900})
        page.on('pageerror',lambda error:errors.append(str(error)))
        origin='http://127.0.0.1:'+str(port)
        page.goto(origin+'/',wait_until='domcontentloaded')
        page.get_by_role('combobox').select_option(locale)
        page.locator('input[name=name]').fill('locale230-'+name+'-'+args.attempt)
        secret=json.loads((state/'access-private.json').read_text())['accessCode']
        page.locator('input[name=secret]').fill(secret)
        page.get_by_role('button',name=messages[locale]['labels']['signin'],exact=True).click()
        page.locator('.sidebar').wait_for()
        emit('session-start',name=name,locale=locale,dist=str(dist),port=port,cdpPort=cdp,profile=str(profile),state=str(state))
        yield page,origin,ev,errors
    finally:
        if browser is not None:
            try:browser.close()
            except Exception:pass
        if pw is not None:pw.stop()
        for proc in (chrome,supervisor):
            if proc is not None:
                if proc.poll() is None:proc.terminate()
                proc.wait(timeout=20)
        runtime_log.close();chrome_log.close()
        closed=not open_port(port) and not open_port(cdp)
        emit('session-closed',name=name,wholeChromeClosed=closed,runtimeClosed=closed,pageErrors=errors)
        assert closed
def data_page(page,origin):
    page.goto(origin+'/#/settings/data',wait_until='domcontentloaded')
    page.locator('.backup-bundles').wait_for()
def choose(page,locale,native):
    labels=messages[locale]['labels']
    page.locator('.backup-bundles details').filter(has=page.locator('input[type=file]')).locator('summary').first.click()
    page.locator('.backup-bundles input[type=file]').set_input_files(str(native))
    page.get_by_role('button',name=labels['confirm'],exact=True).wait_for()
def restore(page,locale,native):
    choose(page,locale,native)
    page.get_by_role('button',name=messages[locale]['labels']['confirm'],exact=True).click()
    page.locator('.backup-restore-result [role=status]').wait_for(timeout=45000)
def capture(page,ev,name):
    page.set_viewport_size({'width':320,'height':700})
    panel=page.locator('.backup-bundles');panel.scroll_into_view_if_needed()
    page.evaluate('() => document.fonts.ready')
    page.screenshot(path=str(ev/(name+'.png')),full_page=False)
    observation=page.evaluate("""() => ({language:document.documentElement.lang,viewport:{width:innerWidth,height:innerHeight},scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,text:document.querySelector('.backup-bundles').innerText,html:document.querySelector('.backup-bundles').outerHTML})""")
    dump(ev/(name+'.json'),observation)
    return observation
try:
    natives={'en':FIXTURE}
    for locale in ('zh-TW','ja'):
        with session('prepare-'+locale,ART/'dist',locale) as (page,origin,ev,errors):
            data_page(page,origin);restore(page,locale,FIXTURE)
            page.goto(origin+'/#/settings/preferences',wait_until='domcontentloaded')
            language=page.locator('select[name=locale]');language.wait_for();language.select_option(locale)
            form=page.locator('form').filter(has=page.locator('select[name=locale]'))
            form.locator('button[type=submit]').click()
            page.wait_for_function('(locale)=>document.documentElement.lang===locale',arg=locale)
            page.wait_for_function("() => !document.querySelector('select[name=locale]').closest('form').querySelector('button[type=submit]').disabled")
            data_page(page,origin)
            with page.expect_download() as download:
                page.get_by_role('button',name=messages[locale]['labels']['create'],exact=True).click()
            native=ev/'locale-native.atlas';download.value.save_as(str(native))
            bundle=unpack_native(native)
            prefs=[x['value']['data'] for x in bundle['records'] if x.get('type')=='record' and x['value'].get('kind')=='preferences' and x['value'].get('data',{}).get('key')=='display']
            assert prefs and prefs[-1]['locale']==locale
            assert bundle['manifest']['recordCount']==91
            assert sum(x['type']=='media' for x in bundle['manifest']['entries'])==3
            natives[locale]=native
            emit('locale-native-created-by-ui',locale=locale,path=str(native),recordCount=91,mediaCount=3,displayPreferences=prefs,originalFixtureUnchanged=True)
            assert not errors
    for variant,dist in (('before',ROOT/'.artifacts/atlas-draft-225/candidate-dist'),('candidate',ART/'dist')):
        for locale in ('zh-TW','en','ja'):
            result={'variant':variant,'locale':locale,'complete':False,'nativeInput':str(natives[locale])}
            with session(variant+'-'+locale,dist,locale) as (page,origin,ev,errors):
                labels=messages[locale]['labels']
                data_page(page,origin)
                result['empty']=capture(page,ev,'empty')
                assert page.get_by_role('button',name=labels['create'],exact=True).is_enabled()
                page.locator('.backup-bundles details').filter(has=page.locator('input[type=file]')).locator('summary').first.click()
                page.locator('.backup-bundles input[type=file]').set_input_files({'name':'invalid.atlas','mimeType':'application/octet-stream','buffer':b'This is not an Atlas backup.'})
                alert=page.locator('.backup-bundles [role=alert]');alert.wait_for()
                result['error']=alert.inner_text()
                result['localizedError']=result['error']==messages[locale]['invalidError']['message']
                capture(page,ev,'invalid')
                page.locator('.backup-bundles input[type=file]').set_input_files(str(natives[locale]))
                page.get_by_role('button',name=labels['confirm'],exact=True).wait_for()
                result['preview']=capture(page,ev,'preview')
                page.get_by_role('button',name=labels['confirm'],exact=True).click()
                status=page.locator('.backup-restore-result [role=status]')
                status.wait_for(timeout=45000)
                result['restored']=status.inner_text()
                result['completeMessageExact']=result['restored']==messages[locale]['values']['multiple']
                result['completion']=capture(page,ev,'completed')
                result['pageErrors']=errors
                result['complete']=not errors and result['completion']['language']==locale
                if variant=='candidate':
                    assert result['localizedError'] and result['completeMessageExact']
                    assert result['completion']['scrollWidth']<=result['completion']['clientWidth']
                dump(ev/'result.json',result)
                results.append(result)
                emit('locale-observed',variant=variant,locale=locale,complete=result['complete'],localizedError=result['localizedError'],completeMessageExact=result['completeMessageExact'],restored=result['restored'],error=result['error'])
    complete=len(results)==6 and all(r['complete'] for r in results)
    dump(OUT/'result.json',{'complete':complete,'results':results})
    print('LOCALE230_UI '+json.dumps({'complete':complete,'result':str(OUT/'result.json')}),flush=True)
    raise SystemExit(0 if complete else 1)
except Exception as failure:
    dump(OUT/'failure.json',{'error':str(failure),'traceback':traceback.format_exc(),'completedResults':results})
    raise
