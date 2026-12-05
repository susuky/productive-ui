# Afterlight refinement 1 — native builder record

This work follows the sealed independent review at `83678cd337e799ea6ce06126a7a7c7579fd1618c`. The original product, rubric, 87/100 verdict and adoption comparison remain unchanged. This document records a separate implementation and its actual native observations. No new score is assigned.

**Frozen application, project and test revision:** `fb80feae04e2946e4426e25ffc0b042e3e6dfaa8`.

[Simulator executable](../../../studies/plain-brief-native/refinement-1/downloads/Afterlight-simulator.app.zip) · [Portable source package](../../../studies/plain-brief-native/refinement-1/downloads/Afterlight-source.zip) · [Before / after](before-after.md) · [All attempts](attempts.md)

## What changed and why

The original journal already handled the exhibition/artwork relationship, local writing, saved data and broad text search. This refinement concentrates on the four deductions that affected actual use.

| Observed issue | Implementation decision | Native evidence |
| --- | --- | --- |
| Expanded AX5 metadata extended horizontally beyond the phone. | Keep metadata in a bounded scrolling region. Display the full date as wrapping text and open the native wheel picker from that same date target. | Online-04 reads the complete title through its end, then shows the full bilingual venue and date. Title, venue and date each measure x=32, width=338 on the 402-point phone. Online-03 retains the earlier failed compact-picker attempt. |
| A collapsed editor left substantial space unused, and relaunch did not reliably reveal the insertion caret. | Let a native text view fill the remaining height, preserve its UTF-16 selection with the draft, and reveal the selection on actual viewport and keyboard transitions. | Online-03 normal continuation and online-04 AX5 continuation passed. The AX5 collapsed editor is 560.7 points high; the original review measured a 300-point editor. |
| A draft-only home displayed an empty-result state alongside the draft. | Show the draft and existing add action. Introduce search after there is saved content to search; show an empty-result state only for a nonblank unmatched query. | Online-03 terminated after the original long input, relaunched into the actual draft-only home, resumed it and continued without retapping the note. |
| The opening composition concentrated its content and action near the top. | Keep the paper/ink identity, tighten the saved exhibition folio, and place the initial action at the bottom of the available viewport. | Both rendered compositions are preserved. The selected composition is preserved in online-03 and the current-candidate offline-05 first capture. |

The editor uses `UITextView` through `UIViewRepresentable` so the existing iOS 17 deployment target can retain native selection, scrolling and keyboard behavior. It uses the preferred body font and Dynamic Type. Metadata stays in SwiftUI. Changing focus, selection or expansion on an unchanged saved record does not create a draft; content differences do.

## Established native observations

