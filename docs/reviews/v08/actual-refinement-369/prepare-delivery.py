#!/usr/bin/env python3
"""Assemble the frozen 369 source, native inputs and observed evidence."""
from pathlib import Path
import difflib, json, os, shutil, tarfile, datetime

BASE=Path('/home/nvidia/ping/productive-ui')
OWN=BASE/'.artifacts/actual-refinement-369'
DOC=BASE/'docs/reviews/v08/actual-refinement-369'
EV=BASE/'evidence/v08/actual-refinement-369'
AFTER=OWN/'after'
BEFORE=OWN/'before'
EXCLUDED={'node_modules','.git','vite-cache','.vite','__pycache__','.env'}

def files(root):
    out={}
    for directory, dirs, names in os.walk(root,followlinks=False):
        dirs[:]=[n for n in dirs if n not in EXCLUDED]
        for name in names:
            p=Path(directory)/name
            if name not in EXCLUDED and not p.is_symlink():
                out[p.relative_to(root).as_posix()]=p
    return out

left=files(BEFORE/'atlas-source')
right=files(AFTER/'atlas-source')
changed=[]
patch=[]
for rel in sorted(set(left)|set(right)):
    a=left[rel].read_bytes() if rel in left else b''
    b=right[rel].read_bytes() if rel in right else b''
    if a==b:continue
    changed.append({'path':rel,'beforeBytes':len(a),'afterBytes':len(b),'status':'added' if rel not in left else 'removed' if rel not in right else 'modified'})
    try:
        patch.extend(difflib.unified_diff(a.decode().splitlines(keepends=True),b.decode().splitlines(keepends=True),fromfile='before/atlas-source/'+rel,tofile='after/atlas-source/'+rel))
    except UnicodeDecodeError:pass
(DOC/'source-changes.json').write_text(json.dumps(changed,indent=2))
(DOC/'source.patch').write_text(''.join(patch))

skill_source=BASE/'docs/reviews/v08/skill-refinement-359/after'
s0=files(skill_source);s1=files(AFTER/'review-skill')
skill_diff=[p for p in sorted(set(s0)|set(s1)) if p not in s0 or p not in s1 or s0[p].read_bytes()!=s1[p].read_bytes()]
skill_result={'source':str(skill_source),'sourceFileCount':len(s0),'candidateFileCount':len(s1),'fullByteDifferences':skill_diff}
assert len(s0)==60 and len(s1)==60 and not skill_diff,skill_result
(EV/'frozen-skill-full-byte-comparison.json').write_text(json.dumps(skill_result,indent=2))
helper_equal=(BEFORE/'review-tools/text-enlargement.mjs').read_bytes()==(AFTER/'review-tools/text-enlargement.mjs').read_bytes()
assert helper_equal

native=(AFTER/'inputs/final-workspace.atlas')
assert native.read_bytes()==(EV/'exports/final-workspace.atlas').read_bytes()
assert len(native.read_bytes())==360020
assert not json.loads((EV/'final-shutdown.json').read_text())['stillRunning']
assert not any(p['connectResult']==0 for p in json.loads((EV/'final-shutdown.json').read_text())['ports'])

comparisons=[]
for p in sorted((EV/'full-comparisons').glob('*.json')):
    value=json.loads(p.read_text())
    if 'recordDifferences' in value:
        comparisons.append({'file':p.name,'pass':value.get('pass'),'originalCount':value.get('originalCount'),'resultCount':value.get('resultCount'),'recordDifferences':value.get('recordDifferences'),'draftHeaderDifferences':value.get('draftHeaderDifferences'),'media':value.get('media')})
for prefix in ['warm-to-cold-offline','first-empty-restore-full-values','second-empty-restore-full-values','final-readback-keeps-all-values','base368-to-final-retention','ancestor358-to-final-retention']:
    rows=[x for x in comparisons if x['file'].startswith(prefix)]
    assert len(rows)==1 and rows[0]['pass'] is True,(prefix,rows)
(EV/'comparison-index.json').write_text(json.dumps(comparisons,indent=2))

