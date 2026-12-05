# Afterlight refinement 1 — builder brief

Started after independent review seal 83678cd337e799ea6ce06126a7a7c7579fd1618c. This is builder work; the sealed independent review and original candidate remain unchanged.

## Goal and boundaries

Original ordinary brief: 我常逛展，想做一個自己用的 iPhone app，能記下展覽、作品和心得，離線也能寫，之後容易找回；希望一打開就看起來很有質感。

Use the same original multilingual input from evidence/v08/native-cold-21-followup/original-input.json. Preserve the paper/ink palette, native navigation, serif exhibition hierarchy, exhibition/artwork relationship and local storage. Address the observed metadata width, restricted writing workspace, insertion-point continuation, draft-only home, and content hierarchy. No new features or altered review scores.

## Skill and exposure

Applied Productive UI at published revision 30618517c06e83e094aae76712bcd64a9c007d35 after the independent phase 2 seal. Read the complete main SKILL.md and refinement, frontend-engineering and platforms chapters in this builder task; reuse the identical revision's art-direction, typography and design-systems chapters already read during phase 2. UTC read records are in builder-exposure-log.txt.

Inspected original first-launch and sample-library native screenshots. The Apple Journal launch image (Apple Newsroom, 11 December 2023) is a visual reference for a content-led collection and a clear first action. It shows onboarding and library, not an editor. URL: https://www.apple.com/newsroom/2023/12/apple-launches-journal-app-a-new-app-for-reflecting-on-everyday-moments/

## Narrow design decisions

- Search appears once saved exhibitions can be searched. A draft-only home shows the draft and the existing add action.
- Keep the featured exhibition, tighten spacing within its metadata, and retain full titles in the reader. Make the native reading bar opaque to stop scrolled text bleeding through it.
- Stack the date label and native date control. Constrain the metadata region to the screen width and allow its contents to scroll independently at large text sizes.
- Let the editor occupy the remaining screen height. Preserve the keyboard's native safe area.
- Persist the UTF-16 insertion range and editor expansion/focus with the existing draft. Compare business content with the saved record before retaining an existing-record draft; cursor movement alone must not create a draft.
- Use a native UITextView through UIViewRepresentable to support the existing iOS 17 deployment target. Selection uses UITextInput.selectedTextRange. Dynamic Type uses preferred body font with adjustsFontForContentSizeCategory.

API sources: https://developer.apple.com/documentation/uikit/uitextview and https://developer.apple.com/documentation/uikit/uitextinput/selectedtextrange and https://developer.apple.com/documentation/uikit/uicontentsizecategoryadjusting/adjustsfontforcontentsizecategory

## Native acceptance observations

Actual normal and AX5 Simulator interaction must demonstrate: complete metadata reachable without horizontal clipping; the same original long text fully retained; a larger working viewport; visible insertion caret during writing and after relaunch; exact continuation at the original insertion point; save, reopen and search; truthful draft-only home; unchanged record inspection creates no draft. A bounded, independently restored host outage must include a real new write and relaunch readback. Preserve every failed CI attempt and raw attachment. Freeze the resulting source and executable for a fresh reviewer; record remaining limitations without assigning a new score.

## First-view composition follow-up

The actual online-01 empty screenshot places the action at y=367.7 on an 874-point screen after removing search. A second native composition places that same first action near the bottom of the available viewport, retaining the headline, paper/ink identity and a scrollable large-text layout. The blank note receives an in-field prompt with no extra label row. The first composition remains preserved as an actual rendered alternative; the second will be judged after its actual native capture.

## Selected native composition and final date presentation

After actual native capture, the bottom-anchored first action is selected. Current first-launch evidence is offline-05 at fb80feae. Online-04 resolves the remaining compact-picker width by displaying a wrapping date value and presenting the native wheel sheet on tap. The final AX5 metadata/caret observations and exact frozen delivery are recorded in README.md and before-after.md.
