# Skill374 — replay

Use a working copy of the complete product directory. Keep the supplied before, first-working-source and after directories intact.

## Application

Run the included run.py with Python 3. The application uses no npm runtime dependency.

For the matched original comparison, use the complete before product and the after app against copies of before/runtime/day.json. The exact matched input pair is recorded in matched-inputs.json. The final after/runtime/day.json includes the actual new work produced during continuation and the cold run.

## Ordinary route

1. Select 06:10, read the complete note, scroll 400px on a phone, return to the day log and select the same observation.
2. Open Edit note. Save unchanged, then insert a complete phrase and use native Undo/Redo.
3. Save a meaningful correction, Undo it, correct 12:35, return to 06:10 and Redo.
4. In two independent browser contexts on the same service, leave pending text in different observations. Save one shared correction and return to the other client.
5. Export through the existing ⋯ → Download day. Open the actual JSON to inspect all records, drafts, history, workingCopies and actionHistory.
6. Start a fresh --empty service with a new runtime path and browser context. Import through Open day file. Immediately export and compare complete values.
7. Continue the single available draft through its existing action. Add meaningful work, save and reload. Export that native file into a second truly empty runtime, then continue another note.
8. Close the whole browser and services. Restart the local service and same browser profile with external HTTP(S) unavailable before navigation. Read the pending text, add a correction, save, reload and download the complete native file.

The task exposes only three spot water-level readings. Keep those actual values and all original text.

## Browser evidence

The existing review tools are copied into .artifacts/skill-refinement-374/review-tools. controller.mjs accepts newline-separated JSON containing id and code; its context, page, filesystem and existing text-enlargement, workspace measurement and audit helpers are available through review. Configure REVIEW_PROJECT_ROOT, ATLAS_REVIEW_ROOT, REVIEW_EVIDENCE_DIR, REVIEW_TOOLS_NODE_MODULES and REVIEW_BROWSER_PATH for the review workspace.

actions.jsonl contains the full executed browser code, exact results and failures. steps/ contains the actual construction and orchestration sources, including the retained failed attempts; these are the historical session steps with shared controller variables. The ordinary route above is the neutral replay path in a new working copy.

Two text-enlargement modes use text-enlargement.mjs with factor2 and includeRoot true/false. Native Chrome200 used Xvfb374 and xdotool browser shortcuts, with CSS/visual scale recorded. The first and repaired native captures remain together.

For the existing local-service offline path, controller-local-offline.mjs starts Chromium with an unreachable external proxy and its ordinary loopback bypass. The recorded first external navigation failed before the local app was opened. It does not require a remote account.

All complete input/output/native values, full UI text readbacks, original sources, first failures and screenshots are retained in the delivery. The 377 visual choice and the 361/364 reports retain their original scores.