text_matrix=[]
for p in sorted((EV/'cold-browser/text200').glob('*.json')):
    v=json.loads(p.read_text());m=v['measurement']
    row={'file':str(p.relative_to(EV)),'viewport':v['viewport'],**{k:m[k] for k in ['complete','settled','fontMismatchCount','numericLineHeightMismatchCount','appearanceMismatchCount','addedCount','disconnectedCount']}}
    text_matrix.append(row)
    assert row['complete'] and row['settled'] and all(row[k]==0 for k in ['fontMismatchCount','numericLineHeightMismatchCount','appearanceMismatchCount','addedCount','disconnectedCount']),row
(EV/'text200-summary.json').write_text(json.dumps(text_matrix,indent=2))

neutral="""# Training Atlas 369 — reviewer entry

The candidate is the `after` directory. Start with a fresh local account and a fresh browser profile. Choose your own criteria and record your first impression from the actual interface before opening the author report, comparison screenshots or diagnostics.

## Open the product

Use Node 24.15.0 and Python 3. Install dependencies in your owned copy of `atlas-source` with `npm ci`, or use a compatible dependency directory through a read-only link. The prebuilt frontend is `atlas-dist`.

From the candidate directory, choose an unused port and a new runtime directory:

```sh
python3 review-tools/launch-atlas.py \
  --dist "$PWD/atlas-dist" \
  --state "$PWD/reviewer-runtime" \
  --backend-root "$PWD/atlas-source" \
  --port 27081
```

The launcher prints the local origin and the path of its newly generated private access file. Read `reviewer-runtime/access-private.json` locally; use its `accessCode` in the product's password field and choose a new account name. Visit the printed origin in your fresh profile. Use your assigned port if a different range has been reserved for your review.

The static exercise-media package and installation layout are described in `PORTABLE.md`.

## Bring the supplied workspace into the interface

Inspect the empty account first. Then open **Data and settings → Restore from complete backup**, select `inputs/final-workspace.atlas`, review the native import and confirm it. Use the actual restored interface for the populated review.

The complete unmodified baseline is the sibling `before` directory. Its original native input is `before/inputs/final-workspace.atlas`. Run it with its own port, runtime and browser profile.

After recording your direct observations, the author report, raw evidence and retained alternatives are available in the sibling `docs` and `evidence` directories. The complete frozen design Skill is `review-skill`.
"""
(AFTER/'REVIEWER-START.md').write_text(neutral)
(DOC/'REVIEWER-START.md').write_text(neutral)
(AFTER/'PORTABLE.md').write_text("""# Portable Training Atlas 369

The main archive `atlas-refinement-369-full.tar.gz` expands to `atlas-refinement-369/`, containing `after/`, `before/`, `alternative-b/`, `docs/` and `evidence/`. The unique candidate is `after/`. The other application directories preserve the complete baseline and the rendered alternative.

## Shared static exercise catalog

Use the existing public static-media release. It contains 2,658 original files totaling 1,041,328,346 bytes. The four user attachments are embedded in every complete native workspace independently of this catalog.

```sh
tar -xzf atlas-refinement-369-full.tar.gz
curl -L -o atlas-static-media-325.tar.gz https://github.com/susuky/productive-ui/releases/download/actual-candidates-341/atlas-static-media-325.tar.gz
tar -xzf atlas-static-media-325.tar.gz -C atlas-refinement-369
```

The archive's application directories each link `atlas-media → ../atlas-media`. Each built frontend links `exercise-media → ../atlas-media`, and each source public directory links `exercise-media → ../../../../atlas-media`.

## Dependencies and launch

Use Node 24.15.0 and Python 3. Install the complete lockfile in your owned `after/atlas-source` with `npm ci`. Repeat in the baseline or alternative only if rebuilding or running that directory independently. Existing compatible dependency links may be read only. The archive contains no dependency tree, private browser profile, local account credential, server database or build cache.

Follow `REVIEWER-START.md` to create an independent runtime and restore through the normal product interface.

## Native inputs

- `inputs/inherited-358-workspace.atlas`: preserved ancestor workspace, 215 records, four original attachments and five drafts.
- `inputs/refinement-368-workspace.atlas`: immediate complete base, 215 records, four attachments and seven drafts.
- `inputs/main-warm.atlas` and `cold-offline-before-edit.atlas`: new workout before the whole-process offline work.
- `inputs/cold-offline-after-edit.atlas` and `main-synced.atlas`: actual offline changes and their subsequent online state.
- `inputs/restore1-empty.atlas`, `restore1-restored.atlas`, `between-restores-work.atlas`, `restore2-empty.atlas` and `restore2-restored.atlas`: both native transfers and the intervening planning task.
- `inputs/final-workspace.atlas`: the final complete 233-record, four-attachment, seven-draft workspace after all UI readbacks.

Earlier inherited native inputs and full draft expectations remain in the same directory.

## Build and browser tools

```sh
cd atlas-refinement-369/after
node build.mjs
```

The build uses the owned Vite config, `--configLoader native`, `vite-cache`, `atlas-dist` and `atlas-public-small`.

`review-tools/package.json` declares Playwright. Set `REVIEW_TOOLS_NODE_MODULES`, `REVIEW_BROWSER_PATH`, `ATLAS_REVIEW_ROOT`, `REVIEW_PROJECT_ROOT` and `REVIEW_EVIDENCE_DIR` to your owned locations. The headful controller accepts JSON lines and records actual actions. Add `--offline` to set networking offline before its first application navigation.

```sh
REVIEW_TOOLS_NODE_MODULES=/owned/node_modules REVIEW_BROWSER_PATH=/path/to/chrome node review-tools/controller.mjs /owned/browser-profile --offline
```

A line `{ "id": "location", "code": "return page.url();" }` reads the page. A line `{ "id": "close", "stop": true }` closes the browser.

```sh
python3 review-tools/full_compare.py left.atlas right.atlas transfer --evidence-dir /owned/comparison
```

The comparison reads every record value, full draft header and original attachment byte, with an explicit owner UUID mapping. Use `--allow-new` only for a retention comparison across deliberately added work. Strict restore comparisons omit it. Existing native archive labels are retained; no new digest mechanism is added.

The observed actions in `evidence/*/actions.jsonl` are full provenance. Retarget paths and port numbers for a new run, and operate the live interface from its current state.
""")
(AFTER/'inputs/README-369.md').write_text("""# Native workspace entry

Use `final-workspace.atlas` for the frozen candidate. It is the full native file produced by the ordinary product button and native file dialog after the second empty restore and all final UI readbacks.

Use `refinement-368-workspace.atlas` to inspect the immediate inherited base, and `inherited-358-workspace.atlas` for the earlier five-draft ancestor. All files remain complete native exports.
""")

