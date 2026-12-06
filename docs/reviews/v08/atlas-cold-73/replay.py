#!/usr/bin/env python3
"""Replay the recorded cold UI journey in new owned workspaces; never reuse the daily service."""
from pathlib import Path
from datetime import datetime, timezone
import importlib.util
import json
import os
import signal
import shutil
import socket
import subprocess
import time

ROOT = Path(__file__).resolve().parents[4]
DOCS = ROOT / 'docs/reviews/v08/atlas-cold-73'
ORIGINAL_EVIDENCE = ROOT / 'evidence/v08/atlas-cold-73'
DIST = ROOT / '.artifacts/atlas-evolution-67/dist-integrated-actual'
LAUNCHER = ROOT / 'docs/reviews/v08/atlas-refinement-44/start-review-runtime.py'
ARCHIVE = ROOT / 'evidence/v08/atlas-evolution-67/originals/complete61-source.atlas'
PORTS = (22873, 22874)

def port_open(port):
    with socket.socket() as sock:
        sock.settimeout(0.2)
        return sock.connect_ex(('127.0.0.1', port)) == 0

def stop(process):
    if process.poll() is None:
        os.killpg(process.pid, signal.SIGTERM)
        try:
            process.wait(timeout=10)
        except subprocess.TimeoutExpired:
            os.killpg(process.pid, signal.SIGKILL)
            process.wait()

