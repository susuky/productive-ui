# Review 88 — reproducible deduction catalog

This catalog expands the deductions already frozen in [Phase 1](phase1-report.md). It keeps the original scores: Stillwork **86**, Margin **92.5**, and Manri **92**.

“Observed mechanism” describes the visible interaction or measured layout. Product source was not used to diagnose these findings. Proposed improvements below are design hypotheses for a later revision.

## Replay setup

Use the exact fixed routes in the Phase 1 report and the complete reviewer-authored input files. The native workspace/catalog/draft exports can restore the reviewed data into a new, isolated profile. Use the app's own import entry and confirmation. Every capture starts from fresh navigation.

For doubled text, capture every nonroot Element's original computed font-size and numeric line-height together, then assign each exactly twice once. Include native field text. Keep root 16 px and zoom 1; retain native appearance, field-sizing, min-width and content. The [review helper](../../../../evidence/v08/ordinary-cold-88/replay-source/scaling-verified.cjs) records both original and resulting values. Read the active screenshot with its matching `-layout.json` and `-2x-metrics.json`.

Severity describes the observed consequence: **High** is clipped required content/control, **Medium** is repeated task or comprehension friction, and **Low** is polish or first-impression preference. Target-size observations below concern touch comfort; the measured dimensions are the evidence.

## Stillwork 41

### SW-01 — Document actions clips on the left at 320 px, doubled text

**High · everyday quality, discoverability**

**Reproduce.** Import the native Stillwork workspace, navigate to Documents, open “Borrowed Light / 借來的光 — 完整執行與交接文件”, and open Document actions. At 320 × 568, perform the fixed-root doubling measurement from this fresh state.

**Observed.** The menu action group starts at **x = −37 px**, width **338 px**. Insert heading starts at **x = −29 px**, width **44 px**. Leading letters in the menu and most of the heading target are outside the viewport. The document's scrollWidth remains **320 px**.

**Observed mechanism and cost.** The open menu grows with the enlarged labels and formatting row while its placement sends the left side outside the visible surface. Users cannot see complete action names or the full heading target.

**Later-revision acceptance.** The popover itself, every required item and each painted label fit the visible clipping region. Operate formatting, linked-conversation navigation and import/export from that actual open state. Preserve enlarged text and native control behavior.

Evidence: [normal menu](../../../../evidence/v08/ordinary-cold-88/stillwork-document-actions-narrow-normal.jpg), [decisive enlarged menu](../../../../evidence/v08/ordinary-cold-88/stillwork-document-actions-narrow-2x.jpg), [bounds](../../../../evidence/v08/ordinary-cold-88/stillwork-document-actions-narrow-2x-layout.json), [exact text measurement](../../../../evidence/v08/ordinary-cold-88/stillwork-document-actions-narrow-2x-2x-metrics.json).

### SW-02 — Conversation chrome consumes most of a short enlarged viewport

**Medium · hierarchy, everyday quality**

**Reproduce.** Open Evelyn Ku's authored conversation at 390 × 480, double text from a fresh state, and use Reply to reach the reply area.

**Observed.** The workspace navigation, contact/action header and New document row occupy approximately **262 px**. The reply task receives approximately **218 px**, including its label, textarea and save action. The screen feels crowded by navigation before writing begins.

**Observed mechanism and cost.** Several persistent rows retain their own height during an active writing task. New document is an occasional action occupying a full additional row.

**Later-revision acceptance.** Recompose the existing controls around the active conversation so the current writing surface gains usable height. Confirm the full native reply still saves and exports, and the document entry remains discoverable.

Evidence: [reached reply state](../../../../evidence/v08/ordinary-cold-88/stillwork-conversation-short-2x-end.jpg), [initial layout](../../../../evidence/v08/ordinary-cold-88/stillwork-conversation-short-2x-layout.json), [reached action](../../../../evidence/v08/ordinary-cold-88/stillwork-conversation-short-2x-end-action.json).

### SW-03 — Workspace transfer is remote from the active work

**Medium · discoverability**

**Reproduce.** At 1440 × 960, create or open a conversation and look for a way to move the complete workspace. Open the small workspace ellipsis at the bottom left.

**Observed.** Complete export/import is available and works, but the entry is distant from the active document/conversation and has no textual transfer cue until opened.

**Observed mechanism and cost.** The user must recognize a generic ellipsis as workspace management and shift attention to the far edge of the application.

**Later-revision acceptance.** Keep transfer in an existing workspace entry with a recognizable action label or grouped menu. Ask a fresh user to locate full-workspace export from the active conversation.