table='\n'.join('| `'+x['path']+'` | '+x['status']+' |' for x in changed)
(DOC/'DELIVERY.md').write_text("""# Atlas 369 — author delivery record

## Frozen result and entry points

The unique frozen candidate is `.artifacts/actual-refinement-369/after`. The neutral entry is `after/REVIEWER-START.md`. The final complete native input is `after/inputs/final-workspace.atlas` (360,020 bytes): **233 records, four original attachments and seven full drafts**.

The immediate base is the complete iteration 368 workspace: 215 records, four attachments and seven drafts. Its earlier inherited 358 workspace has 215 records, four attachments and five drafts. Both ancestry retention comparisons preserve every original record value, original timestamp, history value, applicable full draft/header field and original media byte. The additional two long plan drafts from 368 remain complete.

No author score is assigned. A fresh independent review is managed separately.

## Product changes

### Completed workout and Notes

Finishing now retains the completed session route and the existing Notes action. The before flow returned to history and required reopening the workout before Notes. The resulting after flow requires one Notes action after Finish. No secondary row was added.

A real copied workout, **Harbour cadence — upper body return · 369**, was created after the final source build. Its 2,040-character Notes text was saved, then read in full immediately after Finish and after reload. Finish kept the exact session URL.

The first `loggedSets:10` receipt counted button activations. The cold view showed five remaining planned sets. That original receipt is retained; `cold-browser/logged-set-settled-correction.json` records five further ordinary Log actions, each waiting for the pending count to decrease, until zero remained. The final workout has all ten sets recorded. The same-route Finish and complete Notes observations remain in their original receipts.

### Analysis time range

The automatic **Recorded dates** range derives its bounds from the user's actual logged training sessions. Planned-only sessions do not stretch it. The supplied December history opened at **1–9 December 2026**, replacing the sparse six-month default.

Explicit period/date parameters continue to control the range. The actual six-month selection and volume metric were retained after reload. The original dates and values were preserved. Evidence is in the analysis actions and screenshots under `after-browser`.

### English Health interface

English Health headings, actions, date/number formatting and the remaining profile, grip and long-term-health strings were localized at their actual source locations. User-written content was left verbatim.

The settled Today, Monitor, Stress, Strain, Activity, Grip, Vitals, Measurements, Sleep, Journal, Recovery, Journal impact and Healthspan pages were read. Profile/goals, activity, sleep-plan and grip forms were opened normally. The final profile and grip readbacks contain no remaining CJK interface text; the earlier missing Vitals/Healthspan/profile strings and first observations remain in the raw files. See `after-browser/health/`.

### Native file delivery and browser results

The original application already rebuilt detached Blobs from its OPFS/cached chunks. Those paths were read before changes; no extra clone, expiry timer or truncated media export was introduced.

The existing complete-backup button now requests the browser's native save picker synchronously from the user action, writes the same complete native Blob, and reports **Complete backup saved** only after the writable closes. Its existing anchor fallback now reports **Download started**, matching what that path can observe. Native picker completion was exercised through the real GTK dialog with keyboard actions and full file comparisons.

The browser results remain separate:

| Browser / ordinary operation | Observed result |
| --- | --- |
| System Chrome 152.0.7977.82, tiny Blob after full restart | Completed |
| System Chrome 152.0.7977.82, warm complete native backup | Completed |
| System Chrome 152.0.7977.82, complete native backup after full restart | **SIGSEGV** |
| System Chrome 152.0.7977.82, fresh in-memory bytes of the complete archive after restart | **SIGTRAP** |
| CfT Chrome 159.0.8154.6, whole browser/server cold offline native backup | Completed, all 230 values/header/media equal to warm export |
| CfT Chrome 159.0.8154.6, original-image preview and native download after restart | Completed, all 34,982 bytes equal |

The original Chrome 152 cold failure remains unresolved in this candidate. The new native-picker path was verified on CfT159; it is not labeled a verified 152 repair. No further GDB or dedicated crash controls were run after the parent stopped that branch.

Source analysis 372 found relevant official GTK-module changes, including a later M152 backport, and documented the host GTK/GIO context. The available crash logs did not establish that source change as the cause of this host's download failure. The complete report and primary-source references are retained in `diagnostics/download-source-analysis-372.md`; raw 152 stderr and controller actions are in the evidence.

### First-screen composition

Two complete implementations were rendered with real empty accounts and the full populated workspace at 1440×900, 390×844 and 320×844.

A uses a dark-green primary workout surface, acid-green numeric emphasis and an original plate-like Atlas mark. B uses a date folio, open ledger and a different desktop column composition. Their full sources and all twelve A2/B3 screenshots are retained. A was selected after direct visual review.

The final A keeps Plans visible in the existing navigation. Mobile Today shows the most recent three log items and the existing View all action, followed by exercise progress. Complete history remains reachable. The mobile import action stays in the existing primary action row.

At both 390×844 and 320×844, the first Barbell Squat name occupies y761.5–781.75 and the 70.3 kg value y744.5–782.90625; the bottom navigation begins at y783. Both are fully visible. The measured viewport, client layout, no horizontal overflow and same-viewport screenshots are retained in `after-browser/composition/final-v3-metrics.json`. The empty hero and its original A2 mark were retained.

### RPE and true text-only enlargement

The RPE selects now use stable custom appearance and numeric line-height. The source correction removes the native-control appearance switch exposed by the font-dependent container threshold.

The required desktop body-only measurement retained real doubled text: the ten RPE controls changed from 18px / 25.2px to 36px / 50.4px with appearance remaining `none`. The frozen helper was not changed.

The final workout was also measured at 1440, 390 and 320 in both body-only and root-including 200% modes. All six frozen-helper results are complete and settled, with zero font, numeric-line-height or appearance mismatches, zero added/disconnected elements, and no horizontal document overflow. Full element measurements and screenshots are retained. The auxiliary pre-helper count on the first matrix entry was captured before hydration; its validation uses the helper's own settled original snapshot. The original incomplete measurements remain available.

## Final work, cold start and two empty native transfers

| Stage | Concrete evidence |
| --- | --- |
| New work after final source changes | Copied workout, real set recording, complete Notes and reload |
| Whole owned shutdown | Both active browser contexts and servers stopped; 27081/27082 refused connections |
| Cold start | Same persistent profile, only about:blank, networking offline before first navigation, actual initial navigator.onLine=false |
| First offline navigation | Existing service worker loaded the application with the server stopped |
| Complete offline native save | Real picker output, 230 records, all drafts/header and original attachments equal to warm export |
| Offline work | Remaining five sets recorded; full Notes editing, native keyboard Undo/Redo, save and reload |
| Online sync | Actual sync action; retained full native export and exact timestamp differences |
| First empty restore | Native 0-record/0-attachment/0-draft export before import; 230/4/7 restored; strict full comparison passed |
| Real task between restores | Three-week travel program, 1,616-character notes, Tuesday hinge/row session, actual loads/reps/rest |
| Second empty restore | Native 0/0/0 export before import; 233/4/7 restored; strict full comparison passed |
| Final readbacks | All seven original drafts plus new workout/program/session opened; full final native export remained strictly equal |

The new travel program runs 14 December 2026 through 3 January 2027. Its Tuesday session uses Romanian Deadlift 40 kg × 8 and Dumbbell Incline Row 18.5 kg × 10, three sets each and 120 seconds default rest. The final workout note has 2,452 characters.

The four original pending workout-note drafts read back at 1,434, 1,394, 1,315 and 1,769 characters, with every character equal. Saturday (2,264), Wednesday (2,208) and Lower A (1,049) notes also read back completely. Every stored changed plan field matched its actual UI value. The first literal-field-name comparison is retained; its corrected receipt explicitly maps each persistent entry key to the numeric DOM field index using the existing PlanForm source.

### Exact sync timestamp differences

The strict offline-after-edit → online-sync comparison is retained as **FAIL**. It found only six `updatedAt` differences: the new workout session and the five sets recorded offline. The server's existing mutation code constructs the response row with `updatedAt: isoNow()` at `apps/api/src/domain-service.ts:235`. The source excerpt and every before/after timestamp are retained; the comparer was not changed to ignore them.

The two native restore comparisons use the actual fully synchronized input and pass strictly, including all timestamps. Both original-ancestry retention comparisons also pass with every original timestamp unchanged.

## Validation and preserved first failures

The final v3 build and TypeScript check exited 0. Their logs and all earlier failures remain in the evidence. The complete frozen Skill359 has 60 files, byte-equal to the supplied source, and the text-enlargement helper is byte-equal to the baseline helper.

Preserved observations include the original RPE appearance/line-height mismatch; first A/B rendering/build issues; the initial TypeScript narrowing error and Health-catalog comma error; ordinary UI locator failures; native-dialog focus failure before actual focus was applied; both system Chrome crash signals; the first set-click count; the first draft-field naming comparison; and the strict six-timestamp sync comparison. Raw action lines, screenshots, process stdout and stderr are kept.

All final owned browser controllers, three servers and Xvfb exited 0. All ports 27080–27099 are closed. See `final-shutdown.json`. The earlier after-browser controller was terminated after its browser context had closed; that original whole-shutdown receipt remains unchanged.

Formal Training Atlas and Kanso were read only. All source changes, build output, Vite cache, runtimes, profiles, exports and evidence belong to iteration369. Shared port19544, PID3307356, tasks176/177 and other threads were not operated. No Git shipping edits or new digest mechanisms were introduced.

## Changed application files

| File under atlas-source | Change |
| --- | --- |
"""+table+"""

## Materials

- Neutral entry: `after/REVIEWER-START.md`.
- Complete candidate: `after/`; complete unchanged base: `before/`.
- Complete alternate composition: `alternative-b/` in the portable package (`variant-b/` in the working tree).
- Native inputs: `after/inputs/`.
- Visual comparison entry: `COMPARISON.md`.
- Full patch and inventory: `source.patch`, `source-changes.json`.
- Raw measurements, native exports, full comparisons, UI readbacks, screenshots and process logs: `evidence/`.
- Portable full package: `atlas-refinement-369-full.tar.gz`, with the existing shared static-media release described in `after/PORTABLE.md`.
""")

