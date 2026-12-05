# Native builder attempts

Original product/review stay sealed at a3fa2a8bf3a135096426839f6047ebd6ad3c5177 and 83678cd337e799ea6ce06126a7a7c7579fd1618c. These are follow-up builder attempts.

## Online 01 — candidate regression

[Run 47546348250](https://github.com/susuky/productive-ui/actions/runs/47546348250), job 145755711537, candidate 256b56d9ac84c536c09967a996a152424d88cf3f. Compile and installation succeeded. The normal test failed at the first title-field tap after the genuine empty start. Native test duration: 25.021 seconds. AX5 was skipped because its required original saved content had not been created.

The raw accessibility hierarchy reports the metadata ScrollView at x=32, y=192.3, width=338, height=0. Its title field is present at y=230.3 but is not hittable. This is a regression introduced by the builder's new metadata height preference. The correction keeps nonzero measurements and reduces child measurements using their maximum. UIKit note focus is also separated from SwiftUI metadata focus before the next native run.

The same original long input, caret-end, exact continuation, save/reopen, horizontal-bound and draft-truth assertions remain in the next attempt. A new-form screenshot is added before the first field tap.

Original archive: online-01/originals/native-cold-21-followup-47546348250.zip (64,188,132 bytes). Every raw export and complete workflow log remains under evidence/v08/native-cold-21-followup/online-01. No failed original is replaced.

## Offline 01 — same candidate regression before disconnection

Run 47546874415 at 1a95ef49f249086d6cf4c86566ff842afccd54c4 compiled and installed successfully. The external baseline returned HTTP 200. The title field was not hittable because of the same zero-height metadata region; test duration 26.253 seconds. The offline window never began. The complete 65,728,605-byte original artifact and raw output remain under offline-01.

## Online 02 — restored insertion point below the viewport

Run 47547847671 at fa36b2b9d29e58a76124d899b6e4c47a9e719ac6 fixed the metadata entry failure and reached exact original long-text input and draft relaunch. The draft-only home passed its no-search/no-empty-result checks. The original 1,659 UTF-16 units survived; the restored selection end remained 1,659.

The native caret assertion then failed: the text viewport was y=148, height=330; the restored caret was y=490, height=24. The native toolbar began at y=494. Initial typing had placed the caret at y=446; the restored content offset differed by the toolbar's 44 points. The original screenshot, all earlier and settled native geometry records, and the 119,850,022-byte original artifact are retained under online-02. Test duration: 139.273 seconds. Saving, search and AX5 were not reached in this attempt.

The correction reveals the actual selected caret before becoming first responder and after UIKit's completed keyboard-frame notifications. The read-only observer also records those real keyboard events, keeping earlier begin-editing events. The same visibility, selection-end and exact continuation assertions remain.

### Online 02 screenshot timing observation

Direct inspection of 13-normal-resumed-caret (5B4BDC67-C1CD-4AA3-AFE4-A1F91CBCD090.png) shows the final line and caret at the panel bottom in the later screenshot. The failed geometry is specifically the begin-editing sample followed by two main-loop turns; it did not include a completed-keyboard event. Both the early failed sample and later native image remain. The next version adds real keyboard-completion observations and the product's selection reveal at that transition. The visibility assertion remains unchanged.

## Offline 02 and 03 — online baseline timeout

Runs 47547847712 (fa36b2b9) and 47549190541 (8fbda880) compiled and installed. Their real HTTPS baseline to https://www.apple.com/ timed out with NSURLError -1001 before the app launched or any route was removed. Native test durations were 21.947 and 10.490 seconds. These attempts establish an infrastructure failure at the online precondition. All original artifacts and logs remain in offline-02 and offline-03.

The next control uses HEAD at the same Apple endpoint and allows 15 seconds for the online baseline. It keeps the positive HTTP success assertion, the three-second disconnected probes, the actual route removal, independent 90-second restoration schedule, original offline input and all write/relaunch/read assertions. No retry or synthetic response is introduced.

## Online 03 — normal journey completed; AX5 metadata overflow

Run 47549190577 at 8fbda880e27e8223cedbd7a6e201c1f762771a95 completed the normal original-input journey in 242.039 seconds: full body entry, draft relaunch, visible native caret after the keyboard-did-show event, direct continuation, expanded metadata, save/reopen, unchanged-record draft truth, body search, artwork save, and full reading through the actual end (3 swipes). The AX5 reader reached its actual end after 24 swipes. The collapsed note editor measured 560.7 points high.

The subsequent AX5 title-bound assertion failed: maxX 436.7 on a 402-point-wide screen (allowed maxX 403). The actual final-second screen-recording frame shows the title running beyond the right edge. This remaining product layout failure is preserved with the complete 432,635,289-byte archive and raw output. The compact date control imposes the wider metadata size; the next candidate displays a fully wrapping date button and opens a native wheel picker in a sheet.

The next run copies the unchanged actual Normal-documents/afterlight.json into a new simulator. It checks changed normal metadata, performs a real date-wheel change and save/relaunch/readback, and continues the remaining AX5 metadata/caret/continuation assertions. The already completed creation/search/artwork/long-reading journey stays in the original run. Original test functions remain available. The same text and caret/bounds assertions remain; the scroll locator now identifies the metadata ScrollView by its title field, and an additional small-drag capture records the full title end.

The original online_run.py wrote remaining-mode-not-run.txt with a normal-prerequisite message even after the Large mode failed. The mode-specific logs and test-exit-codes.txt show Normal=0 and Large=65. The runner message is corrected for future attempts; the original raw file stays unchanged.

## Offline 04 — actual disconnected write and readback completed

Run 47550295023 at 17b1fa6dfe32d7aec24d95b7b3ed1be644448b12 used the unchanged 8fbda880 App with the explicit HEAD baseline control. The actual baseline returned HTTP 200. An independently scheduled restore process acknowledged before host route removal. Native URLSession returned NSURLError -1009 with No network route before the write and after reopen. The app typed the original offline body, saved, terminated, relaunched and read the exact same body. The native test passed in 49.513 seconds. The control window was approximately 18:01:18–18:01:33 UTC; original host timestamps give the exact interval. Direct restoration completed and the host probe returned HTTP 200.

The complete 56,655,288-byte original artifact, native app JSON, screenshots, original probe responses and host route/restore records remain under offline-04. The next run observes the date-layout candidate using the same offline test.

## Offline 05 — current date-layout candidate completed

Run 47551483594 at fb80feae04e2946e4426e25ffc0b042e3e6dfaa8 repeated the bounded actual offline write/relaunch/readback with the current candidate. The native test passed in 46.780 seconds. The baseline was HTTP 200; both disconnected native probes returned -1009 / No network route. Automatic restoration acknowledged at 18:09:59.353489 UTC. The actual disconnected window was 18:10:02.026881–18:10:17.321572 UTC (15.295 seconds), followed by a successful direct route restore and HTTP 200 host probe. Exact original offline content is retained in the actual Documents/afterlight.json. The complete original artifact is 57,166,461 bytes; all original images, probes, route records and logs remain under offline-05.

## Online 04 — changed metadata, remaining AX5 and portable build completed

Run 47551483606 at fb80feae04e2946e4426e25ffc0b042e3e6dfaa8 restored the unchanged actual online-03 saved checkpoint. The normal metadata/date test passed in 83.390 seconds, including a real day-wheel change from 5 to 27 and exact date readback after save and relaunch. The remaining AX5 journey passed in 104.064 seconds. Title, venue and date all measured x=32, width=338 on the 402-point screen. The full title was read through its end by small native drags; the final metadata-date image shows the complete bilingual venue and wrapping date.

The AX5 native font was 53 points. Before continuation and after relaunch, the actual caret was y=406, height=64, within the y=148, height=330 clipped viewport. Selection ends were 1,675 and 1,691 UTF-16 units; the text view was first responder after the real keyboard-did-show event. Direct continuation, save, reader readback, editor reopen and unchanged-record draft truth all passed. The final actual JSON retains 1,699 UTF-16 units (the complete original plus all three named suffixes), the original artwork, and zero drafts.

The relative portable project then built Release successfully using project/build-simulator.sh. The original 66,385,233-byte archive, exact pre-interaction Debug Simulator executable, native geometry, saved JSON, screenshots and complete logs remain under online-04. App source is frozen at this revision.
