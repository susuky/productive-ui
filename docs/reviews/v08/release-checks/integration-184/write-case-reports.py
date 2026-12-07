from pathlib import Path
import json, os, difflib
from datetime import datetime, timezone
repo=Path('/home/nvidia/ping/productive-ui')
D=repo/'docs/reviews/v08/release-checks/integration-184';E=repo/'evidence/v08/release-checks/integration-184'
ap=repo/'docs/cases/products/training-atlas/v08/iteration-171';kp=repo/'docs/cases/products/kanso/v08/iteration-165'
def link(path,base):
    return os.path.relpath(repo/path,base)
ar=link('docs/reviews/v08/release-checks/integration-171/final-report.md',ap)
av=link('evidence/v08/release-checks/integration-171/final-layout-native/native-verification.json',ap)
am=link('evidence/v08/release-checks/integration-171/final-layout-native/matched-layout.json',ap)
kr=link('docs/reviews/v08/kanso-evolution-165/implementation-report.md',kp)
ki=link('docs/reviews/v08/release-checks/integration-168/README.md',kp)
kv=link('docs/reviews/v08/kanso-cold-169/phase1-sealed.md',kp)
atlas=f"""# Training Atlas — deployed integration 171

The actual training frontend brings the first set input **116.8125px earlier** at 320×568 with measured 2× text. Ordinary numeric replacement, Undo, Redo, one Save and Reload preserve the intended values during background synchronization. All **98 original records** and both full original media files survive native fresh-account restoration.

[Operate Training Atlas](https://app.training-atlas.workers.dev/) · [Full integration and deployment report]({ar}) · [Complete native comparison]({av})

## Matched original workload

Both frontends import the complete original cold161 archive through native restore. The original session is “Lower A — longer warm-up, patient first rep.” Every pair precedes intentional numeric editing. The before input is actual integrated153 retained by deployment157; after is deployed171, entry module index-Cbyd7Id6.js.

| Viewport | Text | Before first set input | After | Gain |
| --- | --- | ---: | ---: | ---: |
| 1440×960 | Normal | 282.1875px | 282.1875px | 0 |
| 1440×960 | 2× | 481px | 481px | 0 |
| 390×480 | Normal | 291.265625px | 285.265625px | 6px |
| 390×480 | 2× | 395.171875px | 317.171875px | 78px |
| 320×568 | 2× | 478.375px | 361.5625px | 116.8125px |

[All raw geometry and text coverage]({am}). All ten frames have zero horizontal document overflow. Every enlarged-text frame covers all rendered text and finite line heights at 2×, with root 16px and zoom 1.

"""
for w,h,s in [(1440,960,1),(1440,960,2),(390,480,1),(390,480,2),(320,568,2)]:
    atlas+=f"### {w}×{h}, {s}× text\n\nBefore:\n\n![Before: complete original session at {w}×{h}, {s}× text](before-{w}x{h}-{s}x.jpg)\n\nAfter:\n\n![After: same complete session and viewport](after-{w}x{h}-{s}x.jpg)\n\n"
