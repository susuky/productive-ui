# Receipt matching

## Comparison and design

I inspected the documented QuickBooks Online Match transactions and Receive Payment states in Intuit's [Level 2 Manual](https://quickbooks.intuit.com/oidam/intuit/sbseg/en_us/quickbooks-online/QuickBooks-Online-Level-2-Manual-%20%282%29.pdf/#page=84) through the searchable PDF description. Direct screenshot retrieval returned an error. The useful detail was a selectable reference next to its open balance and an editable payment. Xero's [Find & Match](https://central.xero.com/0/article/Reconcile-a-bank-statement-line-using-Find-Match?userregion=true) search documentation informed the independent ledger filters. Both references were observed in documentation.

The 320 by 480 trials A and B changed PAY-903 from Print edition to Workshop. In A the alternative list disappears. In B both balances stay adjacent and another target stays reachable. A1, A2b, B1 and B2b show the comparison. The first B2 did not change because the prototype reused a script binding across page content. A 1200 ms wait caught that failure before the prototype was corrected. The working product keeps the pair visible through filtering, keys drafts to that pair, and shows the remaining balances after a proposed amount.

## Evidence

The reviewed files are the last checks against the submitted code. The driver serves a local HTTP subpath, blocks outside requests and closes its server and Chromium in finally. Desktop input uses Tab, arrows, Space, Enter and typing. Phones use Chromium mobile touch contexts with real tap and touch movement events. The file chooser receives downloaded files directly. The original ledger was compared against every JSON export in the handoff tests. The five expected CSV rows were read from the downloaded file independently. A one-cent check also covered two payments to the same invoice from one receipt.

- reviewed.log and reviewed-results.json record the keyboard and two fresh mobile handoff journeys.
- reviewed-gesture.log records swipe distances and visits to the last row, taps on both sides of the primary button, amount correction and reload.
- reviewed-audit.log and reviewed-{width}-{mode}.json record actual CSS dimensions, font sizes, painted interface checks, axe for normal text, both 200% text modes and screenshots. The mobile H1 is a visually hidden accessible page title. At 200% the phone uses vertical scrolling.
- Reviewed examples include reviewed-first-allocation.png, reviewed-fully-filtered.png, reviewed-320-received.png and reviewed-390-continued.png. The JSON and CSV files are downloads from those flows.

## Corrections and timing

The first axe setup stopped because it needed an explicit browser context. The next run found small search controls, a mismatched accessible name and the hidden phone heading. The larger text preview showed a wrapped toolbar and later a misplaced selection connector. Follow-up runs used explicit browser contexts, larger inputs with clickable labels, matching accessible names, a screen-reader heading, flexible layout and a connector updated when the lists resize. Filtered totals now cover the visible results. The earlier failures remain in the corresponding audit logs and screenshots.

One short read returned queued before completion. Its exact queue interval was unavailable, so no time was subtracted. Other browser work and testing time count towards working seconds. All checks used one worker.
