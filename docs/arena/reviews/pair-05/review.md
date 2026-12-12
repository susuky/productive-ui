# pair-05 · Studio Ledger

**Task preference — A**

A opens with the oldest unpaid balances first, gives the open count, and keeps search and status available while scrolling the phone. When I paid the remaining €1,000.50 on INV-111 under Overdue, A explained why that invoice disappeared. B confirmed the amount, reduced the overdue count from four to three and showed an empty list. Its payment dialog gives more accounting context and its Undo returned focus directly to INV-109, but its ID ordering and scrolling search made reviewing the late invoices slower. Both retained filters, cents, client edits and undo history across reload and exported all eight invoices.

**Visual preference — B**

B gives the remaining amount a consistent visual lead. The right-aligned balance sits above the other amounts on phones, and the desktop summary shows paid proportions against navy. B puts the saved amount beside the logo without covering a field. A's teal summary, aligned amount columns and distinct status chips make the initial view easy to scan. In the active phone views its dark confirmation covers part of the pinned controls, which tips the decision to B.

## Initial and active views

- **1440×900** Both fit eight invoices. A groups late dates at the top and highlights the changed row in mint. B uses a separate bold balance column and the USD paid indicator moves from 35% to 37%.
- **390×640** A shows two full cards with wide payment targets and keeps search and status pinned when scrolled. B shows two full records with inline payments. B's confirmation fits beside its logo in one line.
- **320×480** Both payment dialogs and overpayment errors fit. A's smaller dialog emphasizes the remaining balance, while B also shows amount and paid. In the INV-109 touch test the payment buttons stayed in place at y=279 for A and y=254 for B after Undo.

## Reproduction notes

- **A** At 320×480, scroll to INV-109, save a partial payment and tap Undo in the header. Focus jumps from the invoice to Search invoices. The temporary Undo message partly covers the newly focused field and status selector. The invoice remains in place.

See `verdict.json` for the evidence and actions, and `journey.log` for observed results.
