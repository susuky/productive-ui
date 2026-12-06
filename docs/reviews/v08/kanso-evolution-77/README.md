# Kanso evolution 77

**Frozen candidate: build 8. Native source-to-transfer comparison passed for all four complete notes, three notebooks, twelve versions, one relationship and all twenty-one ZIP entries.** The independent cold72 verdict remains sealed at 93/100; this implementation assigns no new score.

Task: bb536fc1e5d94fbfaec9741e37f64895. Project: local/productive-ui.

## Read the result

- [Implementation report](implementation-report.md): seven original issues, the extra shortcut/ARIA corrections, composition decision, native data ledger and remaining observed findings.
- [Complete frontend patch](frontend-source.patch).
- [Exact changed-path manifest](../../../../evidence/v08/kanso-evolution-77/frontend-source-change-manifest.json).
- [Complete before and after text for every changed frontend file](../../../../evidence/v08/kanso-evolution-77/frontend-source-before-after.json).
- [Source-before manifest](../../../../evidence/v08/kanso-evolution-77/source-before-manifest.json) and [source-after manifest](../../../../evidence/v08/kanso-evolution-77/source-after-manifest.json).
- [Complete source / expected / actual native values](../../../../evidence/v08/kanso-evolution-77/complete-source-expected-actual.json).
- [Final source-to-transfer comparison](../../../../evidence/v08/kanso-evolution-77/native-final-source-to-transfer-comparison.json).
- [Final source native ZIP](../../../../evidence/v08/kanso-evolution-77/final-source-export.zip) and [fresh-account export after whole-browser closure](../../../../evidence/v08/kanso-evolution-77/transfer-after-whole-browser.zip).
- [Resource closure and cleanup](../../../../evidence/v08/kanso-evolution-77/resource-cleanup.json).

The before build is /home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-68/dist-integrated-actual. The final build is /home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-77/dist-final. Its build log is [build-attempt-8.log](../../../../evidence/v08/kanso-evolution-77/build-attempt-8.log).

The actual project was read only. The isolated candidate began with all current frontend and backend source, including concurrent database toolbar work. Eleven frontend files changed; every other baseline source file is byte-identical. The actual project later changed src/App.tsx and src/workspace-modern.css concurrently. Integrate those two paths using their complete preimages and the exact patch. Keep the actual project's concurrent changes.

## Repeat the native workflow

Run from /home/nvidia/ping/productive-ui:

~~~sh
/home/nvidia/ping/markword/.venv/bin/python docs/reviews/v08/kanso-evolution-77/replay-native.py --run-name repeat-001
~~~

Use an unused run name. Ports 22977–22980 must be free. The runner launches the frozen build against two new empty data directories, imports through Settings and the native file chooser, performs the complete middle edit / Undo / Redo / save / reopen workflow, follows the inline link, searches consecutive results, adds the retained tag, moves the reading note, prepares the native offline download, closes the whole browser before its first offline navigation, appends the exact retained paragraph, closes and reopens again, operates the notes switcher and direct sidebar, exports, transfers into a second empty account, closes the whole browser again and compares every exported field and entry. It closes its own browser and runtimes in finally.

Output paths are .artifacts/kanso-evolution-77/replays/repeat-001 and evidence/v08/kanso-evolution-77/replays/repeat-001. The runner imports the retained native input and writes only these new owned directories. It reuses the isolated candidate's dependency links.

The assembled runner has been syntax checked. Its component stages and the final-build workflow were operated in this task; the exact original commands and failed attempts remain in [worker-commands.jsonl](../../../../evidence/v08/kanso-evolution-77/worker-commands.jsonl) and both worker transcripts. The final evidence comes from the recorded operated run.

Individual replay/inspection files:

- [Native daily workflow](native-daily-workflow.py).
- [Offline whole-browser workflow](offline-workflow.py).
- [Final-build offline edit / Undo / Redo / Undo replay](final-offline-replay.py).
- [Four viewport measurements](layout-probes.py) and [dynamic tags/search measurements](dynamic-and-a11y.py).
- [Exact original-computed-size enlargement stylesheet](enlarge-text.js).
- [Complete authored-state comparator](compare-authored-complete.py).
- [Native ZIP and recursive field comparator](compare-native.py).
- [Isolated runtime launcher](runtime.mjs).
- [Source artifact generator](export-source-artifacts.py).

The text probes create a fresh page for every state. HTML/root remains 16px with zoom 1; every nonroot Element gets exactly twice its original computed fontSize and numeric lineHeight. Native appearance, field-sizing and minimum-width rules remain in force. Original and resulting values are recorded per element, including native inputs.

## Composition and reference

[Composition decision](composition-decision.md) and [same-input measurements](../../../../evidence/v08/kanso-evolution-77/composition-comparison.json) compare the actual A and B layouts at ordinary desktop and phone text sizes. A retains 360px more desktop reading height and 300px more phone reading height.

The operated reference is [Minutes, source state](https://oil-ui-gallery.vercel.app/works/minutes/live/index.html?state=source), discovered through [OilUI workspace guidance](https://ui.oiloil.org/en/guide/dashboard-workspace-design/). The action was “Show surrounding conversation” in the 12:08 source context. Its key [expanded-context screenshot](../../../../evidence/v08/kanso-evolution-77/oil-minutes-context-expanded.png) records a persistent work object alongside the source context.

The shipping productive-ui skill used at implementation start is captured verbatim in [shipping-SKILL.md.txt](shipping-SKILL.md.txt). The independent assessment and nine official alternatives remain in [cold72 Phase 2](../kanso-cold-72/phase2-assessment.md); [seven exact cold72 reproductions](../kanso-cold-72/deduction-reproduction.md) and [sealed verdict](../kanso-cold-72/sealed-ui-verdict.md) are unchanged.
