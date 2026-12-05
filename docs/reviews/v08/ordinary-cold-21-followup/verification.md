# Verification ledger

| Requirement | Actual evidence / outcome |
|---|---|
| A10/P5/G4/H21 originals remain | Only A11/G5 candidates and H23 owned snapshots edited; P6 transferred to root |
| Same original data | Initial actual downloaded fixtures imported through each candidate UI into new contexts |
| All five viewports | Final normal/200% screenshots under A11final-matched-final, G5final-matched-final, H23final-matched-final |
| Root and element 2× font | 3515 samples; 0 font failures, 0 numeric computed LH failures; 25 native normal SELECT samples explicitly listed |
| Horizontal overflow | All 15 final viewport states: 0px |
| Actual actions | A edit/draft/save/repeat/archive/undo; G borrower/detail/edit/return/nav/history; H menus/preview/save/inbox/reply/archive/undo/analytics |
| Offline recovery | A tasting, G handoff note, H document and reply saved offline and read back after reload |
| Real downloads and fresh imports | A11-final-export.json, G5-final-export.json, H23-final-export.json; all new-context readbacks true |
| Long title readable | H22 title client84/scroll125; H23 client81/scroll81, same full value |
| H23 short primary click | Send rectangle y358 h52 bottom410 in 390×420 with 2× text; actual click succeeded |
| H23 homepage evidence | Final 3→7 Inbox; +132.3% clipped document text area; 0→1 Analytics Overview rows |
| Control audit | Final A/G default + dialog and H desktop + mobile Document actions: no findings |
| Nav contrast | Final ordinary 14px unselected nav ratio 5.559; selected Documents 9.502 |
| Syntax | Seven changed JS/SW files node --check exit0 |
| Repository gate | python3 scripts/check.py exit0; full stdout retained |
| Scores | Original frozen review untouched; no revised scores |

A snapshot contains raw rendered text and control rectangles. Visible in the helper's coarse control list means CSS boxes exist; it does not by itself mean a closed details child or modal background receives input. Actual actions used Playwright visibility/interactivity and scoped open dialogs. The interface audit and workspace meter account for closed details and hit-test coverage.

Final raw event log records actual click and keyboard commands. State was never injected, database files were not modified, and no requests were mocked. CSS font amplification is the only page mutation used for measurement, with each element's computed baseline recorded and restored afterward.
