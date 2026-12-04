# Working brief
The event helper needs to identify a session, read its handover and update it on a phone, while retaining every existing session, assignment, note, overlap calculation, export and Undo.

## Initial observation
At 390 × 844 the first session begins at y=282.09px. A note edit passes through the full session editor and a closed details group. The entered state assigns Elliot to s4 and includes the clamp / 13:15 collection note. Keep those entered values and their existing Undo history.

## Visual thesis
The real rota is the dominant object: a compact forest-green dated masthead leads directly into warm paper records, with times, volunteers and contextual actions aligned for field use. Compare the existing time rail with a full-width ticket before expanding the direction.

## External craft anchor
Things 3 Today iPhone screenshot, inspected from https://culturedcode.com/things/features/ and saved at reference/things-today.png. Adopt its close relationship between a record and its contextual detail, confident task type, and restrained grouping. Our advantage is explicit time conflicts plus immediate handover editing attached to the actual repair session.

## Baseline harness correction
The first baseline script seeded localStorage on every navigation, so its recorded editPersisted=false was a harness reset, not an app save failure. Retained initial-observations.json and capture-baseline.cjs. The corrected script seeds only an empty origin.

## Composition decision
The full-width tickets added a repeated time/action row and reduced the number of complete sessions in the first phone frame. Keep the compact header and established time rail. The inline editor was narrow and left part of the existing note outside the field at normal viewing size. Use the full-width note reveal for reading and its adjacent pencil for a focused note editor. This retains the multi-note reading capability and removes the full scheduling form from a handover update.

## Initial implementation
Preserved as candidate-v1/index.html and assets. The original storage key and sessions/history payload remain. The supplied entered sessions and prior history are also the fresh-origin default, so Elliot's assignment and collection note survive a new local preview origin. Existing localStorage takes precedence.

## First real defect and repair
The first operational run passed 13 checks, then the HTML export rendered a multiline handover as collapsed whitespace. The CSV retained the newline. Kept verification-v1 results and its actual downloaded HTML/CSV. Added pre-wrap to the exported paragraphs so the shared schedule retains handover line breaks. Also replaced the phone-only 'until' prefix with a compact dash after native inspection showed a two-line end time at 320px.

## Native visual review after the passing operational run
Inspected desktop, 390px, 320px, expanded notes, focused notes, failed save at 320×568 and 320×340, the full scheduling editor, and the actual downloaded HTML. The 320px native time input clipped part of its AM/PM segment: recovered horizontal space from input padding and picker margins without shrinking the 16px input text. The shared HTML used a tall three-line date title, so its date/header now follows the app's compact hierarchy while preserving all sessions and note text.
