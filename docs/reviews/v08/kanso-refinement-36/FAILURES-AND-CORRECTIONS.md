# Preserved attempts and corrections

All paths below are relative to evidence/v08/kanso-refinement-36 unless otherwise stated.

| Attempt | Actual outcome | Correction and retained evidence |
|---|---|---|
| Initial task_create used project productive-ui | Authorization rejection; no task created | local/productive-ui succeeded. source-baseline.json preserves both attempts. |
| Initial source search assumed Sidebar.tsx | rg exited 2 because the file does not exist | Read actual WorkspaceNavigation.tsx. This is a source-location mistake. |
| Close Settings after native workspace import | Import had already closed the dialog and opened a note; locator timed out | kanso-failure-002.json/png retained. Home opened through its visible control. |
| Wait for home rows immediately after import | First note was open; locator timed out | kanso-failure-003.json/png retained; actual Home then displayed all 17 notes. |
| Observation helper awaited all animation.finished promises | Browser command stalled | observation-helper-stall.json; kanso-failure-009.json. Owned browser cancelled/-9; earlier original screenshot preserved. |
| Helper restricted wait to finite animations | Second command also stalled | observation-helper-stall-02.json; kanso-failure-010.json. Owned browser cancelled/-9. |
| Early animation diagnosis | Infinite-animation explanation was not established | observer-font-animation-diagnostic.json shows loaded fonts and ten finite running animations. observation-corrections.json records this correction; final helper waits two rendered frames, typography settles fonts separately. |
| Code-mode string included unescaped Markdown backticks | JavaScript parsing failed before a host command ran | No host mutation. Corrected command applied the intended home change. |
| Candidate01 mobile framing | Vertical utility cluster charged as top occupancy; true2× available height became negative and content was obstructed | candidate01-phone-findings.json; all candidate01 screenshots/native files/measurements retained. Full private source-candidate-01 and dist-candidate-01 remain frozen. |
| Original phone overlap observer | Transparent App-bottom-bar wrapper counted as occupied space | v2 measures its visible Island. Candidate01 native-text screenshot actually shows content above the panel; its original overlap count remains. Baseline active panel DOM and screenshots show the real baseline obstruction. |
| Intended single-object pointer move after Escape | All 18 remained selected and moved rigidly | candidate02-pointer-* contains actual +40x/-20y translation and exact authored-state Undo. Actual blank-canvas selection clearing preceded candidate02-single-move-*. |
| Old typography snapshot after reading rerender | 24 disconnected, 37 added; 7 font and 3 numeric line-height mismatches | Original reading-rerender JSON retained. Restore + fresh all-HTMLElement snapshot yielded complete measurement with zero mismatches. |
| Old typography snapshot after opening original note | 296 disconnected, 133 added | Original source-rerender JSON retained. Restore + fresh complete measurement passed. |
| Native wiki reference ID/time regeneration during Move | Same behavior in untouched baseline and candidate | existing-wiki-reference-full-records.json and full workspace differences retain all values. No record normalization or hidden exclusion. |

The replay directory contains the actual final driver/helpers/touch journey plus the two failed settled helper bodies preserved from their recorded execution inputs. Browser commands and outputs remain in browser-command-log.jsonl and browser-output.jsonl. All complete native downloads are retained, including duplicate event captures alongside deliberately named exports.
