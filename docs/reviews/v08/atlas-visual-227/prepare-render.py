#!/usr/bin/env python3
"""Build and render two isolated Atlas candidates with one unchanged native fixture."""
from pathlib import Path
from datetime import datetime, timezone
import argparse, json, os, shutil, socket, subprocess, sys, time, traceback
from playwright.sync_api import sync_playwright

ROOT = Path('/home/nvidia/ping/productive-ui')
ACTUAL = Path('/home/nvidia/ping/training-atlas')
DOC = ROOT / 'docs/reviews/v08/atlas-visual-227'
ART = ROOT / '.artifacts/atlas-visual-227'
EVIDENCE = ROOT / 'evidence/v08/atlas-visual-227'
BASELINE = ROOT / '.artifacts/atlas-draft-225/candidate-source'
FIXTURE = ROOT / 'evidence/v08/atlas-cold-205/native/clean-authored-full.atlas'
STARTER = ROOT / 'docs/reviews/v08/atlas-evolution-185/start-neutral-runtime.py'
NODE = Path('/home/nvidia/.nvm/versions/node/v24.15.0/bin/node')
CHROME = Path('/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome')

# Reuse the existing reader of Atlas's native format. No new digest is calculated.
sys.path.insert(0, str(ROOT / 'docs/reviews/v08/atlas-draft-225'))
from replay_support import unpack_native
sys.path.pop(0)

parser = argparse.ArgumentParser()
parser.add_argument('--attempt', required=True)
parser.add_argument('--prepare-only', action='store_true')
args = parser.parse_args()
assert args.attempt.replace('-', '').replace('_', '').isalnum()
run_art = ART / 'runs' / args.attempt
run_ev = EVIDENCE / 'runs' / args.attempt
assert not run_art.exists() and not run_ev.exists(), 'Choose a fresh attempt name.'
assert BASELINE.is_dir() and FIXTURE.is_file() and NODE.is_file() and CHROME.is_file()
run_art.mkdir(parents=True)
run_ev.mkdir(parents=True)
env = os.environ.copy()
env['PATH'] = str(NODE.parent) + ':' + env.get('PATH', '')
bundle = unpack_native(FIXTURE)
native_count = bundle['manifest']['recordCount']
media_count = sum(entry['type'] == 'media' for entry in bundle['manifest']['entries'])
layout_preferences = [
    frame['value']['data'] for frame in bundle['records']
    if frame.get('type') == 'record'
    and frame['value'].get('kind') == 'preferences'
    and not frame['value'].get('deletedAt')
    and frame['value'].get('data', {}).get('key') == 'overview_layout'
]
summary = {
    'attempt': args.attempt,
    'fixture': str(FIXTURE),
    'nativeRecordCount': native_count,
    'nativeMediaCount': media_count,
    'overviewLayoutPresent': bool(layout_preferences),
    'overviewLayoutPreferences': layout_preferences,
    'nativeDataReset': False,
    'candidates': [],
}

def stamp():
    return datetime.now(timezone.utc).isoformat()