Evidence: [workspace menu contents](../../../../evidence/v08/ordinary-cold-88/stillwork-workspace-options.txt), [first desktop](../../../../evidence/v08/ordinary-cold-88/stillwork-first-desktop.jpg), [native export](../../../../evidence/v08/ordinary-cold-88/stillwork-workspace-native.json).

### SW-04 — A document's useful conversation relationship is buried

**Medium · discoverability**

**Reproduce.** Open the linked Borrowed Light document. Locate the route back to its conversation, then choose Document actions → Open conversation.

**Observed.** The relationship is preserved and navigation works. Its actionable entry is inside the generic document menu alongside formatting and management.

**Observed mechanism and cost.** A routine return to the source conversation requires discovering an overflow-menu item instead of recognizing the linked object in context.

**Later-revision acceptance.** Make the related conversation understandable and directly actionable within the existing document header or context. Keep the complete document and its relationship after reload/import.

Evidence: [opened menu snapshot](../../../../evidence/v08/ordinary-cold-88/stillwork-document-actions-narrow-normal.txt), [navigation result](../../../../evidence/v08/ordinary-cold-88/stillwork-linked-document-navigation.json).

### SW-05 — Undo is visible; Redo requires shortcut knowledge

**Low · discoverability, normal and completion**

**Reproduce.** Edit the document, append the authored revision, use the visible Undo edit control, and look for Redo. Press Control+Shift+Z.

**Observed.** Native Redo restores the revised content exactly. The visible editor exposes Undo without a matching Redo affordance.

**Observed mechanism and cost.** Recovering from an accidental Undo depends on keyboard knowledge. A touch user has a less obvious recovery path.

**Later-revision acceptance.** Expose Redo in the existing editing control group or menu with accurate enabled state; replay edit → Undo → Redo → save → reload against the complete content.

Evidence: [Undo/Redo values](../../../../evidence/v08/ordinary-cold-88/stillwork-undo-redo.json), [post-Undo snapshot](../../../../evidence/v08/ordinary-cold-88/stillwork-after-undo.txt), [menu controls](../../../../evidence/v08/ordinary-cold-88/stillwork-document-actions-narrow-normal.txt).

### SW-06 — The contact chevron opens repeated information

**Low · hierarchy, discoverability**

**Reproduce.** Open the authored conversation and activate Evelyn Ku's contact chevron.

**Observed.** The modal shows the name and email already available in the conversation context. It adds an opening and closing interaction without advancing this task.

**Observed mechanism and cost.** The disclosure suggests additional useful contact context, then repeats the current information.

**Later-revision acceptance.** Give the contact entry a concrete task benefit, or remove the unnecessary disclosure while retaining useful contact information in place.

Evidence: [contact modal](../../../../evidence/v08/ordinary-cold-88/stillwork-contact-linked-doc.jpg), [complete modal snapshot](../../../../evidence/v08/ordinary-cold-88/stillwork-contact-linked-doc.txt).

### SW-07 — The first empty canvas feels austere

**Low · first-glance aesthetics; reviewer preference**

**Reproduce.** Open the empty fresh workspace at 1440 × 960.

**Observed.** The sage identity and geometry are coherent, but the large quiet canvas feels clinical. It gives little sense of the distinctive relationship between conversation and working document.

**Observed mechanism and cost.** The brand is concentrated in the shell while the main empty surface contributes limited character or useful orientation.

**Later-revision acceptance.** Let the first useful object and action express more of the product's identity, using the existing content and composition. Compare the new first frame with the same empty state and keep the primary creation route obvious.

Evidence: [original empty first frame](../../../../evidence/v08/ordinary-cold-88/stillwork-first-desktop.jpg), [recorded first impressions](../../../../evidence/v08/ordinary-cold-88/first-impressions.json).

## Margin / 頁邊 4

### BK-01 — Reservation history and active selection sound too similar

**Low · discoverability**

**Reproduce.** From the shop home, identify 預留簿 and 預留清單 before opening either. Add the two selected books, complete the reservation, then return to the saved record.

**Observed.** 預留簿 is history; 預留清單 is the current basket. Their related wording initially requires learning.

**Observed mechanism and cost.** Two adjacent task concepts share the same leading term and do not state their temporal difference.

**Later-revision acceptance.** Give history and active selection distinct, concise names and states. A fresh reader should choose the correct entry for “continue my selection” and “open my saved reservation” immediately.

Evidence: [home first frame](../../../../evidence/v08/ordinary-cold-88/bookshop-first-desktop.jpg), [home snapshot](../../../../evidence/v08/ordinary-cold-88/bookshop-home-phone-normal.txt), [restored history](../../../../evidence/v08/ordinary-cold-88/bookshop-history-restored.txt).

