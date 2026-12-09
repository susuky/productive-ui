# Working design note

## Observed routine and strengths

The full native workspace opens into a long workshop plan. Searching a remembered phrase already opens the exact block; a saved edit and Alt-Left return retain the text and reading position. Keep those behaviors, the coherent green/ivory identity, readable body type and direct native editor.

## Chosen problem

The actual first plan has no structural heading blocks. Its existing “Document outline” therefore opens a blank panel, despite section labels and thirty nonempty passages in the actual document. The working hypothesis is: **make the existing document navigation include its real passages when no headings exist, so a daily writer can move directly to a section without first reformatting the note; preserve all native content and the existing reveal/focus behavior.**

The implemented first pass returns the existing semantic outline when headings exist, and otherwise lists the nonempty native text blocks in order. It neither invents headings nor changes the stored note. The existing header shortcut becomes available and the existing panel search filters the complete passage text. The first actual operation opened “分工與時間” and placed the native caret in that block.

## Reference relationship

Craft source observed in official working-state documentation: iA Writer’s populated editor and library at https://ia.net/writer/how-to/quick-tour (official editor image: https://static.ia.net/2024/09/WriterEditorPane.webp). The edited text owns the broadest, lightest continuous surface; surrounding navigation remains visibly subordinate. Transfer that proportion and shared content edges, retaining Kanso’s existing CJK typography and identity.

Behavior source observed in official documentation: https://ia.net/writer/support/library/navigation and https://obsidian.md/help/plugins/outline. Both connect navigation entries directly to the relevant part of the current document. These were documented states, not an operated installation. Kanso’s existing block-reveal implementation is the native mechanism reused here.

## Two compositions under comparison

- **Folio:** an ivory document on a quiet green work surface, an expressive serif title and one uninterrupted writing column. Its map opens from the existing toolbar.
- **Index:** a light navigation rail, stronger sans-serif title and a visible passage index beside the manuscript. The map remains beside the selected working passage on desktop.

Both use the same complete native workspace and the same staffing-time correction. CSS previews stay in `variants/`; they are not product preferences. Choice will follow the painted desktop and phone reading/correction frames and fresh review.

## Work already executed

The baseline ordinary task added one explicit next-step sentence to the plan: “下一步：把等待記錄與重複提問次數放在同一張交接單。” It saved, survived a note switch and return, and was exported through Settings and Chromium’s native Save picker. The candidate continues from that complete actual-work export; the assigned complete original input remains unchanged.

## First attempts retained

The native export’s first keyboard attempt did not focus the Save dialog. After observing the native window and focusing its actual Name field, the complete ZIP saved (868,298 bytes). One automation attempt targeted the mobile search dock while native editing had hidden it; the existing Ctrl-K entry completed the same task. A long controller input was rejected before execution; the source edit was split into bounded commands. No product result is inferred from those failed attempts.

## Fresh visual choice and revision

Independent421 selected Index from all eight complete-content frames. Its decisive relationship was the selected staffing passage and matching map row, with a wider phone reading measure. Its first objection was repeated text and flattened hierarchy. I chose Index and reduced inactive passage previews to one line; the active passage remains expanded. Short standalone paragraph labels receive a quiet divider and heavier weight based on displayed text length and punctuation, without changing native block type or nesting. This is a navigation presentation cue, not a document rewrite. The light rail selected state now retains dark green ink. I also renamed the mobile action to 文件導覽 after the native formatting menu revealed that 段落 was ambiguous.

## Observed verification corrections

The first rendered light-palette audit caught muted rail text at 4.46 contrast and a translucent search placeholder at 3.42; darker muted ink and an opaque placeholder fixed them. Actual phone pointer movement exposed a 3px clipped native block-menu handle with the first compact gutter. The final phone gutter keeps at least24px. The fixed-container 200% screenshot exposed two-digit map numbers wrapping although geometry checks passed; their width now follows character size with nowrap. The original captures and reports remain.

The final short-height observation found that opening navigation halfway through a note could leave its current row below the panel viewport. The navigator now reveals that current row when it changes, preserving the selected-passage relationship. Switching notes already closes the previous map and clears its query; the actual switch was exercised and needed no change.
