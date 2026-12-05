# Afterlight — sealed independent native product verdict

## Decision

**87/100. Strong adoption for the personal exhibition-journal task; the preregistered world-class threshold is not met.** I would use this product at ordinary text sizes. Its capture, recovery, local storage and retrieval are useful and trustworthy in the observed journeys. The next release should fix large-text editing and the draft-only empty state before presenting the experience as world-class.

This verdict was completed before reading Productive UI's shipping skill, competitor sources, builder conclusions, or previous reviewers. The first visual verdict remains **16/20**, sealed in f6412a62214732acbc0c7fa1a1737ade579a501f. The rubric and original input were committed earlier in 4ab533ef0970066165ed956724c13d699dcde454. See [preregistration](preregistration.md) and [observation method](method.md).

The evaluated candidate is a3fa2a8bf3a135096426839f6047ebd6ad3c5177. Every native attempt uses the supplied Afterlight-simulator.app.zip binary, substituted into independently built XCUITest products. The application source and delivery ZIP remain unchanged. The environment is an arm64 iPhone 16 Pro Simulator, iOS 26.5, Xcode 26.6 on macOS 26.7.2. Each CI run starts with a newly created simulator.

## Score against the frozen rubric

| Dimension | Score | Basis |
| --- | ---: | --- |
| Visual composition and character | 16/20 | Sealed first impression: hierarchy 5/6, typography 4/6, material/color 4/4, task identity 3/4. Warm paper, dark ink and editorial hierarchy fit a private museum journal. Some oversized framing and text beneath translucent navigation reduce refinement. |
| Capture and navigation | 23/25 | First action 6/6, exhibition/work model 6/6, writing/keyboard 5/7, completion/recovery paths 6/6. The main flow is clear. Resuming the long draft returns to the beginning with metadata expanded; the writing viewport is bounded rather than making fuller use of the available space. |
| Persistence and interruption | 20/20 | Empty first start 3/3, exact draft recovery 6/6, exact save/reopen 6/6, directly observed offline use and repeated native execution 5/5. Original title/body equality passes, including the reopened large-text editor. |
| Retrieval | 13/15 | Own-content search 6/6, navigation 4/4, empty/results behavior 3/5. Both exhibition-note and work-note tokens retrieve the parent exhibition; the work result includes a useful matching excerpt. A draft-only home incorrectly displays No results with an empty search. |
| Long reading and accessibility | 15/20 | Ordinary multilingual reading 7/7, largest Dynamic Type 3/7, semantics/touch/focus 5/6. The full text is readable to its actual end at both sizes. AX5 expanded metadata clips horizontally, and the collapsed editor exposes few lines in a fixed 300-point text area despite unused space below. Controls have meaningful labels and successful native taps; a complete VoiceOver focus traversal was not exercised. |
| **Total** | **87/100** | Strong-adoption threshold: 80. World-class threshold: 90 with every dimension at least 80% of its weight. Long reading/accessibility is 75% of its weight. |

The functional core gates pass: genuinely empty start, original long draft recovery, exact saved material after relaunch, distinctive body-token search, reading to the final marker at ordinary and accessibility sizes, reachable save/close actions, and unchanged candidate implementation. The quality shortfall is visible in the editing and empty-state screens.

## What the product does well

The ordinary reading view remains composed with real content. The 39-character title wraps without horizontal clipping. The body provides a comfortable column and clear paragraph rhythm. The mixed-language section includes Japanese, Korean, Arabic, Greek, accented Latin text, punctuation and emoji; the observed normal reading screenshot renders those scripts within the column. The final marker is visible after three ordinary reading swipes. At AX5, the final marker remains readable after 23 swipes.

The information model is practical. An exhibition contains its own reflection and individual works. Creating a work from the exhibition, saving it, opening its reading view and returning to the parent all work. Searching the unique token 雨隙青銅21 finds the exhibition through its reflection. Searching 作品碼21Z finds that exhibition through a child work note and shows the work's title and matching text. The no-match query produces an appropriate search-specific message.

