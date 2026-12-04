# Anonymous first verdict — frozen before identity

E is my first choice for both visual craft and task clarity. Its compact queue, clearly selected record, visible counts, contextual previous/next controls and adjacent Owner/Save controls form the most deliberate working interface. B is the strongest alternative visual direction: coherent charcoal/orange and crisp text treatment. M shares E's useful structure but its pale selection and taller chrome give the current record less emphasis.

Visual craft: E > B > M > J > I > F > K > D > A > L > G > H > C.

Task clarity: E > M > I > A > B > L > J > K > F > D > C > H > G.

Every A–M entry and selected Billing worker retry state was opened in a new browser context and captured at 1440×900 and 390×640. All 52 screenshots were viewed. Specific reasons and every pair against E are in anonymous-votes.json. No candidate identity, product source, prior reviewer output, benchmark score or target score was read.

## Actual anonymous workflows

E, B and M, the union of both top-two sets, were each exercised separately on desktop and phone. In all six runs:

- Chose Blocked, searched Billing, inspected REL-107 and the expired-lease note.
- Changed Alex to Mina, observed unsaved feedback, clicked Save changes and immediately reloaded.
- Mina persisted, and search Billing plus Blocked filter remained available after return.
- Archived REL-107, saw an empty filtered queue and an Undo action, used Undo, and reloaded. The release returned with Mina assigned.
- Cleared the query/filter and actually downloaded releases.csv: one header plus eight original records, including the saved Mina assignment.

No required workflow failed. B returns directly to the filtered queue after Save on phone; E and M retain the detail after Save and show 'Saved locally · Assigned to Mina'. E additionally shows the matching release note in a filtered queue result, making the return more informative than M. E/M's / shortcut focuses search; B's / key left focus on Export. The latter is an observed shortcut difference, not a failed requirement to support that particular key.

E and M show draft/current owner separately and expose Discard; this is more precise feedback than B's generic Unsaved changes. Their counted filters update immediately after archive and Undo. E/M's empty detail pane after archive is sparse but the primary queue recovery and Undo remain visible.

Evidence: phase-a/operations-EBM.json; phase-a/{E,B,M}-{desktop,mobile}-{blocked,saved,returned,archived,final}.png; the six downloaded CSV files. Runnable replay: node docs/reviews/v08/acceptance-5/phase-a-capture.cjs and node docs/reviews/v08/acceptance-5/phase-a-operate.cjs E B M.

These rankings and observations are frozen. Later identity/provenance and continuation operations will be recorded separately.
