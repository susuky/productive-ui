# Stillwork evolution 65 — refinement 38

**Ready for independent review.** Refinement 38 gives an empty workspace a recognizable correspondence desk, puts complete customer identity behind the customer header itself, and connects conversations and documents through a saved record ID.

- [Candidate](../../../studies/stillwork/refinement-38/demo/)
- [Frozen baseline: refinement 37](../../../studies/stillwork/refinement-37/demo/)
- [Matched composition comparison](composition-comparison.html)
- [Source patch](source.patch)
- [Complete native benchmark](../../../../evidence/v08/stillwork-evolution-65/benchmark-latest.json)
- [Focused audit summary](../../../../evidence/v08/stillwork-evolution-65/audit-summary.json)

## Working brief and preserved strengths

A person keeps local customer conversations, writes a full work document, checks the customer's identity, and returns to the source conversation. The useful first action is entering the actual customer and message. Completion means saved, editable work that remains connected after a native backup transfer and a cold offline reopen.

The populated refinement-37 view supplied the visual reference: a deep-green selected record, warm paper, a strong subject and a comfortable prose measure. Those relationships remain. The work is scoped to the empty conversation entry, customer identity and conversation/document continuity.

## First-work composition

Two materially different constructions were rendered at 1440 × 1000 with an empty profile, the same four fields, the same Save action and settled Manrope. Both were operated through actual creation with the complete authored multilingual brief.

| View | Composition | Decision |
|---|---|---|
| Refinement 37 | Full-height 204 px navigation rail followed by a sparse thin-line form; Save in the far upper corner | Baseline |
| A | Compact horizontal navigation; contact fields at the left of a two-part working sheet; subject, message and Save at the right | Selected |
| B | Existing full-height navigation with a single ruled writing sheet | Retained alternative |

A gives the contact and its work one recognizable silhouette. The green region contains the real Name and Email controls; the paper region contains Subject, Message and Save. At thumbnail size the working object remains identifiable. B is orderly, but its full-height rail still determines the first frame.

The new empty composition is conditional on there being no conversations. Saving the first conversation enters the existing populated workspace. No sample records were added to initialization. The initial profile remains empty.

### Matched images

| State | Before | After |
|---|---|---|
| Empty desktop, 1440 × 1000 | [Before](before-empty-desktop.png) | [Selected A](after-empty-desktop.png) |
| Empty phone, 320 × 800 | [Before](before-empty-320.png) | [After](after-empty-320.png) |
| Empty short phone, 390 × 480 | [Before](before-empty-390-short.png) | [After](after-empty-390-short.png) |
| Populated desktop | [Before](before-populated-desktop.png) | [After](after-populated-desktop.png) |
| Document desktop | [Before](before-document-desktop.png) | [After](after-document-desktop.png) |
| Conversation header, 320 px, actual 2× text | [Before](before-contact-320-text2x.png) | [After](after-contact-320-text2x.png) |
| Document, 390 × 480, actual 2× text | [Before](before-document-390-short-text2x.png) | [After](after-document-390-short-text2x.png) |

