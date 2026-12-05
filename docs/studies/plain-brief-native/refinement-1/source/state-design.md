# Data and action model — refinement 1

## Durable content

A saved exhibition owns its title, venue, visit date, prose, and artworks. Each artwork owns its title, artist, and prose. Search continues to cover all those text fields. JournalData retains the saved records, drafts, navigation path and query in the same local JSON document.

A WritingDraft keeps the original content fields and adds optional selection, detailsExpanded and focusedField values. Selection offsets are UTF-16 offsets in the note, matching UITextInput positions. Existing JSON without these fields decodes with nil values.

## Draft transitions

New record → type meaningful content → retain the draft → close or terminate → reopen the draft at its saved insertion position. The note keyboard is restored for a draft last edited in the note.

An existing record creates a draft only when its title, venue/artist, visit date or prose differs from the saved value. Expanding metadata, changing focus and moving the cursor do not create an existing-record draft. Reverting the content to the saved value removes that draft. Save writes the record before dismissing and removes its draft. Discard removes only that draft. The editor stops draft updates while closing or committing.

A home with only new drafts shows Continue writing and the existing add action. Search is shown once there is saved content to search. The empty-search state requires an actual nonblank query with no saved matches.

## Native writing

SwiftUI owns the screen, metadata fields, navigation and actions. A UITextView owns the long note's native text input, selection, scrolling and keyboard. UIFont.preferredFont and adjustsFontForContentSizeCategory retain Dynamic Type. The view fills the space left by the bounded metadata region and keyboard safe area. The full date wraps within the metadata width. Its existing tap target opens a native wheel picker in a sheet, keeping the picker intrinsic width out of the metadata layout.

The selection reveal runs before restoring keyboard focus, when the viewport size changes, and after UIKit completes a keyboard-frame transition. Ordinary manual scrolling does not trigger it. A native keyboard accessory offers the existing draft menu and keyboard dismissal. The system keyboard and text interactions remain in use.

## Observability

The DEBUG native-editor-probe is opt-in and read-only. It records actual text-view bounds, clipping ancestors, selection, font, content offset and caret. Its JSON retains previous probe records across real process relaunches. It does not change text, selection, scroll position or focus.

The native interaction tests use the same independent review input and append explicitly named continuation sentences. The original independent report, source and executable remain frozen. Builder observations and failures are recorded separately.
