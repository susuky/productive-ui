# Anonymous first verdict — frozen before identity

All eleven A–K candidates were inspected through all 44 supplied native screenshots: desktop/phone entry and desktop/phone selected. The visual-craft ranking is **H > J > K > D > C > G > B > A > E > I > F**. The task-clarity ranking is **H > J > G > K > C > A > E > B > F > I > D**. These ranks were recorded before live operation or identity disclosure in visual-first-observations.json and are retained.

H is the visual and task-clarity winner. Its typography has a discernible voice; its queue is compact; Blocked is an immediately available tab; the first desktop detail is already a blocked deployment. J has comparable task direction and a coherent green palette, with an unnecessarily wrapped title. K is polished and consistent, with more generic task entry through a select menu. Every candidate's visible reasons and paired preference against H are in anonymous-votes.json.

## Actual anonymous operation

I exercised H, J and K: filter Blocked; search Billing; inspect REL-107 and its expired-lease note; change owner from Alex to Mina; save; immediately reload; return with search/filter intact; archive; Undo; immediately reload; download and read actual CSV; keyboard-activate a queue row and tab from owner to Save; inspect 390×640 selected/return states. All three retained the owner and restored blocked status after Undo/reload. All three actual CSV downloads contained eight records and REL-107 assigned to Mina. Export covers all records while the visible queue is filtered to one.

H's desktop-to-phone resize returned to the filtered queue, as did immediate reload on phone. Reopening the row reveals saved work. I additionally used native keyboard selection plus Tab/Enter to assign Alex on phone, reloaded, reopened, and confirmed Alex. J and K retained selected detail during the desktop-to-phone resize. The initial H script twice attempted Back when H was already showing the queue; the 30-second locator timeouts are preserved. Explicit phone row-open and Back worked.

The blank desktop space is substantial across the group. H's Save is distant from its owner field, though fixed at the bottom on phone. J's large phone title costs a line; K uses an extra Newest first header row. Those are tangible design costs even though the core task succeeds.

## Scope and failures

Live service first returned net::ERR_CONNECTION_REFUSED; parent restored the shared fixture server and the same browser context resumed. All actual candidate operations used isolated browser contexts. No source, identity mapping, prior review, skill, rubric or benchmark result had been read at this point. This file and anonymous-votes.json are frozen prior to disclosure.