(DOC/'COMPARISON.md').write_text("""# Atlas 369 — comparison materials

The unique candidate is `after`. The complete baseline is `before`; `alternative-b` is the retained rendered alternative.

## Actual first screens

All filenames below are relative to the iteration369 evidence directory. Desktop is 1440×900; mobile viewports are 390×844 and 320×844.

| State | Composition A2 | Composition B3 | Final A |
| --- | --- | --- | --- |
| Empty | `after-browser/composition/empty-A2-{1440,390,320}.png` | `variant-b-empty-browser/composition/empty-B3-{1440,390,320}.png` | `restore1-browser/composition/empty-final-v3-{1440,390,320}.png` |
| Complete inherited workspace | `after-browser/composition/populated-A2-{1440,390,320}.png` | `variant-b-browser/composition/populated-B3-{1440,390,320}.png` | `after-browser/composition/populated-final-v3-{1440,390,320}.png` |
| Final workspace after both transfers | — | — | `restore2-browser/screens/final-233-today-{1440,390,320}.png` |

The baseline first-screen and current-flow captures are in `before-browser/screens/`. The A2 source snapshot is in `docs/composition-A2/`. Full A/B source and build directories are retained.

## Functional evidence

- Finish route and Notes: `after-browser/finish-flow.json` and `screens/finished-workout-*.png`; the set count correction is `cold-browser/logged-set-settled-correction.json`.
- Analysis: the `after-browser/actions.jsonl` analysis entries and `screens/analysis-*.png`.
- Health: `after-browser/health/`.
- RPE: `before-browser/body200-before.json`, `after-browser/rpe-desktop-body200-after.json`, and `cold-browser/text200/`.
- Native/whole cold: `whole-shutdown.json`, `cold-browser/initial-about-blank-offline.json`, `cold-browser/first-sw-navigation.json`, `native-save/`, and `exports/`.
- Full comparisons: `comparison-index.json` and `full-comparisons/`; decoded complete frames and media are retained.
- Two empty transfers: `restore1-final-browser/`, `restore2-browser/` and the empty/full native exports.
- Every original draft: `restore2-browser/readback/`.
- Final exact shutdown: `final-shutdown.json`.

The author record is `DELIVERY.md`. Original observations and first failures are kept under their original filenames.
""")