[The retained B rendering](empty-direction-b-desktop.png), [A's initial construction](empty-direction-a-desktop.png) and [thumbnail inspection](composition-thumbnails.png) remain available.

## Complete customer identity

The existing customer header is now a native button. Its small chevron signals that the name can be opened. The dialog shows the complete name and email, with Close sharing the same heading. Enter opens it, Escape closes it, and closing returns focus to the original header control.

The exact observed shortest route matters:

| Result | Refinement 37 | Refinement 38 |
|---|---|---|
| Read complete name and email at 320 px and 2× text | Conversation actions: **1 activation** | Customer header: **1 activation** |
| Open the editable name field | Conversation actions → Edit conversation: 2 activations | Existing edit route remains available |
| Close the direct identity view | — | Visible Close or Escape; focus returns to the customer header |

The baseline action menu already contains the full contact. [Its actual 320 px rendering](before-contact-menu-320-text2x.png) records that route. The improvement is the discoverable entry on the identity itself and the dedicated complete view.

[320 px identity view](after-identity-320-text2x.png) and [390 × 480 identity view](after-identity-390-short-text2x.png) show the full multilingual name and email. The final short-phone Close control is reachable without scrolling. No permanent secondary row was added.

## Native conversation/document continuity

A document may now have an optional integer `conversationId`. The relationship is saved in the existing note record and in a pending note draft. Both directions resolve the destination by ID.

| Task | Actual visible route |
|---|---|
| Create work for this conversation | Conversation actions → New linked document |
| Attach an existing document | Conversation actions → Link existing document → choose a document → Link document |
| Continue linked work | Conversation actions → the linked document title |
| Return to its source | Document actions → Open conversation |
| Remove the relationship | Document actions → Unlink conversation, with Undo |
| Delete a document | Document actions → Delete document, with Undo |

A new linked document starts with the conversation's subject as its editable title and an empty body. The existing full authored document was linked through the actual picker. Renaming that document, saving it and returning in both directions retained the same conversation ID.

The two-activation return path is available inside the existing Document actions menu. The document no longer requires a matching title to identify its source. The benchmark created another linked document with a different title and preserved both links.

### Recovery and record rules

- Archiving and restoring a conversation retain its linked documents.
- Unlinking is reversible through the existing toast action.
- Deleting and undoing a document restore its original ID, text, relation, saved baseline, position in the note order and pending state.
- A failed Undo keeps Retry attached to the captured original. Retrying after storage resumes restores the complete native fields.
- Creating a document after deleting and reopening uses the existing document activity to avoid reusing a saved record's historical ID.
- Cleanup of untouched examples preserves a conversation that is linked to personal work and preserves linked sample documents.
- Routine native export and Save acknowledgments retain an available Undo action.

## Native backup contract

Whole-workspace export keeps the existing version-1 envelope and every existing field. The optional `conversationId` travels with saved notes and drafts. Import validates that the referenced conversation belongs to that workspace.

The notes backup keeps its existing `notes` collection and includes a `conversations` array containing the exact records referenced by those notes. Import restores those conversations by ID and preserves unrelated conversations. Its confirmation describes that scope. Old notes backups without links remain accepted.

### Same-data evidence

The original input is the complete `stillwork` block in ordinary-cold-62's [external original](../../../../evidence/v08/ordinary-cold-62/external-original.json). Both versions were populated through the native file chooser with the same [source workspace export](../../../../evidence/v08/ordinary-cold-62/stillwork-native-source.json).

| Native comparison | Compared leaf rows | Unexpected differences |
|---|---:|---:|
| Source → refinement-37 re-export | 48 | 0 |
| Source → refinement-38 before work | 48 | 0 |
| Source plus only `note[1].conversationId = 1` → linked export | 49 | 0 |
| Document delete → Undo | 75 | 0 |
| Failed relationship write | 83 | 0 |
| Notes export → empty-profile import → notes re-export | 24 | 0 |
| Workspace export → empty-profile import → complete browser close → offline reopen → re-export | 83 | 0 |

Only the generated `exportedAt` value is excluded in the roundtrip equality checks. All comparison rows are retained, including that value.

The original ticket ID 1, note ID 1, complete brief, full saved reply, complete document and offline handover, all seven original activity objects and their `recordId` values are preserved. The final benchmark also contains the genuinely created linked note ID 2 and seven new activity records from the actual editing, save, archive and Undo operations.

- [Source-to-final positional comparison](../../../../evidence/v08/stillwork-evolution-65/source-to-final-all-fields.json)
- [Source-to-final comparison by record ID](../../../../evidence/v08/stillwork-evolution-65/source-to-final-records-by-id.json)
- [Every new field and operation timestamp](FIELD-CHANGES.md)
- [Final native export](../../../../evidence/v08/stillwork-evolution-65/after-native-final.json)
- [Cold offline re-export](../../../../evidence/v08/stillwork-evolution-65/offline-import-reopened-native.json)
- [Notes with referenced conversations](../../../../evidence/v08/stillwork-evolution-65/notes-with-linked-conversations.json)

## Actual editing, portability and offline use

The note's middle sentence was selected using Home, arrow keys and Shift, at offsets 202–224. Native text input replaced the selected sentence, Ctrl+Z restored the complete original, and a second replacement was saved. The linked conversation was opened and the same document resumed; Undo and Save restored the full original text. Reload confirmed the restored content.

The complete expected, edited and restored strings are in [middle-edit-complete.json](../../../../evidence/v08/stillwork-evolution-65/middle-edit-complete.json). A separate native transfer retained both the saved baseline and an unsaved linked draft; Undo in the newly imported workspace restored the baseline while retaining the relationship.

The cold test imported the final native backup into a genuinely empty persistent browser profile, waited for service-worker control, cleared the ordinary HTTP cache, and completely closed that browser. A new browser process used the same profile with offline mode set before its first navigation. The full document, its connection to the original conversation and the full contact dialog all worked. [The offline document frame](offline-first-navigation-390-short-text2x.png) retains the same font and complete content.

## Rendered verification

Chrome 159, with 1440 × 1000, 320 × 800 and 390 × 480 viewports. Manrope was copied with the snapshot's original relative font path and observed loaded before capture.

The text-enlargement helper captured computed originals together, doubled body and descendant font sizes and every numeric line height, and kept the HTML root at 14 px. All 18 main benchmark observations completed with zero font, numeric-line-height and native-appearance mismatches. Observations were retained after actual interaction and before resampling a changed DOM. The focused audit also exercised enlargement including the root.

Eleven relevant states passed both `auditInterface` and the independent axe engine with zero findings or violations. Required header, contact Close and document-menu controls were measured with the portable workspace meter and operated through their real controls. The gradient-backed empty-form labels were retained as manual paint cases and inspected in the normal and enlarged screenshots.

JavaScript syntax checks for `demo.js` and `sw.js` passed. `python3 scripts/check.py` exited 0; its existing historical-link warnings are recorded in [source-checks.json](../../../../evidence/v08/stillwork-evolution-65/source-checks.json).

## Retained attempts and repairs

- The first runner launch used an absolute working directory and was rejected before execution. The same task continued with the runner's relative working-directory form.
- The first benchmark helper tried desktop navigation while the phone conversation detail was still open. Its failure report and script remain; the helper now uses the visible Back control first.
- The first contact dialog placed Close below the content on a short enlarged phone. [That view](attempt-1-after-identity-390-short-text2x.png) remains. Close now shares the contact heading.
- The first failed-storage Undo test lost its retry action. [That failure](attempt-1-delete-undo-failed-write.png) remains. The final Retry restored every native field.
- The first create-after-delete/reopen test reused ID 2. The corrected allocator derives its lower bound from existing document activity; the replay created ID 3.

The rejected B composition, per-run JSON results and both supplement runs are retained. The sealed ordinary-cold-62 score was not edited.

## Reproduce

From the repository root, with the docs preview available on port 19544:

```sh
/home/nvidia/ping/markword/.venv/bin/python docs/reviews/v08/stillwork-evolution-65/benchmark.py
/home/nvidia/ping/markword/.venv/bin/python docs/reviews/v08/stillwork-evolution-65/audit.py
/home/nvidia/ping/markword/.venv/bin/python docs/reviews/v08/stillwork-evolution-65/supplement.py
/home/nvidia/ping/markword/.venv/bin/python docs/reviews/v08/stillwork-evolution-65/sample-cleanup.py
node --check docs/studies/stillwork/refinement-38/demo/demo.js
node --check docs/studies/stillwork/refinement-38/demo/sw.js
python3 scripts/check.py
```

The scripts use the existing complete external original and actual native chooser/download routes. Browser profiles and intermediate execution files stay under `.artifacts/stillwork-evolution-65`. The reviewed source is in `docs/studies/stillwork/refinement-38/demo`; the baseline and canonical demo were left untouched.

## Product decision note

**Task:** Recognize the customer, continue the right work, preserve the full writing.

**Strengths:** Deep-green selection, warm paper, legible active subject, preserved editing and offline work.

**Direction:** A contact-and-writing desk for empty entry; identity and linked work remain contextual in populated use.

**Rejected route:** A single ruled sheet retained the old rail's dominance.

**Observed result:** Both empty compositions created the full original; the chosen composition has a clearer working-object silhouette. Identity is directly discoverable. ID-linked documents survive rename, Undo, backup and offline reopen.

**Next opportunity:** Independent daily-use review of the finished first-work composition and linked-document discovery.