### BK-02 — The receipt announces success repeatedly

**Low · hierarchy, normal and completion**

**Reproduce.** Confirm the authored two-book reservation and inspect the resulting desktop drawer before scrolling.

**Observed.** “預留好了”, a success icon, an explanatory success heading, the personal greeting and YB-0001 appear before the book details. The result is clear but vertically expensive.

**Observed mechanism and cost.** Several visual levels communicate the same completion fact before the reader reaches the useful receipt.

**Later-revision acceptance.** Combine the success status, reference and contact identity into a compact receipt header. Keep the truthful local-storage meaning and complete reservation contents.

Evidence: [completion drawer](../../../../evidence/v08/ordinary-cold-88/bookshop-reservation-complete.jpg), [complete snapshot](../../../../evidence/v08/ordinary-cold-88/bookshop-reservation-complete.txt).

### BK-03 — The edit header takes about 166 px at narrow doubled text

**Medium · hierarchy, everyday quality**

**Reproduce.** Open YB-0001 from history and choose 修改取書資料. At 320 × 568, apply the fresh-state doubled-text measurement.

**Observed.** The title wraps across two lines and the fixed dialog header occupies about **166 px** before the editable content.

**Observed mechanism and cost.** A large display heading and its surrounding header space remain prominent in a short editing task. Less of the useful form is visible.

**Later-revision acceptance.** Keep the full enlarged label and close action while composing a compact task header. Verify native input, save and return with the long reservation intact.

Evidence: [narrow enlarged edit](../../../../evidence/v08/ordinary-cold-88/bookshop-edit-narrow-2x.jpg), [layout](../../../../evidence/v08/ordinary-cold-88/bookshop-edit-narrow-2x-layout.json).

### BK-04 — Edit and download require traversing the entire long note

**Medium · everyday quality**

**Reproduce.** Open the complete authored reservation at 390 × 844, normal text, from its initial scroll position. Locate 修改取書資料 and the download action.

**Observed.** These actions sit around **y = 1892 px** in the captured long detail. They are reachable by scrolling and operate correctly.

**Observed mechanism and cost.** Routine record actions follow the entire authored note. Returning to correct a contact or obtain the receipt requires reading-distance scrolling each time.

**Later-revision acceptance.** Put record actions in the existing detail header or another directly discoverable location without a permanent extra utility row. Retain the complete untruncated note.

Evidence: [initial control bounds](../../../../evidence/v08/ordinary-cold-88/bookshop-detail-phone-normal-layout.json), [reached enlarged actions](../../../../evidence/v08/ordinary-cold-88/bookshop-detail-phone-2x-end.jpg), [native complete receipt](../../../../evidence/v08/ordinary-cold-88/bookshop-reservation-native.txt).

### BK-05 — Secondary touch actions feel smaller than the main flow

**Low · everyday quality**

**Reproduce.** Inspect the phone's browsing navigation, saved-history view action and drawer close action at normal text.

**Observed.** The browsing navigation target is **28 px wide**; the history-view target is **30 × 40 px**; close is **42 × 42 px**; edit/download action height is **40 px**.

**Observed mechanism and cost.** Secondary targets use tighter geometry than the primary reservation buttons. The difference makes repeated touch operation less comfortable.

**Later-revision acceptance.** Increase effective hit regions in the existing layout while keeping neighboring controls distinct and retaining compact typography.

Evidence: [home phone bounds](../../../../evidence/v08/ordinary-cold-88/bookshop-home-phone-normal-layout.json), [reservation detail bounds](../../../../evidence/v08/ordinary-cold-88/bookshop-detail-phone-normal-layout.json).

## Manri / 慢日 7

### PH-01 — Saving and delivering have separate completion locations

**Medium · discoverability, normal and completion**

**Reproduce.** Complete the authored inquiry, save the draft, locate 交付詢問 and open its dialog.

**Observed.** Save draft and delivery are visually separated endpoints. The email recipient and choice between opening an email draft and downloading .eml become explicit inside the dialog.

**Observed mechanism and cost.** The user changes attention from local drafting to another completion surface to understand what delivery means.

**Later-revision acceptance.** Compose saving and handoff around one clear completion area or progression. The label should reveal the resulting action at the point of choice, and the final email draft must retain all data.

Evidence: [completed inquiry](../../../../evidence/v08/ordinary-cold-88/photography-inquiry-complete-desktop.jpg), [handoff dialog](../../../../evidence/v08/ordinary-cold-88/photography-handoff-complete.jpg), [decoded deliverable](../../../../evidence/v08/ordinary-cold-88/photography-handoff-decoded.txt).

