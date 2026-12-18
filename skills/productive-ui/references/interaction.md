# Interaction: finish the task and keep the work

[Edit and return](#editing-in-decision-order) · [Unchanged Save / Undo / Redo](#undo-and-redo-committed-work) · [Text and focus](#keyboard-and-text-input) · [Locale / RTL](#interface-messages-across-locales) · [Selection](#selection-and-contextual-actions) · [Save / failure](#saving-and-failure) · [Draft continuation](#continue-the-original-draft) · [Another client](#continue-on-another-client) · [State checks](#state-checks)

## Start with the action loop

For each important action, inspect the complete sequence:
find the action, activate it, understand the response, see the result, and continue working.

Keep the result next to the action when practical. A routine success can use the existing control or status and clear after acknowledgment; reserve persistent space for an unresolved error, recoverable draft or available Undo. Clear a completed-operation notice when the person resumes input, so it cannot cover the new work. A later routine success must retain an available Undo.
Use clear labels for state changes.
Disable an action only when the reason is understandable and the next step is available.
Avoid silently accepting input that will later be discarded.

## Editing in decision order

When editing an existing record’s metadata, validate its active resource allocations and retain completed historical relationships. Exercise return, reassignment and a later note edit using the actual native records; unrelated historical associations should remain intact.

For an active assignment or queued request, provide a direct correction path for its person, contact, location and date. Update the same native record while retaining identity, start or creation time, history and queue position. Exercise a small correction with an unchanged past date, and compare the complete ordered records and adjacent drafts after Save, Undo and reload.

Put the frequent choice before optional suggestions derived from it. Keep that choice and its completion control reachable on a small phone. Exercise an unfinished selection and an invalid value: availability and recommendations should describe the valid current state, without inviting a large secondary change while the primary decision is incomplete.

Measure completion through returning to useful work. A successful save should leave the user able to continue without an extra acknowledgement unless the result requires a new decision. Put Undo beside the resulting work or in the existing recovery control. Count every activation through that return, including closing a success panel.

## Undo and Redo committed work

Use the focused editor's native Undo/Redo for text still being authored. A saved correction, completed status or moved record belongs to the application's action history. Give each committed action its inverse and its replay, scoped to the affected record and fields. Keep the full before/after values independent of later mutable record state, so changing another field or record leaves that historical operation intact.

After Undo, expose Redo in the same existing menu or tool group and make its target clear. Preserve both through inspection, record changes and the product's normal return/reload lifecycle when saved history survives there. An unchanged Save keeps the available redo action; a new committed edit after Undo starts the new branch. Keep later unrelated corrections and pending drafts in place.

Use standard platform commands. Route application shortcuts around focused editable fields, and keep a touch route beside the existing correction actions when the platform has no visible system route. Operate one complete saved correction through Undo → another record's correction → return → Redo, including reload, and compare every full record and draft. Show each result at its affected content, with focus on a useful surviving control.

Apple's [Undo and redo guidance](https://developer.apple.com/design/human-interface-guidelines/undo-and-redo) describes command naming, standard shortcuts, visible results and toolbar placement.

## Keyboard and text input

Use native elements for buttons, links, inputs, and selection controls.
Preserve the expected Tab order and a visible focus indicator.
Return focus to the opener when a dialog closes. After editing and saving a record, return to that record's current control; resolve it after rendering by its stable identity.
Make Escape close dismissible overlays without discarding a draft unexpectedly.

Treat focus as part of the state transition. When the activated control becomes disabled, hidden, or removed, place focus on a useful surviving control or the updated content after rendering. Keep it inside an open modal. After Undo recreates an item, resolve its current control by the item's identity rather than retaining a detached DOM node.

For example, advancing to the last saved book can disable Next: move focus to Previous or the current book heading. Removing and undoing the book should leave a useful saved-book action focused. Exercise both endpoints and remove/undo with the keyboard; inspect focus after rendering and native dialog close events have settled.

For a reading/editing switch or a return from another record, preserve the complete draft, caret and actual reading anchor. Capture the position in the state being left and restore it after the destination renders; focus its useful control without scrolling the passage back to the top. Transfer focus to the visible destination and stop an unfinished scroll animation from the previous mode. Replay several switches, type immediately, and test the beginning and end of a long document. Keep a frequent mode switch in the existing document controls.

Protect native editing shortcuts.
For structured text, create an empty block, type, Undo, Redo, and type again; repeat after the native persisted history restores. Keep caret restoration with that history transaction and resolve the current text node or stable block and offset after replay. Continued typing should resume at the intended position.
Keep a menu's trigger rendered while focus is in its portalled content. Exercise keyboard opening and Escape through that actual portal, then inspect focus on the visible trigger after the native close event.
Preserve both Undo and Redo when an editor manages its own history. Keep touch Undo and Redo available through the correction sequence in the existing tool group, so inspecting and revising the result does not require repeatedly reopening the same menu. Start from an explicitly saved field, insert a meaningful phrase in the middle, and compare complete values after one Undo, Redo, Save and Reload. Include a multiline insertion and selected-range replacement. For rich text, clear the entire document and rewrite it: the empty editor should recover an ordinary paragraph, and Save/Reload should retain exactly the newly authored content. A new edit after Undo must discard the abandoned redo state while retaining the full surrounding content.
Keep copy, paste, text selection, and multiline entry predictable. Drive paste through the actual clipboard and its keyboard shortcut so the editor’s paste handler participates. Use the clipboard format to distinguish literal text from native rich content. Plain text keeps its punctuation, indentation and blank lines. Exercise a middle insertion, a selected-range replacement, and copy into an external plain-text field against the full original input. Preserve meaningful native rich structure and the product’s explicit Markdown import/export actions.
For a rich editor, replay both its native clipboard format and ordinary text/html. Copy a complete existing document into a genuinely empty document and compare the full text, paragraph boundaries and meaningful block properties. Follow pasted internal links to the actual destination, then repeat after a native export/import into a fresh workspace. A correct label can conceal a wrong destination; retain the failed paste and its original clipboard payload when correcting it.
Keep the native editing node and its transaction stable during typing. Check the first saved-to-pending transition as well: inserting a status marker can split the first phrase even when later updates reuse it. Keep that marker in place and update its state; replay the same complete phrase and Undo/Redo. Initialize or restore its value at that explicit transition; keep the focused field's raw typing, including trailing spaces, through the declared commit or blur boundary. Repeated value/defaultValue writes, adjacent text or glyph replacement, and redundant document.title assignments can split an ordinary insertion into one-character Undo steps. Replay at ordinary typing speed while background sync finishes. When one Undo returns only part of the insertion, compare the same input sequence in a blank native field, then remove the observed interference. Keep per-character persistence separate from unnecessary per-character presentation updates, and preserve caret, selection and composition boundaries.
Route application shortcuts around focused editable fields.

For composition input, exercise the actual candidate-selection flow.
Use composition state to prevent an Enter key used to accept a candidate from sending a message.
Check the target browser's event behavior.
A useful test is: type a Chinese phrase, accept a candidate, continue typing, then send deliberately.
Source: [MDN KeyboardEvent.isComposing](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing).

Make shortcuts discoverable through visible controls or menus.
Ensure the core workflow can also be completed without knowing a shortcut.

## Interface messages across locales

For RTL or mixed-direction work, use the [layout direction decisions](layout.md#compose-and-operate-right-to-left-work) for markup, icons, ordered controls, motion and chart meaning, then exercise the localized journey below.

Trace the touched journey's visible strings to their actual sources: locale catalogs, component literals, CMS entries, and API responses. Record the names used for its objects and actions; use them consistently in navigation, controls, accessible names, errors, and completion states. Edit the owning source and preserve the user's authored content.

Use the product's existing message system. Write each message as a complete sentence with named values, so a translation can change word order. Put plural and selection branches in that message; select them with the target locale's rules through the framework's formatter or [Intl.PluralRules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules). Format numbers, dates, units, and lists with the existing locale-aware formatters. Keep backend error codes separate from the localized explanation and available recovery action.

Operate the real journey in every affected supported locale. Check zero, one, and several items against the actual collection; inspect empty, filtered, pending, error, and completed states that the product exposes. Check long names, variable placement, punctuation, and the displayed count's scope. Revisit the same state after changing language, then inspect the narrow layout and enlarged text. Keep the message beside its object or existing control; a translation should not add a new row for an already available secondary action.

Deliver the changed source keys or literals and their before/after states. Reuse this small journey inventory for the implementation; introduce a new localization framework only when the product requires one.

## Keep summaries tied to saved facts

Derive offers and prices from their actual eligibility conditions. Changing party size, duration, quantity or availability should update the displayed summary, copied text and saved inquiry consistently. For an out-of-range request, offer the product’s real quote or adjustment path; retain the complete input. Exercise one boundary value and one value beyond it.

Derive each count from the noun it names: unique equipment, borrowing events and borrowed units have different scopes. Preserve that scope through history, filters and import previews. Derive relative-time copy from the actual saved timestamp and current time, and refresh it when the person returns or keeps the view open. Use an explicit date when that communicates the history more clearly. A persisted phrase such as “just now” ages with the data it describes.

Distinguish a new payment from the total already received. When a person receives the remaining balance, show that balance as the amount being added and derive the cumulative total from saved payments. Exercise an initial partial payment, a later remainder, a correction and Undo against the complete record. Where the product exposes edit history, identify the actual changed fields and make their before/after values readable.

## Pointer, touch, and dragging

Make the whole intended target clickable.
Keep hit areas clear of overlapping controls.
Provide accessible names for icon buttons.

Separate selecting text from dragging a container.
Use a handle when a whole-row drag conflicts with editing or selection.
Support a button, menu, or keyboard route for a drag operation when practical.
Verify the stored order after dropping, navigating away, and returning.

On touch, expose the same essential actions without hover.
Keep the active field and completion action visible above the software keyboard.
Check a real touch surface when behavior depends on gestures or the keyboard.

## Selection and contextual actions

When several items can change together, make the group action discoverable in the existing toolbar. Show its scope, selected count and a way to clear the selection close to those items. Distinguish an open detail from checked items and keyboard focus. For instance, a leading edge can identify the open item while checkmarks identify targets. Keep identity marks beside names, clear of changing actions. [Carbon's data table](https://carbondesignsystem.com/components/data-table/usage/) illustrates how the same toolbar space can switch to group actions.

Try an open item outside the checked group. Change the filter, confirm the intended scope, apply one change and undo it. Compare different original values and a neighboring record through reload. Watch for shifting columns or action targets as the selection changes.

Create work in the scope the visible surface promises. Name a child-page action accordingly; a global overview uses its explicit collection or the user’s configured default, including through keyboard shortcuts. Hidden navigation state should not silently attach new work to a previous parent. For a deep search hit, show the matching passage and open its actual location; carry the query through neighboring views.

Bind the selected object to every dependent value and destination. Selecting a day in a chart should update the readout, its date, and the links to that day's details. Selecting a record should preserve its identity through editing, completion, and returning to the list.

Keep a persistent visual selection after hover ends. Distinguish a range's end date from the selected observation when both controls exist. Test a nonfinal item and a missing observation, then navigate away and return.

When a selection should survive navigation or reload, synchronize it with the product's existing route or session state. Make the selection through the actual UI, then exercise browser Back, Forward, reload, and the app's own return controls. Use replacement for in-page state changes when scrubbing or repeated selection should keep one history entry.

Give editable properties the same visible field treatment as their peers. A colored value inside a selection field needs a recognizable control boundary and a usable hit area. Check the actual rendered component and its matched styles.

When a successful action closes or replaces a panel, verify any needed view-state updates survive that unmount. Test reopening the panel and reloading the app.

In a shared toolbar, opening one utility menu should close the previous utility. After moving an action out of a submenu, exercise the old-menu → new-control path; the old panel must release the new control and its click target. Keep the action in the existing toolbar. Exercise each view's first-create action in an empty browser profile before importing existing work. Attach control handlers to the controls that the current empty or populated state actually renders; a populated replay can conceal a broken first-use path.

For a canvas or spatial editor, preserve the chosen zoom and the useful view of the selected object when the viewport changes. If a previously visible selection would be clipped by a narrower frame, compensate the scroll or pan around that object after the new frame settles. Keep a view that still fits in place, and respect the next deliberate pan. Exercise desktop → phone → desktop with an actual selection and manual zoom, then reload. Keep automatic Fit as an explicit mode with its existing return action.

## Saving and failure

Show pending work at the affected item.
Associate each acknowledgment with the submitted object and complete values. A late result keeps newer typing and another open record in place. Only label an operation saved after the data layer confirms it. Publish the first visible completion state after every part of that operation is durable, including its local drafts and original attachments. Immediately navigate away at that first completion, then reopen the original work and cold-start offline; compare the complete values and files.
For a long import or restore, show actual phases and units: records, original files and unfinished drafts. Show an unknown total as the current phase. Keep the incomplete state beside the existing import action when the person leaves and returns. Resume through the existing job or request identity; when a local file is required again, offer that selection there. Preserve newer work already created in the workspace while the earlier restore was interrupted.
Use an explicit "Saved locally" or equivalent when that is the actual persistence model.
When an item action or settings dialog already writes its changes, show another Save only for actual remaining edits. Keep completion separate from persistence, and reopen the record after each action to verify its state.

### Continue the original draft

When edits remain pending after leaving a detail view, show that state at the original item. Continue one available draft through its existing edit action; use the existing history or comparison surface when several versions require a choice. After saving a continuation, finish that exact source copy and retain its complete text in history. Keep any newer text authored by the original client pending. Derive list previews, summaries and downloads from the same explicit saved-or-pending state. Before exporting, resolve the affected pending values or clearly present which values will be exported. Inspect the existing export contract: field names, order and all-record versus filtered scope. Keep that established operation available. Put a newly requested filtered or richer export in the same existing action area with its scope named; inspect the actual downloaded rows and columns. Replay: edit without Save, close, reload, find the draft, then export and inspect the actual file.

An attachment in an unfinished capture needs its ordinary read and original-download actions alongside its name. Keep those actions available after leaving, returning and native transfer, before final submission.

Keep user-authored text complete. Use a length limit only when a real storage or product constraint requires it, and expose that constraint before input is lost. Name an editor for the object and full task it changes; a title-edit entry can open the same full session editor without renaming the dialog to the entry control.

When the app uses browser storage, keep durable saves and optional session-state writes inside their appropriate error boundaries. A failed filter or scroll-state write should leave navigation usable. Exercise the existing storage failure path and inspect page errors as well as the on-screen message. Verify every visible saved indicator agrees with the actual write result.

Retain input after a failed submission.
Offer retry close to the failure. Keep the failed field, its status and Retry in one visual group, including when that field autosaves.
Avoid duplicate sends when a user activates the same action again during a request.
Reuse the app's existing request-state handling.

### Continue on another client

When navigation can lose unsaved work, use the product's normal draft or confirmation behavior.
Restore drafts, filters, and selection at the scope users expect.
Choose continuity from the requested routine. For the same work on a phone and a laptop, or a handoff between operators, use the project's shared workspace and identity or implement the smallest complete shared path the routine needs. Create a record with its original attachment in one independent client; continue the next action in another and return to the first. Preserve a pending draft while another client updates the saved record, and surface an actual competing edit beside the affected field. Use the existing status and control area for saving, offline work and reconnection.

## Motion and perceived speed

Acknowledge frequent actions immediately.
Make focus, selection, typing, and repeated navigation responsive before adding animation.
Use short transitions to explain spatial changes.
Honor reduced-motion preferences for nonessential movement.

Keep loading placeholders the size of the content they replace.
Avoid shifting the working area as panels, fonts, or data arrive.
Retain useful previous content while an update is pending.
Measure actual delay when performance is part of the request.

Keep selection geometry invariant (`deltaCanvasY <= 1px`): place multi-select batch controls in a fixed inspector or reserved slot rather than pushing the main table down. Isolate mixed values on batch edits with a dirty-field set so untouched fields (including `null` and multiline notes) are never overwritten, commit the batch as one atomic Undo/Redo step, and preserve unsaved drafts across filter changes.

## Platform capabilities

Inspect the current framework, accessibility primitives, and supported browsers.
Use native dialog, popover, CSS layout, and other platform features when they meet the task.
Consult current primary documentation for newer features.
Use feature detection where support affects behavior.
Keep established project components when they already solve the interaction.

## State checks

| State | Required behavior |
|---|---|
| Empty | Offer the action that creates or imports the first useful item |
| Filtered empty | Preserve the query and offer a clear way to adjust it |
| Loading | Identify what is pending while keeping usable controls active |
| Error | Explain what failed, retain input, and expose the next action |
| Saved | Show the resulting value and allow the user to continue |
| Permission denied | Explain the unavailable action and the permitted route |
| Offline | Show useful available content and the actual save or sync state |

Exercise only states that the product supports or that the change introduces.
## Dense-Workbench Standards (Late-2026 Verified)

- **Composite ARIA Grid keyboard discipline**: Treat high-density tabular editors as a single composite widget (`role="grid"`, `aria-rowcount`, `aria-colcount`) with roving `tabindex` (`0` on the active cell, `-1` on peers) so `Tab` moves cleanly between workbench regions rather than trapping through every cell. Support `Arrow` navigation, `Home`/`End`, `Ctrl+Home`/`Ctrl+End`, `Enter`/`F2` to enter edit mode, and `Escape` to cancel or clear selection without leaving focus stranded.
- **Zero-shift (`0.00` CLS) batch-action & inspector surfaces**: Never push the primary canvas, chart, or table downward when multi-select batch controls or inspector panels activate. Reserve a fixed-height toolbar slot or overlay rail so `deltaCanvasY === 0` across selection changes; apply edits strictly via a dirty-field set so untouched mixed-value attributes (`— Mixed —`) remain preserved on each selected row, and bind every batch mutation into 1-step Undo/Redo.
- **Truthful offline persistence & recovery**: For local-first browser workbenches, persist state automatically to `localStorage`/`IndexedDB` with a visible save-state indicator, versioned JSON import/export, and an honest capability boundary (no fake "cloud synced" badge when offline); if local storage is unavailable or quota-exceeded, surface a non-blocking recovery banner rather than failing silently.
