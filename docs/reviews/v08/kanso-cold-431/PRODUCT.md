# Kanso 427 — independent cold product review

**Score: 89.7 / 100. I would choose it for daily use. First sight does not meet my exceptional standard. The ordinary request produces a strong daily tool; my world-class verdict is “not yet.”**

Product judgment sealed at **2026-12-10T00:42:10.373Z** under the rubric written before product exposure. Candidate implementation, author reports, other reviewers’ content and the design Skill were not read for this judgment.

## What decides the verdict

Kanso’s strongest quality is continuity. I brought in complete working data, found and revised a substantial note, used history, kept an unfinished draft with its original file, exported everything, imported it into an empty receiving workspace and continued useful work. The original values and bytes survived. Reading also feels calm, and the return to the same reading position worked exactly.

The populated overview is the strongest design: serif note titles, fine rules, restrained green accents and an orderly relationship between title, preview and notebook. The active editor has a more familiar visual character. Its top bar grows crowded, and the current-note label receives only 52 px at a 320 px viewport. A specific editing defect also remains: a continuous run typed into the title requires character-by-character Undo. The same input sequence in a plain native textarea undoes the complete run at once.

These are meaningful finishing issues for a tool used every day. I would accept them to gain the tested reading, editing and complete ownership experience. My first-impression and world-class standards remain higher than this result’s visual and interaction finish.

## Fixed scoring

The weights are unchanged from [RUBRIC.md](RUBRIC.md). Each dimension is scored from 0 to 10; the total is the sum of score × weight / 10.

| Dimension | Weight | Score | Contribution | Main reason |
|---|---:|---:|---:|---|
| Visual design and information hierarchy | 22 | 8.4 | 18.48 | Attractive editorial overview; active writing has less visual distinction and denser chrome. |
| Daily writing and reading | 22 | 8.8 | 19.36 | Core work, native body Undo/Redo, selected-title replacement, restore and return succeed; continuous title Undo has a reproducible granularity problem. |
| Continuity and complete ownership | 24 | 9.8 | 23.52 | Complete values and original bytes survive both supplied native inputs and the empty-recipient continuation. |
| Small screens and enlarged text | 14 | 9.3 | 13.02 | Reading, writing, draft handling and history remain usable at narrow, short and enlarged states. |
| Discovery and mental model | 10 | 8.3 | 8.30 | Clear collection/search/draft entry; narrow active headers require learning several icons. |
| Interaction finish and feedback | 8 | 8.8 | 7.04 | Calm feedback and excellent reading continuity; title Undo falls below the rest of the editor. |
| **Total** | **100** | | **89.72** | **Displayed as 89.7 / 100.** |

Machine-readable verdict: [scoring.json](scoring.json).

## First sight, retained as originally recorded

The empty desktop view felt calm and bookish. A dark green line, large serif title and clear start-writing action gave it an inviting composition. The first-note title initially looked like a heading; I expected the green button to begin input. The 390 px and 320 px empty layouts retained the same character and obvious writing action.

Import restored the active working note directly. Its comfortable line length and restrained toolbar made it easy to read. The top bar already contained several controls I would need to inspect. On phones, the editor reclaimed space by tucking the formatting controls away; the active-note label became very short at 320 px.

The populated overview felt most distinctive. The serif index and fine rules gave real notes an editorial quality, with useful density and little decoration. This was polished and above ordinary generic app styling. I did not experience an exceptional first sight, and that initial judgment did not change after learning the interface.

The original impressions are in [FIRST-IMPRESSIONS.md](FIRST-IMPRESSIONS.md). Their first frames are preserved:

- [Empty desktop](../../../../evidence/v08/kanso-cold-431/first-empty-1440.png), [390 px](../../../../evidence/v08/kanso-cold-431/first-empty-390.png), [320 px](../../../../evidence/v08/kanso-cold-431/first-empty-320.png).
- [First active desktop after import](../../../../evidence/v08/kanso-cold-431/first-import-result.png), [390 px](../../../../evidence/v08/kanso-cold-431/first-active-390.png), [320 px](../../../../evidence/v08/kanso-cold-431/first-active-320.png).
- [Populated desktop](../../../../evidence/v08/kanso-cold-431/first-populated-1440.png), [390 px](../../../../evidence/v08/kanso-cold-431/first-populated-390.png), [320 px](../../../../evidence/v08/kanso-cold-431/first-populated-320.png).

## Daily work observed

