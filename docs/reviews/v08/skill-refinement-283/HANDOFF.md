# Complete narrow reading and direct-file interaction — 283

The two changes repair the actual independent274 Skill probe while preserving its original four-field intent and all authored text.

## Source changes

1. production.css lets the full record's main content take a readable width before its value occupies the same line. Flex wrapping responds to the actual content width; the old16em-only stack threshold no longer leaves long value strings beside a69–78px reading column. Complete values and states wrap within their own available width.
2. material-system.py embeds the existing production motion module in the generated preview. The reusable production.mjs file is still supplied. A directly opened HTML file can execute its own inline module without fetching a module across Chrome's file-origin boundary. The preview remains explicitly an in-memory preview.

## Matched native results

The accepted native run uses separately spawned installed Google Chrome152.0.7977.82, matching the reviewer's runtime. At320px, both rows are279.39px wide before and after. The first main column changes69.14→255.39px and the second77.89→255.39px. Their heights change1124.38→403.12px and1162.06→421.97px. Every title, complete meta note and value string is directly equal to the unchanged authored intent.

Five HTTP pairs cover1440,390,320 and actual200% computed text at390/320. A sixth pair executes the same direct-file selection/edit actions: the original module import fails; the corrected file opens its native editor, preserves complete original fields, applies a complete edited note and reopens it. Reload returns the authored original, consistent with the preview's declared in-memory behavior.

Evidence is in evidence/v08/skill-refinement-283/native-system/results.json. The original native run using bundled Playwright Chromium also passed; its hidden-scrollbar launch defaults give a15px wider row, so its numeric results remain separate in native/. The published table and images all use the matching separately spawned installed Chrome.

The initial candidate forgot a local Path import and failed before rendering the after preview. Its source and failed materialize output remain in initial-candidate-material-system.py and materialize-results.json. The corrected command is recorded in materialize-qualified-2.json. The independent274 report and frozen275 input were not changed.

## Reproduction

Use the59-file before-skill or candidate-skill tree's scripts/design-catalog.py:

~~~sh
python3 scripts/design-catalog.py materialize --style field-notes --intent /ABSOLUTE/PATH/intent.json --out /ABSOLUTE/OUTPUT
~~~

Open the resulting material-preview.html directly, or serve the output directory and open the same file over HTTP. Select the second original record, edit its complete note, apply and reopen. The native-system.mjs script reproduces the accepted screenshot and interaction run with private port25720, owned Chrome debugging port25721, and owned profiles. It closes only its own processes.

source-map.json and candidate.patch identify the two exact changes. No new executable, dependency or validation mechanism is added to the Skill. The candidate remains59 source files. This implementation assigns no new independent grade; the original274 product88 and Skill27586 remain attached to their original inputs.