def dump(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')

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

def event(ev, kind, **data):
    item = {'at': stamp(), 'event': kind, **data}
    with (ev / 'receipts.jsonl').open('a') as stream:
        stream.write(json.dumps(item, ensure_ascii=False) + '\n')
    print(json.dumps(item, ensure_ascii=False), flush=True)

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

def capture(ev, page, name):
    settle(page)
    page.screenshot(path=str(ev / 'screens' / (name + '.png')), full_page=False)
    page.screenshot(path=str(ev / 'screens' / (name + '-full.png')), full_page=True)
    dump(ev / 'screens' / (name + '.json'), observe(page))
    fragments = page.evaluate("""() => ['.sidebar','.mobile-nav','.today-overview','.workout-editor'].map(s=>document.querySelector(s)?.outerHTML||'').join('\\n')""")
    (ev / 'html' / (name + '.html')).write_text('<!doctype html><meta charset="utf-8"><title>Observed Atlas regions</title>\n' + fragments)

def restore_native(ev, page, origin):
    page.goto(origin + '/', wait_until='domcontentloaded')
    page.get_by_role('combobox').select_option('en')
    return page

for index, key in enumerate(('a', 'b')):
    art = run_art / key
    ev = run_ev / key
    art.mkdir()
    ev.mkdir()
    (ev / 'screens').mkdir()
    (ev / 'html').mkdir()
    source = art / 'source'
    dist = art / 'dist'
    state = art / 'state'
    profile = art / 'profile'
    overlay = ART / 'alternatives' / key / 'changed-source'
    port, cdp_port = 24640 + index, 24740 + index
    result = {'candidate': key, 'source': str(source), 'dist': str(dist), 'port': port, 'cdpPort': cdp_port, 'complete': False, 'pageErrors': []}
    supervisor = chrome = browser = pw = page = None
    runtime_log = chrome_log = None
    try:
        assert not port_open(port) and not port_open(cdp_port), 'An assigned owned port is already occupied.'
        shutil.copytree(BASELINE, source, symlinks=True, ignore=shutil.ignore_patterns('node_modules'))
        (source / 'node_modules').symlink_to(ACTUAL / 'node_modules', target_is_directory=True)
        changed = []
        for item in sorted(overlay.rglob('*')):
            if item.is_file():
                relative = item.relative_to(overlay)
                target = source / relative
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(item, target)
                changed.append(str(relative))
        event(ev, 'source-prepared', candidate=key, baseline=str(BASELINE), overlay=str(overlay), source=str(source), changedFiles=changed)
        with (ev / 'build.log').open('w') as log:
            built = subprocess.run([str(NODE), '--experimental-transform-types', str(DOC / 'build-atlas.mjs'), str(source), str(dist)], cwd=source, env=env, stdout=log, stderr=subprocess.STDOUT, timeout=300)
        event(ev, 'build-completed', candidate=key, exitCode=built.returncode, dist=str(dist))
        result['buildExitCode'] = built.returncode
        assert built.returncode == 0, 'Candidate build failed; read its build.log.'
        if args.prepare_only:
            result['complete'] = True
        else:
            runtime_log = (ev / 'runtime-supervisor.log').open('w')
            supervisor = subprocess.Popen([sys.executable, str(STARTER), '--dist', str(dist), '--state', str(state), '--port', str(port), '--backend-root', str(ACTUAL)], cwd=ROOT, env=env, stdout=runtime_log, stderr=subprocess.STDOUT)
            wait_port(port, supervisor)
            event(ev, 'runtime-start', candidate=key, supervisorPid=supervisor.pid, port=port, state=str(state), dist=str(dist))
            chrome_log = (ev / 'chrome.log').open('w')
            chrome = subprocess.Popen([str(CHROME), '--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=' + str(cdp_port), '--user-data-dir=' + str(profile), '--window-size=1440,900', 'about:blank'], cwd=ROOT, env=env, stdout=chrome_log, stderr=subprocess.STDOUT)
            wait_port(cdp_port, chrome)
            event(ev, 'browser-start', candidate=key, browserPid=chrome.pid, cdpPort=cdp_port, profile=str(profile), executable=str(CHROME))
            pw = sync_playwright().start()
            browser = pw.chromium.connect_over_cdp('http://127.0.0.1:' + str(cdp_port))
            context = browser.contexts[0]
            context.set_default_timeout(20000)
            page = context.pages[0]
            page.set_viewport_size({'width':1440, 'height':900})
            page.on('pageerror', lambda error, result=result: result['pageErrors'].append(str(error)))
            origin = 'http://127.0.0.1:' + str(port)
            page = restore_native(ev, page, origin)
            secret = json.loads((state / 'access-private.json').read_text())['accessCode']
            page.locator('input[name=name]').fill('atlas227-' + key + '-' + args.attempt)
            page.locator('input[name=secret]').fill(secret)
            page.get_by_role('button', name='Sign in', exact=True).click()
            page.locator('.sidebar').wait_for()
            event(ev, 'native-ui-sign-in', candidate=key, origin=origin)
            page.locator('.sidebar a[href="#/settings/data"]').click()
            page.get_by_role('button', name='Import and backup', exact=True).click()
            page.locator('.backup-bundles').wait_for()
            page.get_by_text('Restore from complete backup', exact=True).click()
            page.locator('.backup-bundles input[type=file]').set_input_files(str(FIXTURE))
            page.get_by_role('button', name='Confirm or resume restore', exact=True).click()
            message = 'Restored ' + str(native_count) + (' record' if native_count == 1 else ' records')
            if media_count:
                message += ' and ' + str(media_count) + (' attachment' if media_count == 1 else ' attachments')
            message += '.'
            page.get_by_text(message, exact=True).wait_for(state='visible', timeout=45000)
            event(ev, 'native-ui-restore-completed', candidate=key, fixture=str(FIXTURE), recordCount=native_count, mediaCount=media_count, completionText=message, overviewLayoutPresent=bool(layout_preferences), preferencesReset=False)
            page.locator('.sidebar nav a[href="#/overview"]').click()
            page.locator('.today-workout h2').wait_for()
            page.locator('.overview-exercise-progress').wait_for()
            settle(page)
            for name, width, height in (('today-desktop',1440,900), ('today-390',390,844), ('today-320',320,700)):
                page.set_viewport_size({'width':width, 'height':height})
                page.evaluate('scrollTo(0,0)')
                capture(ev, page, name)
                event(ev, 'captured', candidate=key, name=name, width=width, height=height)
            page.set_viewport_size({'width':390, 'height':844})
            page.evaluate('scrollTo(0,0)')
            page.locator('.today-workout-actions .btn.primary').click()
            page.locator('.workout-editor').wait_for()
            page.evaluate('scrollTo(0,0)')
            capture(ev, page, 'active-editor-390')
            result['activeEditorUrl'] = page.url
            page.locator('.mobile-nav a[href="#/overview"]').click()
            page.locator('.today-workout h2').wait_for()
            result['returnedToToday'] = True
            result['complete'] = True
            event(ev, 'candidate-render-completed', candidate=key, returnedToToday=True, pageErrors=result['pageErrors'])
    except Exception as error:
        result['failure'] = {'error':str(error), 'traceback':traceback.format_exc()}
        event(ev, 'candidate-failed', candidate=key, error=str(error))
        if page is not None:
            try:
                page.screenshot(path=str(ev / 'screens' / 'failure.png'), full_page=False)
                dump(ev / 'screens' / 'failure.json', observe(page))
            except Exception:
                pass
    finally:
        if browser is not None:
            try:
                browser.close()
            except Exception as error:
                result.setdefault('closeErrors', []).append(str(error))
        if pw is not None:
            pw.stop()
        if chrome is not None:
            if chrome.poll() is None:
                chrome.terminate()
            try:
                exit_code = chrome.wait(timeout=20)
                event(ev, 'browser-stop', candidate=key, browserPid=chrome.pid, exitCode=exit_code, cdpPort=cdp_port, portClosed=not port_open(cdp_port))
                if port_open(cdp_port):
                    result.setdefault('closeErrors', []).append('Owned CDP port remains open.')
            except Exception as error:
                result.setdefault('closeErrors', []).append(str(error))
        if chrome_log is not None:
            chrome_log.close()
        if supervisor is not None:
            if supervisor.poll() is None:
                supervisor.terminate()
            try:
                exit_code = supervisor.wait(timeout=20)
                event(ev, 'runtime-stop', candidate=key, supervisorPid=supervisor.pid, exitCode=exit_code, port=port, portClosed=not port_open(port))
                if port_open(port):
                    result.setdefault('closeErrors', []).append('Owned runtime port remains open.')
            except Exception as error:
                result.setdefault('closeErrors', []).append(str(error))
        if runtime_log is not None:
            runtime_log.close()
        result['passed'] = result['complete'] and not result.get('closeErrors') and not result['pageErrors']
        dump(ev / 'result.json', result)
        summary['candidates'].append(result)
        dump(run_ev / 'result.json', summary)

summary['complete'] = len(summary['candidates']) == 2 and all(item['passed'] for item in summary['candidates'])
dump(run_ev / 'result.json', summary)
print('ATLAS227_RENDER ' + json.dumps({'complete':summary['complete'], 'result':str(run_ev / 'result.json'), 'evidence':str(run_ev)}, ensure_ascii=False), flush=True)
raise SystemExit(0 if summary['complete'] else 1)