atlas+="""## Native behavior and review scope

Weight follows 75 → 77.5 → Undo 75 → Redo 77.5 → one Save → Reload 77.5. Repetitions follow 5 → 12 → Undo 5 → Redo 12 → one Save → Reload 12. The recorded state is Saved locally before Reload. Exactly one original set changes its intended two values, revision and updatedAt; the other 97 records and every other field remain unchanged. Both original attachments retain full metadata and bytes: 17,346-byte JPEG and 12,834-byte PNG. A blank account restores all records and attachments; every owner remap is enumerated.

Cold161's sealed 86/100 remains attached to Atlas153. The unsealed cold176 observations concern the earlier frozen index-B1pGGHqu.js build. Its task was archived before report sealing. No independent score is assigned to this later deployed index-Cbyd7Id6.js build.

The complete report retains the original coach-margin regression, build-concurrency failures, first export-observer assumption and all corrected evidence.
"""
kanso=f"""# Kanso — capture evolution 165, actual integration 168

The short-phone capture keeps the destination readable beside Save, moves its attachment action into the existing header, and carries complete unfinished capture text, destination and original attachment through native workspace transfer.

[Operate Kanso](https://kanso.learning-shelf.workers.dev/) · [Implementation and matched measurements]({kr}) · [Exact actual integration, native transfer and deployment]({ki}) · [Independent cold169 judgment]({kv})

## Same unfinished capture, same viewport

Both frames use the complete original cold159 workspace and the same **204-character unfinished capture**, its Personal inbox destination, 390×480 viewport and measured 2× text. Full text remains inside the native textarea. The before image uses actual155. The after image uses candidate165; those scoped source changes are integrated into actual168.

The destination width changes **20.96875 → 222.984375px**. The separately operated integrated 320px view retains **152.984375px**. The final Save and destination share the existing footer. All measured integrated text and finite line heights are doubled, with root 16px, zoom 1 and zero horizontal document overflow.

Before:

![Complete unfinished capture before, 390×480 and measured 2× text](before-390x480-2x.jpg)

After:

![The same capture with its readable destination and existing footer](after-390x480-2x.jpg)

## Complete native transfer

The actual168 verification retains the full unfinished 204-character text, destination, original capture key and timestamps, attachment metadata and complete **14,259-byte PNG**. The source native ZIP is 101,516 bytes; the fresh re-export is 101,517 bytes. All original four notes, four notebooks, nine version payloads, thirteen binary payloads and original media are compared completely. Existing export-time, source-origin and attachment storage-path differences are recorded individually.

The actual frontend is deployed as index-BYX-kRhS.js / index-CtS7nYOw.css. All 766 served assets and the 16,343-byte service worker match the complete built bytes; the existing backend, container and environment remain unchanged.

## Independent judgment and remaining work

Cold169 seals **90/100** for the exact deployed168 input, including first impression **17/18**, daily adoption **No**, and sustained world-class **No**. Its original empty-page-link editing, offline capture and synchronization-feedback findings remain public. Candidate177 has not completed its final review and is not included in this release's result.
"""
for path,text in [(ap/'README.md',atlas),(kp/'README.md',kanso)]:
    assert not path.exists();path.write_text(text)
readme=repo/'docs/reviews/v08/release-checks/integration-171/README.md'
assert not readme.exists()
readme.write_text("# Training Atlas integration 171\n\n[Read the complete deployed frontend, native transfer, matched before/after and retained-failure report](final-report.md).\n\nDeployed entry: index-Cbyd7Id6.js. All 98 original records and both original media files pass the recorded native fresh-account restoration. The 320px measured-2× first set input gains 116.8125px of vertical space. Independent scores retain their exact operated build.\n")
for rel,old,new in [
('docs/reviews/v08/release-checks/integration-171/final-report.md','Its source is unchanged while review continues.','Its source remains unchanged. The review task was archived before its final report and score could be sealed; its Phase 1 draft remains unsealed.'),
('docs/reviews/v08/release-checks/integration-168/README.md','Independent cold169 is reviewing this frozen build with its own preregistered workload and scoring;','[Independent cold169](../../kanso-cold-169/phase1-sealed.md) seals 90/100 for this exact build, with first impression 17/18, daily adoption No and sustained world-class No;')
]:
    path=repo/rel;pre=path.read_text();assert pre.count(old)==1
    post=pre.replace(old,new);(E/(path.parent.name+'-'+path.name+'.before')).write_text(pre)
    assert path.read_text()==pre;path.write_text(post)
    (E/(path.parent.name+'-'+path.name+'.after')).write_text(post)
    (D/(path.parent.name+'-report.patch')).write_text(''.join(difflib.unified_diff(pre.splitlines(True),post.splitlines(True),fromfile='a/'+rel,tofile='b/'+rel)))
print(json.dumps({'caseReports':[str(ap/'README.md'),str(kp/'README.md')],'attributionUpdated':True}))
