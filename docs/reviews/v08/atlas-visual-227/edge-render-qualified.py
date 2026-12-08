#!/usr/bin/env python3
"""Render the supplied Atlas dist with qualified native controls and true Chrome zoom."""
from pathlib import Path
from datetime import datetime, timezone
import argparse, base64, importlib.util, json, os, socket, subprocess, sys, time, traceback
from playwright.sync_api import sync_playwright

ROOT = Path('/home/nvidia/ping/productive-ui')
ACTUAL = Path('/home/nvidia/ping/training-atlas')
DOC = ROOT / 'docs/reviews/v08/atlas-visual-227'
ART = ROOT / '.artifacts/atlas-visual-227'
EVIDENCE = ROOT / 'evidence/v08/atlas-visual-227'
FIXTURE = ROOT / 'evidence/v08/atlas-cold-205/native/clean-authored-full.atlas'
STARTER = ROOT / 'docs/reviews/v08/atlas-evolution-185/start-neutral-runtime.py'
NODE = Path('/home/nvidia/.nvm/versions/node/v24.15.0/bin/node')
CHROME = Path('/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome')
PORT, CDP_PORT = 24644, 24744

sys.path.insert(0, str(ROOT / 'docs/reviews/v08/atlas-draft-225'))
from replay_support import unpack_native
sys.path.pop(0)
spec = importlib.util.spec_from_file_location('atlas227_native_zoom', DOC / 'chrome_zoom_qualified.py')
zoom = importlib.util.module_from_spec(spec)
spec.loader.exec_module(zoom)

parser = argparse.ArgumentParser()
parser.add_argument('--attempt', required=True)
parser.add_argument('--dist', required=True, type=Path)
args = parser.parse_args()
DIST = args.dist.resolve()
assert args.attempt.replace('-', '').replace('_', '').isalnum()
art = ART / 'runs' / args.attempt
ev = EVIDENCE / 'runs' / args.attempt
assert not art.exists() and not ev.exists(), 'Use a fresh attempt.'
assert DIST.is_dir() and FIXTURE.is_file()
art.mkdir(parents=True)
ev.mkdir(parents=True)
(ev / 'screens').mkdir()
(ev / 'html').mkdir()
state, profile = art / 'state', art / 'profile'
origin = 'http://127.0.0.1:' + str(PORT)
env = os.environ.copy()
env['PATH'] = str(NODE.parent) + ':' + env.get('PATH', '')
bundle = unpack_native(FIXTURE)
native_count = bundle['manifest']['recordCount']
media_count = sum(entry['type'] == 'media' for entry in bundle['manifest']['entries'])
layout_preferences = [frame['value']['data'] for frame in bundle['records']
    if frame.get('type') == 'record' and frame['value'].get('kind') == 'preferences'
    and not frame['value'].get('deletedAt')
    and frame['value'].get('data', {}).get('key') == 'overview_layout']
result = {'attempt':args.attempt, 'dist':str(DIST), 'rebuilt':False,
          'fixture':str(FIXTURE), 'nativeRecordCount':native_count,
          'nativeMediaCount':media_count, 'overviewLayoutPreferences':layout_preferences,
          'preferencesReset':False, 'cases':[], 'pageErrors':[], 'complete':False}