(DOC/'SKILL-APPLICATION.md').write_text("""# Frozen Skill359 application

All 60 supplied Skill359 files are included unchanged in each application bundle. The complete candidate copy was compared byte-for-byte with `docs/reviews/v08/skill-refinement-359/after`; the result is in `evidence/frozen-skill-full-byte-comparison.json`.

The applied decisions were: compare substantially different compositions in the actual empty and populated product; use typography, proportion and a clear primary workout surface for identity; preserve the existing compact action rows; expose Plans through existing navigation; use real observed range boundaries for Analysis; and measure true text enlargement with the frozen helper while fixing the actual select source.

No skill file or measurement rule was modified during the implementation.
""")

# Export raw event receipts without private profiles or credentials.
public_events=EV/'event-receipts';public_events.mkdir(exist_ok=True)
for p in EV.rglob('*events.json'):
    if 'private' in p.relative_to(EV).parts:
        target=public_events/('__'.join(p.relative_to(EV).parts))
        shutil.copy2(p,target)

# Keep all original action records; derive a navigation index for failures.
failure_index=[]
for p in sorted(EV.rglob('actions.jsonl')):
    for number,line in enumerate(p.read_text().splitlines(),1):
        try:value=json.loads(line)
        except ValueError:continue
        def visit(v):
            if isinstance(v,dict):
                if v.get('ok') is False or v.get('error'):
                    failure_index.append({'file':str(p.relative_to(EV)),'line':number,'id':v.get('id'),'error':str(v.get('error',''))[:800]})
                for child in v.values():visit(child)
            elif isinstance(v,list):
                for child in v:visit(child)
        visit(value)
