from pathlib import Path
from datetime import datetime,timezone
import json,shutil,subprocess,difflib
base=Path("/home/nvidia/ping/productive-ui")
ev=base/"evidence/v08/ordinary-repairs-17"
report=base/"docs/reviews/v08/release-checks/home-18"
stamp=datetime.now(timezone.utc).isoformat()
paths=json.loads((report/"before-snapshot.json").read_text())["paths"]
changed=[]
patch=[]
for rel in paths:
    src=base/rel
    dest=report/"after"/rel
    dest.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(src,dest)
    before=(report/"before"/rel).read_text()
    after=src.read_text()
    if before!=after:
        changed.append(rel)
        patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile="before/"+rel,tofile=rel))
(report/"source.patch").write_text("".join(patch))
gate=subprocess.run(["git","diff","--check","--",*paths],cwd=base,text=True,capture_output=True)
assert gate.returncode==0,gate.stdout+gate.stderr
prov={
 "frozen_at":stamp,
 "reviewer":"/root/ordinary_gear_cold_17",
 "task_id":"ce4ea6ed8fdc457dae71262fe70335c8",
 "scope":"Concrete repairs after blind verdict 17; no new score",
 "blind_verdict_frozen_at":"2026-12-05T06:40:58.901830+00:00",
 "source_before_at":"2026-12-05T07:05:27.041670+00:00",
 "first_source_edit_at":"2026-12-05T07:08:29.654665+00:00",
 "changed_files":changed,
 "baseline_state":"Current HOME after parent lower Atlas/Kanso image integration, before HOME18 edits",
 "urls":["http://127.0.0.1:5840/","http://127.0.0.1:5840/#compare-title","http://127.0.0.1:5840/#work","http://127.0.0.1:5840/studies/margin/","http://127.0.0.1:5840/studies/margin/?view=list","http://127.0.0.1:5840/studies/festival/","http://127.0.0.1:5840/studies/festival/?view=plan"],
 "browser":{"worker_process_id":"792a34f458694986b9be89c72f242e1e","private_context":"HOME18","pages":["home","hfilm"],"viewports":[[1440,1000],[390,844],[320,700],[390,480]],"text_200":"Responsive viewport settles, then all computed font sizes are snapshotted before any mutation; each element receives its own original size times two."},
 "metric_source":{"file":"docs/results.md","measurement_at":"2026-12-04T12:32:03.134Z","viewport":[1440,900],"before_complete_conversations":4,"after_complete_conversations":8,"use":"Existing documented result moved into the existing hero description area; no rerun or new performance claim."},
 "inputs":{"Margin":"The Shape of a Quiet Day by Mara Ellis, saved once through the visible book details flow; reading list reloaded before and after gallery round trip.","Afterimage":["The Shape of Everyday, 11:00-12:10, Hall 1","Letters in Motion, 11:40-12:35, Studio"],"Afterimage_result":"2 screenings, 125 min, 30 min overlap (11:40-12:10)."},
 "continuity":json.loads((ev/"HOME18-gallery-continuity.json").read_text()),
 "first_view_bounds":json.loads((ev/"HOME18-current-firstview-bounds.json").read_text()),
 "gallery_link_bounds":json.loads((ev/"HOME18-gallery-link-bounds.json").read_text()),
 "keyboard_and_clipboard":json.loads((ev/"HOME18-keyboard-copy.json").read_text()),
 "git_diff_check":{"exit_code":gate.returncode,"output":gate.stdout+gate.stderr},
 "raw_evidence":"evidence/v08/ordinary-repairs-17/",
 "failed_probes_and_corrections":[
   "Two matching Margin Explore book controls: corrected to the first hero control.",
   "Reading list accessible name is 'Reading list, 1 book'; corrected to the actual list control.",
   "After edit, the existing private browser retained pre-edit CSS and previously opened HTML. HOME18-after-* captures and the invisible-proof probe are retained as stale-cache attempts. Current captures use home.css?v=18; Margin CSS uses v08.css?v=18. CDP Network.setCacheDisabled refreshed previously visited document responses before the matched continuity run.",
   "A footer locator matched both site and dialog footers; corrected to .site-footer.",
   "Copy button accessible name is 'Copy installation command'; corrected to that actual name.",
   "An immediate URL assertion after keyboard Enter read the prior navigation state; the following attempt confirmed navigation with wait_for_url. The original assertion and its follow-up are retained.",
   "The first keyboard-copy screenshot captured the prior scroll position; clipboard contents were correct. The final install-visible screenshot explicitly scrolls the button into view before keyboard activation.",
   "The first functions.exec construction of the freeze writer had a JavaScript template-string syntax error before any tool ran. It was corrected by using plain path typography in the report text."
 ],
 "frozen_phase1_files_unchanged":["docs/reviews/v08/ordinary-and-gear-cold-17/first-verdict.md","docs/reviews/v08/ordinary-and-gear-cold-17/criterion-ledger.json","docs/reviews/v08/ordinary-and-gear-cold-17/provenance.json"]
}
(report/"provenance.json").write_text(json.dumps(prov,ensure_ascii=False,indent=2)+"\n")
readme="""# HOME18 — measured result and return to the gallery

Frozen: {stamp}

## Delivered

The existing hero description now presents the documented **4 → 8 complete conversations visible** result and links directly to its comparison. The metric says which 1440 × 900 inbox measurement it describes. It replaces the former generic supporting sentence within the existing hero area.

Margin and Afterimage now provide a visible **Productive UI gallery** link in their existing footers. Margin replaces two decorative footer sentences; Afterimage replaces the duplicate footer programme link while its programme navigation remains available. No new permanent utility row was added.

Five current source files changed: docs/index.html, docs/home.css, docs/studies/margin/index.html, docs/studies/margin/v08.css, and docs/studies/festival/index.html. The before/ and after/ snapshots and source.patch preserve the matched source state. The Festival CSS snapshot is included for context and is unchanged.

## Evidence and measured outcomes

| Viewport | Metric bottom | Working product bottom | Installation + links bottom |
| --- | ---: | ---: | ---: |
| 1440 × 1000 | 502.59 px | 677 px | 677 px |
| 390 × 844 | 276.41 px | 563.75 px | 686.53 px |
| 320 × 700 | 242.16 px | 448.50 px | 563.28 px |

All three first views show positive painted bounds for the metric, working product, command, and existing installation links. Document width equals viewport width. The desktop elements also fit within 900 px height. The metric uses the measured inbox results already recorded in docs/results.md at 2026-12-04T12:32:03.134Z.

Matched screenshots are in evidence/v08/ordinary-repairs-17/:

- HOME18-before-1440.png, HOME18-before-390.png, HOME18-before-320.png
- HOME18-current-1440.png, HOME18-current-390.png, HOME18-current-320.png
- HOME18-Margin-before-footer.png / HOME18-Margin-after-footer.png
- HOME18-Afterimage-before-footer.png / HOME18-Afterimage-after-footer.png
- HOME18-Margin-returned-saved.png, HOME18-Afterimage-returned-saved.png
- HOME18-Margin-320-footer.png, HOME18-Afterimage-320-footer.png
- HOME18-Margin-text200-footer.png, HOME18-Afterimage-text200-footer.png
- HOME18-390x480-text200-proof.png, HOME18-390x480-text200-install-visible.png

The current desktop, 320 px, footer, and enlarged-text screenshots were visually inspected.

## Actual actions and continuity

A private browser saved **The Shape of a Quiet Day** in Margin, opened the reading list, and reloaded it. The same browser saved **The Shape of Everyday** and **Letters in Motion** in Afterimage, opened My day, and reloaded the two-screening plan with its 30-minute overlap. These records were created before the source edit.

After the edit, each product returned through its visible gallery link, selected its product tab, opened the working product, reopened its saved view, and reloaded. Reading-list count remained **1**; plan count remained **2**. Full serialized localStorage values before and after each round trip were equal. Source changes touch HTML and CSS only.

At 320 px and at 390 × 480 with independently doubled computed text, both gallery links had visible in-viewport rectangles and passed center-point hit testing. Margin's enlarged link was 26 px; Afterimage's was 24 px. Keyboard Enter reached /#work from both. No horizontal overflow occurred.

At 390 × 480 with independently doubled text, keyboard Enter on the installation button copied the exact command:

~~~sh
npx skills add "susuky/productive-ui#skill" --skill productive-ui
~~~

Clipboard contents were read and compared. The metric link reached /#compare-title by keyboard. The final install screenshot shows the focused copied button and command together.

## Probe corrections

All failed browser probes remain in the shared raw failed-probes.jsonl and commands.jsonl. Initial stale-cache captures named HOME18-after-* are retained and superseded by HOME18-current-*. After observing old stylesheet rules in an already open private context, the changed stylesheets received explicit revision URLs. Previously visited HTML was refreshed with browser cache disabled before continuity validation.

Locator corrections, a premature URL assertion after keyboard navigation, and the first keyboard-copy screenshot's prior scroll position are recorded in provenance.json. The corrected probes use actual accessible names, wait for the navigation destination, and explicitly scroll the control into view.

## Handoff

Scoped git diff --check passed. Browser page-error collection was empty through the final validated interaction. The existing 5840 server and ordinary user storage remained intact; all entered work used private contexts. No application data key, application JS, fixture, manifest, original benchmark app, or frozen Phase1 score was edited.

This is a concrete repair record. The original HOME17 score remains frozen. Parent handles publication and the next independent review.
""".format(stamp=stamp)
(report/"README.md").write_text(readme)
(report/"FREEZE.md").write_text("# HOME18 freeze\n\nFrozen at **"+stamp+"**.\n\nThe current source and matched after/ copies, source.patch, README.md, and provenance.json define this repair. Original Phase1 review17 files and scores remain unchanged. No score was assigned to this repair. Raw browser observations and corrections are retained in evidence/v08/ordinary-repairs-17/.\n")
(ev/"HOME18-freeze.json").write_text(json.dumps({"frozen_at":stamp,"changed_files":changed,"report":str(report.relative_to(base))},indent=2)+"\n")
print(json.dumps({"frozen_at":stamp,"changed_files":changed,"report":str(report),"diff_check":gate.returncode}))