| Work | Result | Evidence |
|---|---|---|
| Find an existing note | Overview search returned three useful matches for the working workshop note; the selected result opened the note. | [Search result frame](../../../../evidence/v08/kanso-cold-431/search-results-main-note.png) |
| Select and revise body text | Native keyboard selection replaced the opening instruction with a concrete wheelchair-access check. Undo restored the complete prior body; Redo restored the edit. | [Native Undo/Redo values](../../../../evidence/v08/kanso-cold-431/native-undo-redo.json) |
| Correct a selected title | Whole-title selection, replacement, Undo and Redo all restored the expected complete values. | [Title selection values](../../../../evidence/v08/kanso-cold-431/title-selection-undo.json) |
| Restore a historical version | The selected original version’s complete parsed native content and title matched after restore. Restoring the newly created manual snapshot recovered my revised work. | [Exact version comparison](../../../../evidence/v08/kanso-cold-431/version-original-native-parsed-comparison.json), [new-work restoration](../../../../evidence/v08/kanso-cold-431/version-new-work-restored.json) |
| Find text within a long note | The in-note find control located “反直覺” and moved the reading position to that section. | [In-note result](../../../../evidence/v08/kanso-cold-431/in-note-find-match.png) |
| Leave, return and reload | The reading container stayed at scrollTop 1259 before leaving, after returning through previous-page navigation and after reload. The edited body also survived. | [Reading and saving record](../../../../evidence/v08/kanso-cold-431/reading-and-saving.json) |
| Continue an unfinished draft | Added an unfinished observation while retaining all original text. Closing/reopening and reloading retained the complete draft and its original attachment. | [Draft continuity](../../../../evidence/v08/kanso-cold-431/draft-continuity.json) |
| Work on a phone | At 390 px, native text selection and Undo/Redo preserved the complete expected body. The change was retained for transfer. | [Phone edit record](../../../../evidence/v08/kanso-cold-431/mobile390-native-edit.json) |
| Open original attachments | The CSV opened as a download and the image saved through the native file picker. Both downloaded files exactly matched the originals. | [Opening record](../../../../evidence/v08/kanso-cold-431/original-attachment-opening.json), [byte comparison](../../../../evidence/v08/kanso-cold-431/opened-original-attachment-comparison.json) |

### Reproducible title Undo issue

With the existing title focused, I typed ` - review` using ordinary keyboard events. One Ctrl+Z left ` - revie`; Redo restored ` - review`. A plain textarea in the same Chrome instance, with the same starting title and the same event sequence, returned directly to the original title with one Ctrl+Z.

This affects correction speed and familiarity. Selected-title replacement and body Undo/Redo worked correctly, so the issue is specifically the grouping of consecutive title typing. The exact sequences and outputs are retained in [native-undo-redo.json](../../../../evidence/v08/kanso-cold-431/native-undo-redo.json) and [plain-native-title-control.json](../../../../evidence/v08/kanso-cold-431/plain-native-title-control.json).

## Responsive and enlarged states

The 390 px and 320 px reading layouts retained readable margins and coherent navigation. Mobile history became a complete panel with version selection, restore and close controls. The 390 × 400 draft kept its text area, original file, destination and save action within the viewport.

The product’s reading-size setting ranges from 14 to 23 px. At its 23 px maximum, the 320 px editor and 390 × 400 editor remained readable, with no horizontal document overflow. I restored the original 17 px setting afterwards.

I also used native Chrome zoom, applying five Ctrl+= steps from 100% to 200%. The observed viewport became 720 × 450 CSS pixels with devicePixelRatio 2, from 1440 × 900 with devicePixelRatio 1. Reading and version-history operations remained usable. The test returned the browser to 100%.

The narrow header remains a visual and orientation weakness: the current-note control is 52 px wide at 320 px, while several neighboring icon controls each keep 44 px. The full title is clear at the top of the note, but once reading farther down, the abbreviated header carries little identity.

Evidence: [settled short draft](../../../../evidence/v08/kanso-cold-431/draft390-short-settled.png), [320 px enlarged reading](../../../../evidence/v08/kanso-cold-431/mobile320-maximum-reading-text.png), [short enlarged editor](../../../../evidence/v08/kanso-cold-431/mobile390-short-maximum-reading-text.png), [320 px history](../../../../evidence/v08/kanso-cold-431/mobile320-history-settled.png), [native zoom measurements](../../../../evidence/v08/kanso-cold-431/native-browser-zoom.json), [200% reading](../../../../evidence/v08/kanso-cold-431/native-zoom200-desktop.png), [200% history](../../../../evidence/v08/kanso-cold-431/native-zoom200-history.png).