[Online-03](https://github.com/susuky/productive-ui/actions/runs/47549190577) uses App source `8fbda880e27e8223cedbd7a6e201c1f762771a95`. It starts with a genuinely empty app and the original independent review input: 1,656 Unicode code points / 1,659 UTF-16 units, with Traditional Chinese, English, Japanese, Greek, Arabic, Korean and emoji.

The normal journey passed in 242.039 seconds. It entered the complete title, venue and original reflection; terminated and resumed the draft; appended the named normal continuation at the retained insertion point; saved and reopened; searched for a word inside the reflection; created the original artwork entry; and read the exhibition reflection through its actual final line. The final reading position required three upward swipes. Exact native field and reader strings were asserted throughout.

At the normal resumed caret, the native viewport was x=16, y=148, width=370, height=330. The caret was y=446, height=24, with selection end 1,659 and the text view still first responder. The read-only observation recorded the real `keyboard-did-show` event. Earlier begin-editing samples remain in the raw JSON.

At AX5, the same saved reflection reached its actual end after 24 upward swipes. Opening the editor produced a 560.7-point working area. The next title-bound check failed because maxX was 436.7 on the 402-point-wide phone. The original screen recording visibly retains the overflow. That failure motivated the separate date presentation in the next candidate.

## Real offline observation

[Offline-04](https://github.com/susuky/productive-ui/actions/runs/47550295023) used the unchanged `8fbda880` App. Its original baseline HEAD request to Apple returned HTTP 200. An independent process acknowledged its automatic restoration schedule at 18:01:16.805785 UTC, before the host default route was removed.

The exact disconnected window was 18:01:17.974837–18:01:33.288446 UTC: 15.314 seconds. Native URLSession reported NSURLError -1009 and “No network route” both before writing and after reopening. During that window the app entered, saved, terminated, relaunched and read back:

> OFFLINE21。斷線時記下的雨，重新開啟後仍在。

The actual saved JSON contains that exact text. The native test passed in 49.513 seconds. Direct route restoration returned exit 0 and the subsequent host probe returned HTTP 200. The original automatic schedule, route commands, native probes, app JSON, screenshots and logs remain together in the evidence directory.

Offline-02 and offline-03 failed the online baseline before any route removal or app interaction. The next harness changed only the baseline method to HEAD and its online timeout to 15 seconds; negative probes retain their three-second timeout. The original failures remain available.

## Sources and actual captures

The original input is in [original-input.json](../../../../evidence/v08/native-cold-21-followup/original-input.json). Native screenshots were copied without content edits; their exact original exported filenames, run and revision are recorded in [screenshot-provenance.json](../../../../evidence/v08/native-cold-21-followup/screenshot-provenance.json).

Before images are copied from the original candidate and sealed review. Their paths and versions are in [before-provenance.json](../../../../evidence/v08/native-cold-21-followup/before-provenance.json). [attempts.md](attempts.md) records every failed and successful attempt, including the zero-height metadata regression, early caret observation timing and AX5 overflow.

The applied design skill is Productive UI at `30618517c06e83e094aae76712bcd64a9c007d35`. Exposure and source reads are recorded in the builder brief and exposure log. The Apple Journal launch image informed the opening action and collection hierarchy. The actual native captures determined the implementation corrections.

## Current candidate verification

[Online-04](https://github.com/susuky/productive-ui/actions/runs/47551483606) and [offline-05](https://github.com/susuky/productive-ui/actions/runs/47551483594) both use the frozen `fb80feae` App source.

| Observation | Result and direct evidence |
| --- | --- |
| Changed normal metadata | Passed in 83.390 seconds. The actual day wheel moved from 5 to 27. The displayed date survived save, termination and relaunch. Title, venue and complete original reflection remained exact. |
| Full AX5 metadata | Passed. The title is 338 points wide and 436 points high; small native drags read it through its final line. The final metadata-date capture shows the complete bilingual venue and the complete wrapping date. |
| AX5 editor workspace | x=16, y=263.3, width=370, height=560.7 with the keyboard hidden. |
| AX5 caret before continuation | Actual font 53 points, selection end 1,675, first responder true. Caret y=406, height=64 lies inside the y=148, height=330 clipped viewport after the real keyboard-did-show event. |
| AX5 caret after interruption | The app was terminated and relaunched. Selection end 1,691 and the same visible caret bounds were retained. The next sentence was typed directly into the current insertion point. |
| Final durable content | The actual saved JSON contains 1,699 UTF-16 units: the complete original reflection plus the three named suffixes. It retains the original artwork and zero drafts. The reader and reopened editor matched the exact expected string. |
| Current-candidate offline | Passed in 46.780 seconds. HTTP 200 baseline, then real No network route errors before writing and after exact save/relaunch/readback. Independent restoration acknowledged before disconnection. The actual outage lasted 15.295 seconds; direct restoration and the subsequent HTTP 200 probe succeeded. |
| Portable source build | The relative Xcode project built Release successfully through `project/build-simulator.sh`. The complete original build log is included in online-04. |

Online-04 begins from the unmodified actual `Normal-documents/afterlight.json` produced by online-03. Its checkpoint provenance is included. The earlier empty-start creation, search, artwork and long-reading observations remain in online-03. The later run covers the changed date operation and remaining AX5 tasks using that real saved content.

The current offline window is 18:10:02.026881–18:10:17.321572 UTC. The restore process acknowledged at 18:09:59.353489 UTC. The actual JSON and all native/host network observations are retained under offline-05.

## Frozen delivery

The Simulator download is the exact Debug app ZIP archived by online-04 before installation and interaction. It starts empty on a fresh Simulator. The source download contains the complete relative Xcode project, application, native UI tests, build script, state model, README and repository license. The Release build is a separate successful build of that relative project; the downloadable executable is the tested Debug build.

Native environment: macOS 26.7.2, Xcode 26.6, iOS 26.5, arm64 iPhone 16 Pro Simulator, 402 × 874 points, light appearance, normal Large text and Accessibility XXXL. The project deployment target is iOS 17.

The public [run index](../../../../evidence/v08/native-cold-21-followup/run-index.json) identifies every run and original archive. [Source changes](../../../../evidence/v08/native-cold-21-followup/source-changes.patch) compare the frozen initial candidate with this refinement. [public-integration-files.txt](public-integration-files.txt) lists the exact publication scope.

## Remaining limits and design tradeoffs

Long metadata at AX5 uses its own bounded scroll area; the screenshots show the title in successive positions and then the venue/date section. The date target opens a standard native wheel sheet. That sheet retains the platform control typography at AX5; the editor date itself is enlarged and wraps. A fresh reviewer can assess the discoverability and comfort of those interactions from the frozen executable.

The observed runtime covers one iPhone Simulator size, two text settings, one long exhibition with one artwork, and the short real offline case. Physical-device keyboard/IME composition, VoiceOver speech, other iPhone widths and execution on iOS 17 are outside these recorded journeys. These are the useful next runtime conditions for the independent acceptance review.

The first-view composition was selected after actual native captures of both alternatives. Its visual quality and the broader adoption/world-class judgment remain for the next independent reviewer.