Recovery earns the strongest part of the score. The entire original 1,656-character body and long title survive draft termination/relaunch. Saving, terminating, reopening and returning to the editor preserves the exact body. The large-text editor also exposes that exact original value. These are assertions against the reviewer's own prewritten input, supported by the app's actual UI and retained accessibility output.

## Defects that change the judgment

### 1. Largest-text expanded metadata loses content at the right edge

The independently captured AX5 draft editor has a 476.7-point-wide scroll region on a 402-point-wide screen. The title/place fields extend beyond the right edge, and the metadata disclosure chevron is outside the viewport. The original screenshot visibly cuts multiple title lines and the bilingual place. Save and close remain visible, so this is a layout and editing-access problem, not observed data loss.

The saved reading page wraps within the screen. The failure belongs to the expanded metadata form. The report keeps that distinction: run03's image named 31-large-reading-top is visibly a resumed draft editor, because the preceding test had stopped before saving.

**Required change:** keep every expanded form field and its disclosure control within the available width at AX5, while preserving the chosen text size.

### 2. Largest-text writing wastes usable vertical space

The successful final AX5 reopened-editor snapshot reports the note field at x=32, y=334, width=338, height=300 on a 402×874 screen. It displays only a few large-text lines, while substantial space below stays empty. The same long draft also reopens at its beginning with the metadata group expanded, after the user had been writing at the end with that group collapsed.

**Required change:** give the active writing area the available vertical space and preserve a useful continuation position. The completed journey establishes exact text retention; the next quality gain is reducing the work needed to continue writing.

### 3. A draft-only home reports a search failure without a search

After terminating the first unsaved long entry, the home screen presents a prominent Continue writing card. Below it, an empty search field is followed by No results and spelling/search advice. The continuation itself is discoverable. The surrounding message describes the wrong state.

**Required change:** render the draft-only library state independently from a nonempty query with no matches. Keep the continuation card and remove the irrelevant search-error message.

## Actual offline observation