(EV/'failure-index.json').write_text(json.dumps(failure_index,ensure_ascii=False,indent=2))

# Use raw value checks for actual local credentials before publication.
secrets=[]
for p in (EV/'private').rglob('access-private.json'):
    value=json.loads(p.read_text())
    secrets.extend(v for k,v in value.items() if k in ('accessCode','sessionSecret') and isinstance(v,str))
leaks=[]
for root in [AFTER,BEFORE,OWN/'variant-b',DOC,EV]:
    for rel,p in files(root).items():
        if 'private' in p.parts or p.stat().st_size>15_000_000:continue
        try:txt=p.read_text()
        except (UnicodeDecodeError,OSError):continue
        if any(secret in txt for secret in secrets):leaks.append(str(p))
assert not leaks,{'localCredentialOccurrences':leaks}

staging=OWN/'package-staging'
assert not staging.exists(),'Do not overwrite an existing package build'
package=staging/'atlas-refinement-369'
package.mkdir(parents=True)

def ignore(directory,names):
    return [name for name in names if name in EXCLUDED or name=='private']

for name,src in [('after',AFTER),('before',BEFORE),('alternative-b',OWN/'variant-b')]:
    dest=package/name
    shutil.copytree(src,dest,symlinks=True,ignore=ignore)
    media=dest/'atlas-media'
    if media.is_symlink():media.unlink()
    assert not media.exists()
    media.symlink_to('../atlas-media',target_is_directory=True)
    for link,target in [(dest/'atlas-dist/exercise-media','../atlas-media'),(dest/'atlas-source/apps/web/public/exercise-media','../../../../atlas-media')]:
        if link.is_symlink():link.unlink()
        assert not link.exists(),str(link)
        link.symlink_to(target,target_is_directory=True)
