# Preserved first failures and attribution

The original artifacts were retained. No failure was silently retried into a passing result.

| First observation | Evidence | Resolution and product effect |
|---|---|---|
| An initial code-mode cell was replaced before the rubric write ran. | Task history; subsequent read job `1bc65b8503e04858a04b3a7761b7d388` observed the rubric path absent. | Reused the intended new-file request, wrote the rubric, then opened UI. No product had run. |
| First controller launch used an absolute cwd and was rejected before execution. | Job `f20afc2458d545bf9bc4d442e4c9161e`: path outside permitted workspace. | Corrected cwd to the project-relative `.`. Only one controller started: process `8c5b43d480fb442f9fabed800e4c1b71`, PID 2596447. No duplicate runtime. |
| One desktop native Undo did not restore the entire replacement heading. | `native-undo-redo-desktop.json`, action 06. | The mixed Chinese/English sequence was split into 12 native undo groups. All 12 undos restored the original; all 12 redos restored the replacement. |
| First plain-textarea attribution comparison did not match the product’s first undo. | `native-reference-attribution.json`, action 08. | The default narrow native textarea wrapped the first line, so Shift+End selected a different range. Repeated with a 680 px textarea: identical typed text, identical first undo, 12 steps back to original. `native-reference-matched-width.json`. Test setup error, no product penalty. |
| One phone native Undo did not return to the assumed pre-string value. | `phone-active-native-undo-redo.json`, action 16. | Native grouping retained the first letter after the inserted newline. An independent native textarea reproduced exactly the same state and returned to original in two steps. Product follow-up restored baseline exactly in two undos and the typed value exactly in two redos. `phone-native-reference-final.json`, `phone-native-complete-undo-redo.json`. |
| The artifact named `13-long-cue-reading-end.jpg` was captured during smooth scrolling. | Action 13 image and subsequent element bounds differ in title position. | Retained as the original long-reading frame, not used as proof of a settled bottom position. The action was visible during reading; completion of the long cue and advancement were separately observed. |
| Some transport write/read jobs were queued briefly. | Durable job IDs in task history, including `53548d63481b478dba103f423d4194a6`, `3027e1f7e3f5469ab805b371e39b9736`, `17aa2ffdcfe84ccaa8fc49983b2a04fe`. | Observed the same jobs and same process cursors. No duplicate mutations or replacement exec processes were started. |

All application interactions used visible controls and native input. Complete candidate source remained read-only. No confirmed product defect resulted from these first failures.
