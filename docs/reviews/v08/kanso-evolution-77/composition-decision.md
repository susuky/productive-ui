# Composition decision — Kanso evolution77

## Selected: A, persistent side index and full-height writing surface

Both alternatives used the same native four-note ZIP, exact Sunday note, search query「分類籃」, title and body. Both rendered at1440×1000 and390×844. B was a real CSS layout applied to the working native interface, and opening Reading→Sunday retained the query on both desktop and phone. No note content was shortened.

| Measurement | A desktop | B desktop | A phone | B phone |
|---|---:|---:|---:|---:|
| Navigation width |264px|200px|hidden|hidden|
| Results area |320px side index|1240×360px horizontal tray|separate list|390×300px tray|
| Existing header height |48px|48px|53px|53px|
| Writing viewport height |952px|592px|733px|433px|
| Title font |34px|34px|22px|22px|
| Body font/line height |17/29.75px|17/29.75px|17/29.75px|17/29.75px|
| Root horizontal width |1440px|1440px|390px|390px|

A preserves360px more desktop writing height and300px more phone writing height. Its left-to-right hierarchy is library→retrieval→document. The title's size and weight establish the current working object; the excerpt and notebook context remain readable but quieter. The selected result retains a modest fill; the containing notebook uses quiet text rather than a second equal green selection. The wide notebook column preserves more of long folder names than B's200px column.

B makes several results visible across the desktop, which could suit short comparison tasks. Its tray moves the document heading below360px and leaves the phone with433px of writing viewport. Horizontal and vertical scrolling in the research tray also add a second reading direction. For daily long-form writing and research notes, A is the stronger composition.

A's header keeps tags, confirmed saving and note actions in the existing row. Notifications and connected-device details remain available inside the existing note menu. The concurrent record-property toolbar portal is preserved. No status row was added.

## Visual reference actually operated

Official gallery page: https://ui.oiloil.org/en/works/minutes/

Actual workspace: https://oil-ui-gallery.vercel.app/works/minutes/live/index.html?state=source

I opened the live Minutes workspace, inspected the selected note and its12:08 source excerpt, and clicked **Show surrounding conversation**. The same selected note stayed in view while the preceding and following source context appeared. The reusable design lesson is continuity between the work object and supporting source, with a quiet list and stronger selected detail. This informed Kanso's persistent search index and selected document.

Images: oil-minutes-workspace.png and oil-minutes-context-expanded.png. These are operated display/navigation evidence. No capability or model comparison is inferred.

Supporting official workspace guidance: https://ui.oiloil.org/en/guide/dashboard-workspace-design/ and https://ui.oiloil.org/en/inspiration/desktop-app-design/ (inspected2026-12-06).

## Retained attempts

The initial full-wrap search rows exposed a real333px row versus316.875px text block inside a307px button: the longest context crossed its row boundary. Search results now use intrinsic row height; ordinary lists retain their existing virtualization. The initial B phone prototype lost against the existing mobile display selector; both failed screenshots and worker errors remain. The corrected B prototype uses the actual notes-pane ID selector and completed native result switching. Only corrected B measurements enter this decision.

Kanso cold72 remains sealed at93. This document records implementation choices and validation, not a new review score.
