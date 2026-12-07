# Minimal independent native rerun recipe

This recipe reproduces the critical native workflow on a new built frontend. It consumes original fixture bytes and the application's native import/export. It does not consume any review score or judgment.

## Inputs

Use these existing inputs read-only:

- Full valid native seed: `/home/nvidia/ping/productive-ui/evidence/v08/atlas-cold-205/native/clean-authored-full.atlas`
- Original byte files: `/home/nvidia/ping/productive-ui/evidence/v08/atlas-evolution-208/originals/`
- Neutral isolated server helper: `/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-evolution-185/start-neutral-runtime.py`
- Browser helpers: `/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-evolution-208/browser-support.py`
- Native byte/frame parser: `/home/nvidia/ping/productive-ui/.artifacts/atlas-cold-205/native_compare.py`
- Cold workflow: `/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-evolution-208/delivery-cold-smoke.py`
- Native edit/save workflow: `/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-evolution-208/delivery-edit-proof.py`
- Full plan-operation comparison: `/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-evolution-208/verify-delivery-plan.mjs`

Python with Playwright is `/home/nvidia/ping/markword/.venv/bin/python`. Chrome is `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`. Node is `/home/nvidia/.nvm/versions/node/v24.15.0/bin/node`.

## Helper globals

The browser helpers expect these existing globals in the independent verification namespace:

```python
import os, json, time, subprocess, re, shutil
from pathlib import Path
from datetime import datetime, timezone

ROOT = Path('/home/nvidia/ping/productive-ui')
ART = ...   # owned 213 artifacts directory, not 208
EV = ...    # owned 213 evidence directory, not 208
DOC = ...   # owned 213 verification scripts directory
DIST = ...  # actual built 213 frontend directory

for directory in [ART, EV, DOC]:
    directory.mkdir(parents=True, exist_ok=True)

def event(kind, **data):
    value = {'time': datetime.now(timezone.utc).isoformat(),
             'kind': kind, **data}
    with (EV / 'events.jsonl').open('a') as stream:
        stream.write(json.dumps(value, ensure_ascii=False, default=str) + '\n')
    return value

def run(argv, cwd=ROOT, timeout=60):
    result = subprocess.run(argv, cwd=cwd, text=True,
                            stdout=subprocess.PIPE,
                            stderr=subprocess.STDOUT, timeout=timeout)
    print(result.stdout, flush=True)
    return result

exec((ROOT / 'docs/reviews/v08/atlas-evolution-208/browser-support.py').read_text())
exec((ROOT / '.artifacts/atlas-cold-205/native_compare.py').read_text())
fixture = ROOT / 'evidence/v08/atlas-cold-205/native/clean-authored-full.atlas'
seed = unpack_native(fixture)
for name in ['squat-setup-205.png',
             'native-hotel-carry-route-avery.png',
             'native-bench-setup-avery.png']:
    shutil.copy2(ROOT / 'evidence/v08/atlas-evolution-208/originals' / name,
                 EV / 'originals' / name)
```

The parser returns `manifest`, `entries` with original bytes, and all native JSONL `records` frames. It reads existing native chunk labels and compares data/bytes directly.

`browser-support.py` initializes a Playwright instance and fresh owned server/context maps. Load it in the new verification namespace, or reuse equivalent existing helpers and maps. Do not replace maps that still own live processes.

## Independent runtime and native import

Port 24510 was released by 208 and is the literal port in its proof scripts. Use an available port owned by 213; if it differs, replace the literal URLs and the owned-port list in a new 213 copy of the proof scripts. No 208 file needs modification.

The following is the exact successful setup pattern from the 208 delivery phase, with the account label changed:

```python
start_server('runtime-delivery', 24510, DIST)
ctxf, pagef = browser('delivery')
pagef.goto('http://127.0.0.1:24510/')
pagef.get_by_role('combobox').select_option('en')
secret = json.loads(
    (ART / 'runtime-delivery/access-private.json').read_text()
)['accessCode']
pagef.locator('input[name=name]').fill('Atlas213Review')
pagef.locator('input[name=secret]').fill(secret)
pagef.get_by_role('button', name='Sign in', exact=True).click()

pagef.goto('http://127.0.0.1:24510/#/settings')
pagef.get_by_role('button', name='Import and backup', exact=True).click()
pagef.get_by_text('Restore from complete backup', exact=True).click()
pagef.locator('input[type=file]').last.set_input_files(str(fixture))
pagef.get_by_role('button', name='Confirm or resume restore', exact=True).click()
```

The helper's database, media, backup, export, and auth files live inside the supplied owned ART state directory. The actual backend source is used read-only. Keep the access code in that private runtime; no credential needs to enter the evidence report.