### PH-02 — Chosen-photo removal targets are small

**Low · everyday quality**

**Reproduce.** Select 巷口的日常 and 一起吃早餐, open the inquiry at 390 × 844, normal text, and inspect the two removal controls.

**Observed.** Each control measures **28 × 29.1875 px**, at x ≈ 53.39 and 117.39 px in the captured state.

**Observed mechanism and cost.** Small icon controls embedded beside the favorite references provide less forgiving touch targets than the form's main actions.

**Later-revision acceptance.** Give each removal action a more comfortable effective target in the existing favorite group. Verify removal and reselection without losing the inquiry draft.

Evidence: [phone inquiry bounds](../../../../evidence/v08/ordinary-cold-88/photography-inquiry-phone-normal-layout.json), [phone inquiry](../../../../evidence/v08/ordinary-cold-88/photography-inquiry-phone-normal.jpg).

### PH-03 — Long-brief editing and complete review use different surfaces

**Medium · hierarchy, everyday quality**

**Reproduce.** Enter the full authored bilingual family brief, save it, and read back the beginning, middle and ending. Open 查看完整詢問文字.

**Observed.** The editor is a fixed-height textarea with internal scrolling. Complete comfortable review uses a separate disclosure. The full text is preserved.

**Observed mechanism and cost.** Reading and editing a long personal brief alternate between a small editing window and a separate summary surface.

**Later-revision acceptance.** Improve the native editing space or offer a clear in-place expansion that preserves caret, selection, Undo/Redo and the complete text. Retain complete review and export.

Evidence: [filled desktop inquiry](../../../../evidence/v08/ordinary-cold-88/photography-inquiry-complete-desktop.jpg), [complete disclosed text](../../../../evidence/v08/ordinary-cold-88/photography-full-summary.txt), [original content](../../../../evidence/v08/ordinary-cold-88/authored-photography-inputs.json).

### PH-04 — Draft transfer creates another header row at narrow doubled text

**Low · hierarchy, everyday quality**

**Reproduce.** Open the saved inquiry at 320 × 568 and apply the measured doubled-text state.

**Observed.** Draft transfer wraps onto an additional header row above the active inquiry.

**Observed mechanism and cost.** An occasional transfer action consumes extra vertical space while the user is working on the main form.

**Later-revision acceptance.** Place transfer in an existing contextual entry or compact header arrangement, preserving the complete label and actual export/import route.

Evidence: [narrow enlarged inquiry](../../../../evidence/v08/ordinary-cold-88/photography-inquiry-narrow-2x.jpg), [layout](../../../../evidence/v08/ordinary-cold-88/photography-inquiry-narrow-2x-layout.json), [transfer entries](../../../../evidence/v08/ordinary-cold-88/photography-transfer-controls.txt).

### PH-05 — Recipient and actual output are separated by short-height scrolling

**Low · normal and completion, everyday quality**

**Reproduce.** At 390 × 480 with doubled text, open 交付詢問, enter studio.manri@example.test, then reach 下載郵件草稿 .eml.

**Observed.** The dialog requires vertical scrolling between recipient and output actions. In the captured reached state, the recipient field is partly above the visible content while the download is available below.

**Observed mechanism and cost.** The title, explanatory copy, recipient and two output choices compete for the dialog's short content area. The task succeeds but asks the user to retain the recipient context while moving to the result.

**Later-revision acceptance.** Compose the short-height handoff so recipient context and output choice are easier to inspect together. Keep full enlarged text, native field behavior and the real .eml output.

Evidence: [reached handoff state](../../../../evidence/v08/ordinary-cold-88/photography-handoff-short-2x-end.jpg), [initial layout](../../../../evidence/v08/ordinary-cold-88/photography-handoff-short-2x-layout.json), [reached action bounds](../../../../evidence/v08/ordinary-cold-88/photography-handoff-short-2x-end-action.json), [actual .eml](../../../../evidence/v08/ordinary-cold-88/photography-handoff-native.eml).

## Repair order

1. Fix **SW-01** and verify the actual open popover and its items at normal and doubled text.
2. Improve compact active work: **SW-02**, **BK-03**, **BK-04**, **PH-03**.
3. Clarify ordinary routes and outcomes: **SW-03/04/05/06**, **BK-01/02**, **PH-01**.
4. Finish touch comfort and compact secondary controls: **BK-05**, **PH-02/04/05**.
5. Compare a stronger first empty composition for **SW-07** while preserving the calm identity.

The successful behaviors to preserve are full native content, linked objects, native editing recovery, save/reload, complete transfer and closed-browser offline return. Later fixes belong to new versioned evidence; review 88 retains this record.