def dump(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')

def event(kind, **data):
    item = {'at':datetime.now(timezone.utc).isoformat(), 'event':kind, **data}
    with (ev / 'receipts.jsonl').open('a') as stream:
        stream.write(json.dumps(item, ensure_ascii=False) + '\n')
    print(json.dumps(item, ensure_ascii=False), flush=True)

def port_open(port):
    with socket.socket() as sock:
        sock.settimeout(.15)
        return sock.connect_ex(('127.0.0.1', port)) == 0

def wait_port(port, process):
    for _ in range(200):
        if port_open(port):
            return
        if process.poll() is not None:
            raise RuntimeError('Owned process ended before listening on ' + str(port))
        time.sleep(.1)
    raise RuntimeError('Owned port did not open: ' + str(port))

def settle(page):
    page.evaluate('() => document.fonts.ready')
    page.evaluate('() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))')

def observe(page):
    return page.evaluate("""() => {
      const bounds = e => {const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}};
      const style = selector => {const e=document.querySelector(selector);if(!e)return null;const s=getComputedStyle(e);return {text:e.textContent,fontFamily:s.fontFamily,fontSize:s.fontSize,lineHeight:s.lineHeight,bounds:bounds(e)}};
      return {
        url:location.href, viewport:{width:innerWidth,height:innerHeight},devicePixelRatio,
        scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,
        language:document.documentElement.lang,appearance:{...document.documentElement.dataset},
        selectedNavigation:[...document.querySelectorAll('[aria-current=page]')].map(e=>({text:e.textContent,href:e.getAttribute('href')})),
        content:document.querySelector('.main-content')?.innerText,
        type:{heading:style('.today-heading h1'),workout:style('.today-workout h2'),value:style('.progress-value'),editor:style('.compact-session-top h1')},
        blocks:[...document.querySelectorAll('[data-overview-block]')].map(e=>({id:e.dataset.overviewBlock,width:e.dataset.width,bounds:bounds(e)})),
        controls:[...document.querySelectorAll('.today-overview button,.today-overview a,.today-overview summary,.workout-editor button,.workout-editor input,.workout-editor select')].filter(e=>e.getClientRects().length).map(e=>({tag:e.tagName,label:e.getAttribute('aria-label')||e.textContent||e.name,bounds:bounds(e),disabled:e.disabled||false}))
      };
    }""")


def capture(name, native=False):
    settle(page)
    if native:
        session = context.new_cdp_session(page)
        try:
            shot = session.send('Page.captureScreenshot', {'format':'png', 'fromSurface':True, 'captureBeyondViewport':False})
            (ev / 'screens' / (name + '.png')).write_bytes(base64.b64decode(shot['data']))
        finally:
            session.detach()
    else:
        page.screenshot(path=str(ev / 'screens' / (name + '.png')), full_page=False)
        page.screenshot(path=str(ev / 'screens' / (name + '-full.png')), full_page=True)
    observed = observe(page)
    dump(ev / 'screens' / (name + '.json'), observed)
    fragments = page.evaluate("""() => ['.sidebar','.mobile-nav','.today-overview','.workout-editor'].map(s=>document.querySelector(s)?.outerHTML||'').join(String.fromCharCode(10))""")
    (ev / 'html' / (name + '.html')).write_text('<!doctype html><meta charset="utf-8"><title>Observed Atlas regions</title>\n' + fragments)
    event('captured', name=name, nativeBrowserCapture=native, viewport=observed['viewport'],
          devicePixelRatio=observed['devicePixelRatio'], scrollWidth=observed['scrollWidth'],
          clientWidth=observed['clientWidth'])
    return observed

def routes():
    return page.locator('.today-overview a').evaluate_all("(els) => els.map(e=>e.getAttribute('href')).sort()")

def entry_inventory():
    return page.locator('.today-overview a,.today-overview button,.today-overview summary').evaluate_all("""els => els.filter(e=>e.getClientRects().length).map(e=>({
      tag:e.tagName,href:e.getAttribute('href'),
      label:(e.getAttribute('aria-label')||e.textContent||'').replace(/\\s+/g,' ').trim()
    })).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)))""")

def mobile_navigation():
    return page.locator('.mobile-nav a,.mobile-nav button').evaluate_all("""els => els.filter(e=>e.getClientRects().length).map(e=>({
      tag:e.tagName,href:e.getAttribute('href'),
      label:(e.getAttribute('aria-label')||e.textContent||'').replace(/\\s+/g,' ').trim()
    }))""")

def enlarged_header_geometry():
    value = page.evaluate("""() => {
      const rect=s=>{const e=document.querySelector(s);const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom}};
      const base='.today-workout-heading';
      return {identity:rect(base+' .today-workout-identity'),progress:rect(base+' .today-workout-progress'),route:rect(base+' > a')};
    }""")
    assert value['progress']['y'] >= max(value['identity']['bottom'],value['route']['bottom']) - 1, 'Enlarged header rows overlap: '+repr(value)
    return value

def fresh_today(width=320, height=700):
    page.set_viewport_size({'width':width, 'height':height})
    page.goto(origin + '/#/overview', wait_until='domcontentloaded')
    page.reload(wait_until='domcontentloaded')
    page.locator('.today-workout h2').wait_for()
    page.locator('.overview-exercise-progress').wait_for()
    page.evaluate('scrollTo(0,0)')
    settle(page)

def apply_text_mode(mode):
    if mode == 'root-font-200':
        value = page.evaluate("""() => {
          const before=getComputedStyle(document.documentElement).fontSize;
          document.documentElement.style.setProperty('font-size',parseFloat(before)*2+'px','important');
          return {method:'root font size',before,after:getComputedStyle(document.documentElement).fontSize};
        }""")
    elif mode == 'rendered-font-200':
        value = page.evaluate("""() => {
          const els=[document.body,...document.body.querySelectorAll('*')]
            .filter(e=>e instanceof HTMLElement && !['SCRIPT','STYLE','LINK','META'].includes(e.tagName));
          const sizes=els.map(e=>parseFloat(getComputedStyle(e).fontSize));
          els.forEach((e,i)=>e.style.setProperty('font-size',sizes[i]*2+'px','important'));
          return {method:'each rendered element font size',elements:els.length,
            title:getComputedStyle(document.querySelector('.today-workout h2,.compact-session-top h1')).fontSize};
        }""")
    else:
        return
    page.wait_for_timeout(150)
    event('text-enlarged', mode=mode, **value)

def check_today():
    body = ' '.join(page.locator('.today-overview').inner_text().split())
    expected = ['Cold205 — low-bar squat progression', 'Lower A — leave this plan unfinished',
        'Barbell Squat', 'Farmers Walk', 'Incline Dumbbell Bench Press', '112.5', '18.7',
        '90', '4 training days', '39 sets', 'Mixed C — travel gym, different plates',
        'Upper B — the stable bench setup', 'Lower A — the quiet rack before sunrise']
    missing = [text for text in expected if text not in body]
    assert not missing, 'Missing native UI text: ' + repr(missing)
    assert routes() == original_routes, 'The Today route set changed.'
    assert entry_inventory() == original_inventory, 'A Today control or its label disappeared.'
    if page.evaluate('innerWidth') <= 760 and original_mobile_navigation is not None:
        assert mobile_navigation() == original_mobile_navigation, 'A mobile navigation entry disappeared.'
    assert page.locator('.today-workout-actions .btn.primary').inner_text().strip() == 'Continue workout'
    observed = observe(page)
    assert observed['scrollWidth'] <= observed['clientWidth'] + 1, 'Horizontal overflow.'
    return {'nativeTextPresent':expected, 'routeCount':len(original_routes), 'controlCount':len(original_inventory),
            'mobileNavigation':mobile_navigation(),
            'scrollWidth':observed['scrollWidth'], 'clientWidth':observed['clientWidth']}

def open_disclosure():
    details = page.locator('.today-recorded-sets')
    if details.get_attribute('open') is None:
        details.locator('summary').click()
    assert details.get_attribute('open') is not None
    preview = ' '.join(details.locator('.today-workout-preview').inner_text().split())
    assert all(value in preview for value in ['Barbell Squat','100','5']), preview
    page.evaluate('scrollTo(0,0)')
    return preview

def inspect_editor(mode, native=False):
    page.locator('.today-workout-actions .btn.primary').click()
    page.locator('.workout-editor').wait_for()
    route = page.url
    assert 'session=3a14f43f-c23d-4f4e-99a7-a4d84227c4ed' in route
    if mode in ('root-font-200', 'rendered-font-200'):
        page.reload(wait_until='domcontentloaded')
        page.locator('.workout-editor').wait_for()
        apply_text_mode(mode)
    row = page.locator('.routine-set-table [data-record-status="completed"]').first
    values = {'weight':row.locator('input[name="weight"]').input_value(),
              'reps':row.locator('input[name="reps"]').input_value(),
              'effort':row.locator('select[name="effort"]').input_value()}
    assert values == {'weight':'100','reps':'5','effort':'8'}, values
    assert page.get_by_role('button', name='Complete workout', exact=True).is_visible()
    page.evaluate('scrollTo(0,0)')
    observed = capture(mode + '-active-editor', native=native)
    assert observed['scrollWidth'] <= observed['clientWidth'] + 1, 'Editor horizontal overflow.'
    page.locator('.mobile-nav a[href="#/overview"]').click()
    page.locator('.today-workout h2').wait_for()
    return {'activeEditorUrl':route, 'nativeSetValues':values, 'returnedToToday':True}

def run_case(name, fn):
    item = {'name':name, 'passed':False}
    try:
        item.update(fn())
        item['passed'] = True
    except Exception as error:
        item['failure'] = {'error':str(error), 'traceback':traceback.format_exc()}
        event('case-failed', name=name, error=str(error))
        try:
            capture(name + '-failure', native=name.startswith('chrome'))
        except Exception as capture_error:
            item['captureError'] = str(capture_error)
    result['cases'].append(item)
    dump(ev / 'result.json', result)
    event('case-completed', name=name, passed=item['passed'])

def normal_case():
    global original_mobile_navigation
    fresh_today(1440,900)
    checks = check_today()
    desktop = capture('normal-desktop')
    assert desktop['type']['workout']['fontSize'] == '32px', desktop['type']['workout']
    fresh_today()
    original_mobile_navigation = mobile_navigation()
    checks.update(check_today())
    mobile = capture('normal-320')
    cta = next(control for control in mobile['controls'] if control['label']=='Continue workout')
    assert abs(cta['bounds']['y']-203) <= 1, cta
    assert cta['bounds']['height'] >= 44, cta
    assert mobile['type']['workout']['fontSize'] == '24px', mobile['type']['workout']
    return {**checks, 'desktopWorkout':desktop['type']['workout'],
            'mobileWorkout':mobile['type']['workout'], 'mobilePrimary':cta}

def disclosure_case():
    fresh_today()
    checks = check_today()
    preview = open_disclosure()
    checks.update(preview=preview)
    checks.update(check_today())
    capture('today-320-disclosure-open')
    return checks

def text_case(mode):
    fresh_today()
    apply_text_mode(mode)
    checks = check_today()
    checks['headerGeometry'] = enlarged_header_geometry()
    capture(mode + '-today-320')
    checks['preview'] = open_disclosure()
    checks.update(check_today())
    capture(mode + '-disclosure-open-320')
    page.locator('.today-recorded-sets summary').click()
    checks.update(inspect_editor(mode))
    return checks

def chrome_case():
    fresh_today(1440,900)
    before = page.evaluate('({w:innerWidth,h:innerHeight,dpr:devicePixelRatio})')
    native_zoom = zoom.set_zoom(context, page, 2, diagnostic=lambda data:event('native-zoom-target-observed',**data))
    event('native-chrome-zoom', requested=2, actual=native_zoom, before=before)
    assert native_zoom['value'] == 2, native_zoom
    after = native_zoom['viewport']
    assert abs(after['w'] - before['w']/2) <= 2, (before,after)
    assert abs(after['dpr'] - before['dpr']*2) < .01, (before,after)
    checks = check_today()
    capture('chrome-200-today', native=True)
    checks['preview'] = open_disclosure()
    checks.update(check_today())
    capture('chrome-200-disclosure-open', native=True)
    page.locator('.today-recorded-sets summary').click()
    checks.update(inspect_editor('chrome-200', native=True))
    restored = zoom.set_zoom(context, page, 1, diagnostic=lambda data:event('native-zoom-target-observed',**data))
    assert restored['value'] == 1
    event('native-chrome-zoom-restored', actual=restored)
    return {**checks, 'zoom':native_zoom, 'zoomRestored':restored}

supervisor = chrome = browser = pw = page = context = None
runtime_log = chrome_log = None
original_routes = original_inventory = original_mobile_navigation = None
try:
    assert not port_open(PORT) and not port_open(CDP_PORT), 'Assigned owned port already occupied.'
    runtime_log = (ev / 'runtime-supervisor.log').open('w')
    supervisor = subprocess.Popen([sys.executable,str(STARTER),'--dist',str(DIST),'--state',str(state),
        '--port',str(PORT),'--backend-root',str(ACTUAL)],cwd=ROOT,env=env,stdout=runtime_log,stderr=subprocess.STDOUT)
    wait_port(PORT,supervisor)
    event('runtime-start',supervisorPid=supervisor.pid,port=PORT,state=str(state),dist=str(DIST),rebuilt=False)
    chrome_log = (ev / 'chrome.log').open('w')
    chrome_args = [str(CHROME),'--headless=new','--no-sandbox','--disable-dev-shm-usage',
        '--no-first-run','--no-default-browser-check','--remote-debugging-port='+str(CDP_PORT),
        '--user-data-dir='+str(profile),'--window-size=1440,900']
    chrome_args += zoom.extension_args(art / 'zoom-extension')
    chrome = subprocess.Popen(chrome_args+['about:blank'],cwd=ROOT,env=env,stdout=chrome_log,stderr=subprocess.STDOUT)
    wait_port(CDP_PORT,chrome)
    event('browser-start',browserPid=chrome.pid,cdpPort=CDP_PORT,profile=str(profile),executable=str(CHROME))
    pw = sync_playwright().start()
    browser = pw.chromium.connect_over_cdp('http://127.0.0.1:'+str(CDP_PORT))
    context = browser.contexts[0]
    context.set_default_timeout(20000)
    page = context.pages[0]
    page.set_viewport_size({'width':1440,'height':900})
    page.on('pageerror',lambda error:result['pageErrors'].append(str(error)))
    page.goto(origin+'/',wait_until='domcontentloaded')
    page.get_by_role('combobox').select_option('en')
    secret = json.loads((state/'access-private.json').read_text())['accessCode']
    page.locator('input[name=name]').fill('atlas227-edge-'+args.attempt)
    page.locator('input[name=secret]').fill(secret)
    page.get_by_role('button',name='Sign in',exact=True).click()
    page.locator('.sidebar').wait_for()
    event('native-ui-sign-in',origin=origin)
    page.locator('.sidebar a[href="#/settings/data"]').click()
    page.get_by_role('button',name='Import and backup',exact=True).click()
    page.locator('.backup-bundles').wait_for()
    page.get_by_text('Restore from complete backup',exact=True).click()
    page.locator('.backup-bundles input[type=file]').set_input_files(str(FIXTURE))
    page.get_by_role('button',name='Confirm or resume restore',exact=True).click()
    message = 'Restored '+str(native_count)+(' record' if native_count==1 else ' records')
    if media_count:
        message += ' and '+str(media_count)+(' attachment' if media_count==1 else ' attachments')
    message += '.'
    page.get_by_text(message,exact=True).wait_for(state='visible',timeout=45000)
    event('native-ui-restore-completed',fixture=str(FIXTURE),recordCount=native_count,
          mediaCount=media_count,completionText=message,preferencesReset=False,
          overviewLayoutPresent=bool(layout_preferences))
    page.locator('.sidebar nav a[href="#/overview"]').click()
    page.locator('.today-workout h2').wait_for()
    page.locator('.overview-exercise-progress').wait_for()
    original_routes = routes()
    original_inventory = entry_inventory()
    run_case('normal-desktop-and-320',normal_case)
    run_case('320-disclosure-open',disclosure_case)
    run_case('root-font-200-320',lambda:text_case('root-font-200'))
    run_case('rendered-font-200-320',lambda:text_case('rendered-font-200'))
    run_case('chrome-200',chrome_case)
except Exception as error:
    result['failure'] = {'error':str(error),'traceback':traceback.format_exc()}
    event('runner-failed',error=str(error))
    if page is not None:
        try:
            capture('runner-failure')
        except Exception:
            pass
finally:
    if browser is not None:
        try:
            browser.close()
        except Exception as error:
            result.setdefault('closeErrors',[]).append(str(error))
    if pw is not None:
        pw.stop()
    if chrome is not None:
        if chrome.poll() is None:
            chrome.terminate()
        try:
            code = chrome.wait(timeout=20)
            event('browser-stop',browserPid=chrome.pid,exitCode=code,cdpPort=CDP_PORT,portClosed=not port_open(CDP_PORT))
            if port_open(CDP_PORT):
                result.setdefault('closeErrors',[]).append('Owned CDP port remains open.')
        except Exception as error:
            result.setdefault('closeErrors',[]).append(str(error))
    if chrome_log is not None:
        chrome_log.close()
    if supervisor is not None:
        if supervisor.poll() is None:
            supervisor.terminate()
        try:
            code = supervisor.wait(timeout=20)
            event('runtime-stop',supervisorPid=supervisor.pid,exitCode=code,port=PORT,portClosed=not port_open(PORT))
            if port_open(PORT):
                result.setdefault('closeErrors',[]).append('Owned runtime port remains open.')
        except Exception as error:
            result.setdefault('closeErrors',[]).append(str(error))
    if runtime_log is not None:
        runtime_log.close()
    result['complete'] = len(result['cases'])==5 and all(item['passed'] for item in result['cases']) and not result['pageErrors'] and not result.get('failure') and not result.get('closeErrors')
    dump(ev/'result.json',result)
print('ATLAS227_EDGE '+json.dumps({'complete':result['complete'],'result':str(ev/'result.json')},ensure_ascii=False),flush=True)
raise SystemExit(0 if result['complete'] else 1)