## Cold original media proof

Set `delivery_entry` to the actual 213 built entry, then run a 213 copy of `delivery-cold-smoke.py`. Its prerequisites are the globals above and the native import already submitted.

It first waits for the exact native success text `Restored 91 records and 3 attachments.`, downloads Create backup, and performs a full frame comparison. It then closes the current browser and owned server, checks the owned processes/ports, launches a fresh Chrome process at about:blank using the restored profile, sets offline before product navigation, and previews/downloads all three originals.

The only allowed initial import remap is explicit:

```python
expect = json.loads(json.dumps(seed['records']))
new_owner = delivery_base['manifest']['ownerId']
old_owner = seed['manifest']['ownerId']
for frame in expect:
    if frame['type'] == 'record':
        frame['value']['userId'] = new_owner
    if frame['type'] == 'header':
        frame['value']['ownerId'] = new_owner
        for draft in frame['value'].get('planDrafts', []):
            draft['key'] = draft['key'].replace(
                'plan-form:v1:' + old_owner + ':',
                'plan-form:v1:' + new_owner + ':', 1)
            draft['value']['ownerId'] = new_owner
difference = all_differences(expect, delivery_base['records'])
assert difference == []
```

Preserve both the raw unremapped differences and the full remapped result. Preserve the raw native downloads, complete frames, and downloaded original files. The three source attachment scopes and exact native selectors are already in the cold script. Do not open the images before the whole-browser cold phase.

## Next meaningful native edit and save

Run a new 213 copy of `delivery-edit-proof.py` immediately after the cold script. Change its `ART/'delivery-dist'` restart argument to the actual DIST, adapt the port if needed, and use an intentional 213 note append. Keep each original proof script immutable.

Dependencies supplied by the cold script are `ctxf`, `pagef`, and `delivery_base`. The edit script uses native keyboard type, Backspace, Undo, Redo, Undo, then:

1. Save note and Save workout while offline.
2. Reload offline and compare the complete note.
3. Restart the same owned runtime state with the candidate frontend.
4. Set online, wait for native Synced, Save workout, and reload.
5. Export Create backup and preserve the full frame difference.

All three checks—keyboard history, offline reload, and reconnected reload—must use the complete text. The resulting full record difference should show the intentional note/revision/updatedAt changes rather than excluding fields from comparison.

## Native plan reuse and complete operation objects

On the candidate:

```python
pagef.goto('http://127.0.0.1:24510/#/train?new=1')
pagef.get_by_role('combobox', name='Based on', exact=True).select_option(
    'c08a3c4f-48d7-4c65-a5af-0141d45b175f')
pagef.get_by_role('button', name='Create', exact=True).click()
pagef.get_by_role('button', name='Save workout', exact=True).wait_for()
pagef.wait_for_function('document.querySelectorAll(".routine-block").length===4')
new_session_id = pagef.url.split('session=')[1]
pagef.get_by_role('button', name='Save workout', exact=True).click()
pagef.wait_for_function(
    'document.querySelector(\'button[aria-label="Save workout"]\')?.textContent==="Save workout"')
pagef.reload()
pagef.wait_for_function('document.querySelectorAll(".routine-block").length===4')
pagef.get_by_role('button', name='Synced', exact=True).wait_for(timeout=30000)
```

Create backup again, preserve its raw bytes, parse all frames, and use a new owned copy of `verify-delivery-plan.mjs`. Change only its source imports to the actual 213 source, native evidence directory/filename, output filename, and the new native session ID. Run with Node 24 `--experimental-strip-types`.

That helper compares every complete operation data object produced by preparePlanApplication plus normal withBlockSnapshots to the native saved records. It asserts all four targets and all ten planned sets. Preserve the entire comparison object and the complete unfiltered transition. Compare the 91 original records in their actual relative order and the full pending header as separate complete objects as well.

## Closure and visual checks

Close only the verification-owned browser contexts, stop the owned server supervisors, wait for exit, confirm owned ports refuse connections, and drain the driver through final completion. Original proof files, failures, source, and captures remain; completed owned Chrome profiles can be removed.

For native dialogs the audit root is `dialog[open]`. The canonical audit export is in `skills/productive-ui/scripts/audit-interface.mjs`; the installed axe bundle is `/home/nvidia/ping/productive-ui/node_modules/axe-core/axe.min.js`.

The text2 method snapshots every body's descendant computed font size, then assigns 2× that px size to those descendants. Keep the HTML root at 16 px. Capture a closed-menu baseline and candidate with the same native theme preference for a matched whole-frame comparison.