def main():
    for port in PORTS:
        if port_open(port):
            raise SystemExit(f'Port {port} is occupied; replay uses only its own new runtimes.')
    if not (DIST / 'index.html').is_file():
        raise SystemExit(f'The specified frozen UI is unavailable: {DIST}')
    stamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    own = ROOT / '.artifacts/atlas-cold-73' / ('replay-' + stamp)
    out = ORIGINAL_EVIDENCE / ('replay-' + stamp)
    own.mkdir(parents=True)
    out.mkdir(parents=True)
    shutil.copy2(ARCHIVE, own / 'complete61-source.atlas')
    spec = importlib.util.spec_from_file_location('atlas73_native', DOCS / 'compare-native.py')
    native = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(native)
    records, _ = native.read(ARCHIVE)
    (own / 'original-native.json').write_text(json.dumps(records, ensure_ascii=False, indent=2))
    actions = [json.loads(line) for line in (ORIGINAL_EVIDENCE / 'actions.jsonl').read_text().splitlines()]
    driver = (DOCS / 'browser-driver.cjs').read_text()
    driver = driver.replace("const own=path.join(root,'.artifacts/atlas-cold-73');",
                            'const own=' + json.dumps(str(own)) + ';')
    driver = driver.replace("const out=path.join(root,'evidence/v08/atlas-cold-73');",
                            'const out=' + json.dumps(str(out)) + ';')
    # The historical driver contained an unused font helper. The replay uses the recorded
    # direct-text/native-control method in actions/layout-matrix.js, with HTML/root unchanged.
    begin = driver.index('async function fonts2x()')
    end = driver.index('async function login(', begin)
    driver = driver[:begin] + driver[end:]
    # The fixture is dated 2026-12-06. Fix Date, while allowing real browser timers to run.
    driver = driver.replace('page.setDefaultTimeout(12000);',
                            "page.setDefaultTimeout(12000);await page.clock.setFixedTime(new Date('2026-12-06T12:00:00Z'));")
    driver = driver.replace("console.log(JSON.stringify({closed:true}));break;",
                            "console.log(JSON.stringify({closed:true}));rl.close();process.stdin.pause();break;")
    driver = driver.replace("const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});\n(async()=>{await launch();", "(async()=>{await launch();const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});")
    driver_path = own / 'replay-driver.cjs'
    driver_path.write_text(driver)
    payload = '\n'.join(json.dumps({'id':a['id'], 'code':a['code']}, ensure_ascii=False)
                        for a in actions) + '\n' + json.dumps({'close':True}) + '\n'
    processes, logs = [], []
    report = {'startedAt':datetime.now(timezone.utc).isoformat(), 'workspace':str(own),
              'evidence':str(out), 'dist':str(DIST), 'fixedBrowserDate':'2026-12-06T12:00:00Z',
              'result':'running'}
    try:
        for name, port in zip(('source-empty','transfer-empty'), PORTS):
            log = (out / (name + '-launcher.log')).open('w')
            logs.append(log)
            process = subprocess.Popen(
                ['python3', str(LAUNCHER), '--workspace', str(own / name), '--port', str(port),
                 '--dist', str(DIST), '--empty'],
                cwd=ROOT, stdout=log, stderr=subprocess.STDOUT, start_new_session=True)
            processes.append(process)
        deadline = time.monotonic() + 45
        while not all(port_open(port) for port in PORTS):
            if any(p.poll() is not None for p in processes):
                raise RuntimeError('An isolated runtime exited; inspect launcher/runtime logs.')
            if time.monotonic() > deadline:
                raise RuntimeError('Isolated runtime startup did not finish in 45 seconds.')
            time.sleep(0.1)
        print(f'Replaying {len(actions)} recorded actions. Evidence: {out}', flush=True)
        worker = subprocess.Popen(['node', str(driver_path)], cwd=ROOT, stdin=subprocess.PIPE,
                                  stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True,
                                  start_new_session=True)
        processes.append(worker)
        try:
            stdout, stderr = worker.communicate(payload, timeout=900)
        except subprocess.TimeoutExpired:
            stop(worker)
            stdout, stderr = worker.communicate()
            (out / 'browser-worker-output.jsonl').write_text(stdout)
            (out / 'browser-worker-stderr.log').write_text(stderr)
            raise RuntimeError('Replay exceeded 900 seconds; complete captured output was retained.')
        (out / 'browser-worker-output.jsonl').write_text(stdout)
        (out / 'browser-worker-stderr.log').write_text(stderr)
        if worker.returncode:
            raise RuntimeError(f'Browser worker exited {worker.returncode}.')
        results = [json.loads(line) for line in stdout.splitlines() if line.startswith('{')]
        action_results = [item for item in results if 'id' in item]
        expected_failure = 'short-numeric-save-access'
        failures = [item for item in action_results if item.get('ok') is False]
        report['recordedActionCount'] = len(actions)
        report['completedActionCount'] = len(action_results)
        report['actionFailures'] = failures
        report['knownTestExpectationFailure'] = (
            'short-numeric-save-access expects the editor to remain open after Save changes. '
            'The UI returns to history; the next two recorded actions inspect this result and '
            'reopen the session to restore 45 kg.')
        if len(action_results) != len(actions):
            raise RuntimeError('The worker did not report every recorded action.')
        if any(item['id'] != expected_failure for item in failures):
            raise RuntimeError('A new action failure occurred; inspect the complete action log.')
        comparisons = [
            ('compare-first-import.json', own/'original-native.json', out/'source-imported.atlas'),
            ('compare-source-final.json', own/'expected-final-native.json', out/'source-final.atlas'),
            ('compare-transfer-final.json', out/'source-final.atlas', out/'transfer-final.atlas')]
        report['comparisons'] = []
        for name, expected, actual in comparisons:
            comparison = native.run(expected, actual)
            (out / name).write_text(json.dumps(comparison, ensure_ascii=False, indent=2)+'\n')
            report['comparisons'].append({
                'file':name, 'records':comparison['actualRecordCount'],
                'relationships':comparison['actualRelationshipCount'],
                'comparedLeafFields':comparison['comparedLeafFields'],
                'substantiveDifferenceCount':comparison['substantiveDifferenceCount'],
                'metadataDifferenceCount':comparison['metadataDifferenceCount']})
            if comparison['actualRecordCount'] != 16 or comparison['actualRelationshipCount'] != 24:
                raise RuntimeError('Native record or relationship count changed.')
            if comparison['relationshipDifferences']:
                raise RuntimeError('Native relationships changed.')
            substantive = [(r['id'],d['path']) for r in comparison['recordReports']
                           for d in r['substantiveDifferences']]
            if name == 'compare-source-final.json':
                allowed = {(record, path) for record in (
                    '2d5bd79c-fd87-49e9-84d8-f20094ebac1f',
                    'ca924df5-28bb-49c1-8938-e14d28efd793')
                    for path in (
                        '/data/calculation/input/items/0/food/version',
                        '/data/calculation/input/items/0/food/source/version')}
                if set(substantive) != allowed:
                    raise RuntimeError('Final native content differs from the four observed version changes.')
            elif substantive:
                raise RuntimeError('Import or transfer changed native content.')
        report['result'] = 'completed'
    except Exception as error:
        report['result'] = 'failed'
        report['error'] = str(error)
    finally:
        for process in reversed(processes):
            stop(process)
        for log in logs:
            log.close()
        report['finishedAt'] = datetime.now(timezone.utc).isoformat()
        report['portsClosed'] = {str(port):not port_open(port) for port in PORTS}
        (out / 'replay-result.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n')
        print(json.dumps(report, ensure_ascii=False, indent=2), flush=True)
    return 0 if report['result'] == 'completed' else 1

if __name__ == '__main__':
    raise SystemExit(main())