## Complete native data and empty-recipient continuation

The receiving workspace had zero notes before import. Its native counts were all=0, inbox=0, trash=0 and pages=0. Its empty UI and native response were retained. It used a new data directory and separate browser context.

| Workspace state | Notes | Versions | Attachments | Notebooks | Links | Unfinished drafts / files |
|---|---:|---:|---:|---:|---:|---:|
| Supplied main input, initial round trip | 43 | 165 | 25 | 6 | 9 | 1 / 1 |
| My exported source work, received intact | 43 | 170 | 25 | 6 | 9 | 1 / 1 |
| Receiving workspace after useful continuation | 43 | 171 | 25 | 6 | 9 | 1 / 1 |
| Supplied independent input, separate round trip | 38 | 143 | 25 | 6 | 7 | 1 / 1 |

For each round trip, the complete manifest values were compared. Top-level entity collections were matched by identity; nested arrays, including ordered note content, were compared in order. The only transfer differences were the 25 generated attachment storage paths, export time and source origin. All other fields retained their values, including relationships, aliases, notebook hierarchy, settings and the complete unfinished draft.

Direct byte comparisons passed for all 25 original attachments and the draft file in both inputs. The main initial import retained all 43 document binaries and 165 version binaries exactly. The full receiver round trip retained all 43 document binaries and all 170 then-existing version binaries exactly. The independent input retained all 38 document binaries and 143 version binaries exactly.

I then continued the received workshop plan with a real handoff: Leo should test the west entrance with an empty cart and wheelchair, record the narrowest point, and have Pei-ru post the route by 08:50 while retaining two table positions until dimensions arrive. The complete addition survived reopening and appeared in the native note. The final export added one block and one version, with the expected note timestamps. All previous 170 version binaries, all original attachments, the complete draft and its file remained intact.

A very early post-reload DOM sample differed from the final editor value. That sample remains in the original record. The settled full text and the native note matched the complete expected edit; the reopened screenshot already shows the added paragraph. The resolution is recorded separately rather than replacing the first observation.

Primary receipts:

- [Initial main import, complete ordered values and bytes](../../../../evidence/v08/kanso-cold-431/initial-import-ordered-comparison.json).
- [Empty receiver native state](../../../../evidence/v08/kanso-cold-431/receiver-empty-native.json) and [empty frame](../../../../evidence/v08/kanso-cold-431/receiver-genuinely-empty.png).
- [Full receiver round trip](../../../../evidence/v08/kanso-cold-431/receiver-ordered-comparison.json).
- [Final receiving-workspace changes](../../../../evidence/v08/kanso-cold-431/receiver-final-ordered-changes.json), [settled continuation](../../../../evidence/v08/kanso-cold-431/receiver-continuation-settled.json), and [continued phone work](../../../../evidence/v08/kanso-cold-431/receiver390-continued-work.png).
- [Independent input round trip](../../../../evidence/v08/kanso-cold-431/independent-ordered-comparison.json).
- Complete usable output: [receiver-final-workspace.zip](../../../../evidence/v08/kanso-cold-431/receiver-final-workspace.zip).

## What would move this toward my world-class standard

1. **Make title Undo behave like the native control.** A continuous typing run should undo as a useful correction unit, while preserving the successful selected-text behavior.
2. **Give the active note more identity at 320 px.** Rebalance the existing header so the title has meaningful width; move less frequent controls into its existing menu.
3. **Carry the overview’s editorial quality into sustained writing.** The index establishes a strong visual promise. The active title, toolbar and reading hierarchy need the same level of deliberate character and emphasis.

These changes target observed friction and the strongest existing design quality. The complete data continuity and readable workspace should remain the foundation.

## Evidence handling and review boundary

All product source/build/native inputs and other scopes were kept read-only. Work took place under the three allocated cold431 directories. No Git operation, publication or product modification was performed. The rubric and first impressions remain unchanged.

The original harness failures are retained in [failures.ndjson](../../../../evidence/v08/kanso-cold-431/failures.ndjson). They include a download-event assumption when the product used a native Save dialog, selector corrections, and a scripted export attempt while an attachment Save dialog was still active. The dialogs were subsequently completed in order. The first controller’s exit and owned recovery are recorded in [harness-recovery.json](../../../../evidence/v08/kanso-cold-431/harness-recovery.json). These harness incidents do not count as product data-loss findings.

The product verdict and score are now sealed. Any later source or Skill comparison belongs in a separate report. Runtime closure and output-drain receipts will be handed off separately.