The bounded offline case passes in [run 47539880929](https://github.com/susuky/productive-ui/actions/runs/47539880929), using the same delivered binary on a separate fresh simulator.

An online baseline request to Apple returns HTTP 200. The reviewer opens an empty editor and enters the short title online. A localhost control endpoint then schedules an independent 90-second route-restoration process, waits for its acknowledgement, and removes the host's actual default Internet route. The app receives no mocked network responses or special offline launch flag.

The recorded no-route interval is **2026-12-05 16:14:23.784101 through 16:14:42.443270 UTC**, about **18.66 seconds**. A real URLSession request fails with NSURLError -1009 and “No network route” before writing. During that interval the test types the original short offline note, saves, terminates the app, relaunches it and reads the same note. A second external request fails with the same no-route condition after reopening. Routes are restored immediately; a later host probe returns HTTP 200. The independent timer was scheduled at 16:14:17.613 UTC and was cancelled after the direct restore succeeded.

The demonstrated scope is an offline note write, save, app termination, relaunch and readback. The original short input and every route/probe timestamp are retained under offline-02.

## Attempts and retained failures

| Attempt | Outcome | Treatment |
| --- | --- | --- |
| [01 — 47533334411](https://github.com/susuky/productive-ui/actions/runs/47533334411) | Native discovery passed. | Actual empty start and new-entry form, original screenshots and logs retained. |
| [02 — 47534454064](https://github.com/susuky/productive-ui/actions/runs/47534454064) | Host network-service shutdown interrupted Actions control; step cancelled; upload failed with ENOTFOUND. | Exact attempted harness and complete available workflow log retained. Native exports were not delivered from that runner; no product outcome is inferred. |
| [03 — 47536124252](https://github.com/susuky/productive-ui/actions/runs/47536124252) | Reviewer searched for a Draft label while the real button was Continue writing. Dependent large-text test then opened the draft editor. | Full failed originals retained. Locator failure is assigned to the reviewer; genuine visible empty-state and metadata defects remain product findings. |
| [04 — 47537835398](https://github.com/susuky/productive-ui/actions/runs/47537835398) | Exact draft recovery and saved reopening reached the reader. A later screenshot request timed out. Large follow-up assumed a library search field while the app resumed its saved detail. | Complete failed artifact retained. Screenshot-timeout cause is unassigned; navigation assumption is a reviewer error. |
| [05 — 47539550279](https://github.com/susuky/productive-ui/actions/runs/47539550279) | Normal journey and AX5 journey both passed, with zero test failures. | Same original content/assertions; reading-end observation moved after search/work tasks, and search access checks the actual displayed state. Final screenshots were directly inspected. |
| [Offline 01 — 47539550351](https://github.com/susuky/productive-ui/actions/runs/47539550351) | Cancelled before executable substitution or native testing, after the actual detail-restoration behavior became visible. | Exact planned harness, final skipped-step metadata and original setup output retained. |
| [Offline 02 — 47539880929](https://github.com/susuky/productive-ui/actions/runs/47539880929) | Bounded actual offline journey passed, zero failures. | Original probes, route observations, restoration logs, screenshots and native result retained. |

## Primary evidence

All paths below are original exports or raw logs. Full xcresult bundles and recordings remain in the review worktree; the public integration manifest lists the smaller reviewable files.

- [Original long input](../../../../evidence/v08/native-cold-21/original-input.json)
- [Normal successful native log](../../../../evidence/v08/native-cold-21/run-05/raw/native-cold-21-47539550279/Normal-test.log)
- [AX5 successful native log](../../../../evidence/v08/native-cold-21/run-05/raw/native-cold-21-47539550279/Large-test.log)
- [Normal multilingual middle](../../../../evidence/v08/native-cold-21/run-05/raw/native-cold-21-47539550279/Normal-attachments/72964B8D-E8AB-4F77-B19C-F0268F2AFBF4.png)
- [Normal final marker](../../../../evidence/v08/native-cold-21/run-05/raw/native-cold-21-47539550279/Normal-attachments/6986EB25-1762-406E-9270-C012D6318D2E.png)
- [AX5 final marker](../../../../evidence/v08/native-cold-21/run-05/raw/native-cold-21-47539550279/Large-attachments/F94FBB2D-36F2-4C12-9CDE-EAE94E96AAC1.png)
- [AX5 collapsed editor](../../../../evidence/v08/native-cold-21/run-05/raw/native-cold-21-47539550279/Large-attachments/622D70B3-3543-44E9-B152-E3B6359EC715.png)
- [AX5 expanded metadata clipping](../../../../evidence/v08/native-cold-21/run-03/raw/native-cold-21-47536124252/Large-attachments/17464977-BF49-4010-9C9E-A0B4ACA58DEC.png)
- [Draft-only empty-state error](../../../../evidence/v08/native-cold-21/run-03/raw/native-cold-21-47536124252/Normal-attachments/D9910262-0F82-471E-BB27-9409A65B816F.png)
- [Work-note search result](../../../../evidence/v08/native-cold-21/run-05/raw/native-cold-21-47539550279/Normal-attachments/D385EA4C-0F5E-4C9B-A244-C014F3FD6FFD.png)
- [Offline native log](../../../../evidence/v08/native-cold-21/offline-02/raw/native-cold-21-offline-47539880929/Offline-test.log)
- [Offline reopened note](../../../../evidence/v08/native-cold-21/offline-02/raw/native-cold-21-offline-47539880929/attachments/2CCD034F-D288-41AF-BF06-857C2DAEDE82.png)

## Scope carried into the skill decision

This is a direct native product review on one iPhone Simulator configuration, ordinary text and AX5, with independently invented content and actual offline behavior. It supports a strong personal-journal product judgment. Physical-device ergonomics, VoiceOver narration, and long-term use by a novice cohort have not been exercised here. Productive UI's shipping method and the nine replacement decisions will be assessed in Phase 2 against revision 30618517c06e83e094aae76712bcd64a9c007d35, after this verdict is committed.