shutil.copytree(DOC,package/'docs',symlinks=True,ignore=ignore)
shutil.copytree(EV,package/'evidence',symlinks=True,ignore=ignore)
(package/'REVIEWER-START.md').write_text("# Training Atlas 369\n\nOpen [after/REVIEWER-START.md](after/REVIEWER-START.md) for the candidate.\n")
(package/'README.md').write_text("# Training Atlas 369 materials\n\nThe candidate is [after](after/REVIEWER-START.md). The full baseline is in before, the retained composition alternative in alternative-b, the author report in docs/DELIVERY.md, and all observed materials in evidence. Follow after/PORTABLE.md for dependencies and the shared static exercise media.\n")

absolute_links=[]
for directory,dirs,names in os.walk(package,followlinks=False):
    for name in dirs+names:
        p=Path(directory)/name
        if p.is_symlink() and os.path.isabs(os.readlink(p)):
            absolute_links.append(str(p.relative_to(package)))
assert not absolute_links,absolute_links

# Output is deliberately outside the directory being archived.
build_dir=OWN/'archive-build';build_dir.mkdir(exist_ok=True)
archive=build_dir/'atlas-refinement-369-full.tar.gz'
assert not archive.exists()
with tarfile.open(archive,'w:gz',compresslevel=6,dereference=False) as tar:
    tar.add(package,arcname=package.name,recursive=True)

with tarfile.open(archive,'r:gz') as tar:
    members=tar.getmembers()
    prefix='atlas-refinement-369/after/'
    archived_native=tar.extractfile(prefix+'inputs/final-workspace.atlas').read()
    assert archived_native==native.read_bytes()
    # Compare all application source file bytes in the archive with each owned source.
    checked=0
    for packed,src in [('after',AFTER),('before',BEFORE),('alternative-b',OWN/'variant-b')]:
        for rel,p in files(src/'atlas-source').items():
            member='atlas-refinement-369/'+packed+'/atlas-source/'+rel
            content=tar.extractfile(member)
            assert content is not None and content.read()==p.read_bytes(),member
            checked+=1
    receipt={'archive':archive.name,'bytes':archive.stat().st_size,'members':len(members),'fullSourceFilesCompared':checked,'finalNativeBytesCompared':len(archived_native),'sourceChanges':len(changed),'skillFiles':len(s1),'builtOutsideArchivedTree':True,'absoluteLinks':absolute_links}

# This worker exits after a successful archive close and full-value reads.
(EV/'package-build-receipt.json').write_text(json.dumps(receipt,indent=2))
print(json.dumps(receipt),flush=True)
