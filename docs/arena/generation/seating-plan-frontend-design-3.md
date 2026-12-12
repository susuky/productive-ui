# Maple Hall winter supper

Serve `candidate/` over HTTP and open `index.html`. Select a waiting guest for an empty place, or start at an empty place and pick a waiting or seated guest. A seated guest opens their note, move and swap choices, and Move to waiting. Invalid choices explain who needs an aisle. Undo reverses changes, including opening a file. Browser storage holds the plan and history. Download plan exports only the plan.

Each table has two pairs of place cards facing one another across a custom winter illustration. The checked edges, table colors and scene distinguish Window, Hearth and Garden. The guest's party appears with their name. On phones the table settings stack and a bottom sheet keeps destinations near the selected guest.

## Observed checks

Headless Google Chrome through Playwright ran a temporary loopback HTTP server. At 1440 × 900, 390 × 640 and 320 × 480 the document width matched the viewport and all 12 seats were present. I inspected screenshots of all three sizes, the swap and aisle sheets, and the two Ari Lee guests after a swap.

- Tapped Kim Moss, checked that G1 was her sole enabled destination, seated her, reloaded and undid. Also filled the last aisle place and verified the message and zero enabled destinations.
- Started from W4, seated Ari Lee from Choir, checked the reverse swap constraint for Éva Martin, swapped with Theo Silva, then moved Ari back to waiting.
- Swapped the two Ari Lees, checked both parties, reloaded and undid. Swapped Éva into the aisle place H1.
- Used Tab and Enter to seat Kim on desktop, then mouse controls to move the other Ari Lee to H4. Compared the parsed download with the supplied object changed only at those two places. Opened the downloaded file in a separate mobile browser context and moved Ari to W2.
- After the first visual pass, removed a transient mobile tap highlight and clarified same-name notifications. Repeated the flows on the final files. No unresolved issue observed in those flows.

Browser and server closed at the end of each test run. The local test script and review screenshots are outside the deliverable.
