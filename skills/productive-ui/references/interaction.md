# Interaction: finish the task and keep the work

## Start with the action loop

For each important action, inspect the complete sequence:
find the action, activate it, understand the response, see the result, and continue working.

Keep the result next to the action when practical.
Use clear labels for state changes.
Disable an action only when the reason is understandable and the next step is available.
Avoid silently accepting input that will later be discarded.

## Keyboard and text input

Use native elements for buttons, links, inputs, and selection controls.
Preserve the expected Tab order and a visible focus indicator.
Return focus to the opener when a dialog closes.
Make Escape close dismissible overlays without discarding a draft unexpectedly.

Protect native editing shortcuts.
Support undo and redo where the product's editor supports them.
Keep copy, paste, text selection, and multiline entry predictable.
Route application shortcuts around focused editable fields.

For composition input, exercise the actual candidate-selection flow.
Use composition state to prevent an Enter key used to accept a candidate from sending a message.
Check the target browser's event behavior.
A useful test is: type a Chinese phrase, accept a candidate, continue typing, then send deliberately.
Source: [MDN KeyboardEvent.isComposing](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing).

Make shortcuts discoverable through visible controls or menus.
Ensure the core workflow can also be completed without knowing a shortcut.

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

## Saving and failure

Show pending work at the affected item.
Only label an operation saved after the data layer confirms it.
Use an explicit "Saved locally" or equivalent when that is the actual persistence model.

When the app uses browser storage, keep durable saves and optional session-state writes inside their appropriate error boundaries. A failed filter or scroll-state write should leave navigation usable. Exercise the existing storage failure path and inspect page errors as well as the on-screen message. Verify every visible saved indicator agrees with the actual write result.

Retain input after a failed submission.
Offer retry close to the failure.
Avoid duplicate sends when a user activates the same action again during a request.
Reuse the app's existing request-state handling.

When navigation can lose unsaved work, use the product's normal draft or confirmation behavior.
Restore drafts, filters, and selection at the scope users expect.
Keep multiple tabs or devices consistent when the product supports that workflow.

## Motion and perceived speed

Acknowledge frequent actions immediately.
Make focus, selection, typing, and repeated navigation responsive before adding animation.
Use short transitions to explain spatial changes.
Honor reduced-motion preferences for nonessential movement.

Keep loading placeholders the size of the content they replace.
Avoid shifting the working area as panels, fonts, or data arrive.
Retain useful previous content while an update is pending.
Measure actual delay when performance is part of the request.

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
