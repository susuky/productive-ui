# Rendered direction decision

Inspected native 1440×900 and 390×844 PNGs before implementing the full product.

## Choice: tool ledger with contextual handoff

The ledger shows four useful tool records in the first phone frame and keeps the current holder/location next to every tool. A selected green band repeats into the detail surface. This fits the user's first question: where is a particular tool?

The queue route looks bold and presents three handoffs clearly on desktop, but at 390 px it gives each handoff almost 240 px and pushes available tools below the first frame. It also demotes the current physical location. I reject it as the default, while retaining its explicit current → next borrower relationship in the selected detail.

The finished implementation will keep the ledger's aligned facts and visible long names, reduce empty framing above the rows, and bring the chosen tool's actions closer to its actual status. Phone selection will open a bounded native detail dialog rather than putting the selected surface beneath the entire list.

## External reference inspection

Vesper's desktop view has particularly disciplined horizontal alignment and modest row chrome; status exceptions stand out without dominating every row. Its content hierarchy is materially more information-dense than the generated material preview. Borrow-room's task is smaller, so a persistent selected tool can replace its wide navigation and chart.

Observed reference screenshot: reference-vesper-desktop.png. Captured phone screenshot is available for the next pass. This is visual inspection so far; reference interaction is not yet claimed.

## Material preview

The generated tokens produce a readable Chinese palette and selected state. The preview's large heading, process-reason block and English form labels belong to its demonstration, and are not being copied into the product. I use the exported semantic tokens with original domain composition and native controls.

Evidence: direction-ledger-desktop.png, direction-ledger-phone.png, direction-queue-desktop.png, direction-queue-phone.png, materials-desktop.png.
