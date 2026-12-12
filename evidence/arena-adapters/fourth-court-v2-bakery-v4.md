# Fourth court v2 / bakery v4 adapters

Court v1 parsed the point digit following “0 games won” as a game total, causing false failures even though the snapshot shows zero games for both players. V2 reads each smallest visible label separately and prefers a number directly before “games” before trying a label-before-number form. The game, point, service and file expectations are unchanged.

Bakery candidate 1 uses a modal with a plain “Pick up” confirmation. V3 filled its quantity and did not submit it because its broad-page confirmation pattern only accepted “Pick up” followed by digits. V4 scopes confirmation to the visible dialog, where the plain verb is unambiguous. Before declaring the matched active view reached, V4 performs the already-required downloaded partial-record comparison; it previously performed that same comparison immediately after the screenshot. This ensures a dialog left open or unsubmitted cannot be labeled the requested active state.

All first reports remain published. Every submission receives the common latest adapter before review; generated source and expected outcomes remain frozen.
