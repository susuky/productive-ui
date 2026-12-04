# Release queue decisions

## Working brief
Engineer checking releases throughout the day → recognize a blocked deployment and its cause → inspect, assign, save, return to the same queue → 1440 × 900 desktop and 390 × 640 phone → original records, search, filters, archive/restore/undo, export, saved work, drafts, selection, scroll and keyboard paths survive.

## Baseline used
The starting app was exercised before editing. REL-107 was filtered, opened, assigned from Alex to Mina, saved, returned to the blocked queue and reloaded in an isolated browser context. Desktop and phone both preserved the saved value and filter. The baseline audit had no findings. Files in evidence/before-* record the exact states.

## Strengths to preserve
The existing split workspace is stable; the short phone uses a dedicated detail page. Release titles, service/ID, owner and status remain available without opening each row. Navy typography, a blue selection accent and amber/green status badges already form a coherent grammar. Save and failure feedback belong to the owner form.

## Opportunity
The blocked overview hides every blocker explanation. Comparing three blocked deployments requires opening three detail views, and a remembered phrase from a release note cannot be searched. Expose the original descriptions in the blocked and searched sets while keeping the full active list compact. Search the original note too.

## Visual thesis
The release ledger dominates through aligned identity, owner and status; a navy selected band and confident system typography identify the working object; reading its blocker and opening the row begins assignment. The active form continues the same restrained blue/navy language.

## Competing compositions under inspection
- explorations/split.html: retain the fixed queue/detail relationship, add descriptions in blocked/search scope, stronger selection, slightly less header chrome and rebalance pane width.
- explorations/inline.html: put assignment inside expandable rows, keeping all blocked causes directly above each form.

## External anchor
Linear's official Triage screenshot and documentation: https://linear.app/docs/triage. Source image saved as evidence/reference-linear-triage.png. Craft target: coherent selection and compact context around the active issue. Project advantage to pursue: all three blocker descriptions and named owners visible together, with explicit local Save and return behavior.

## Failed attempts
The first orchestration call to write exploration files failed at JavaScript parsing because Markdown backticks ended the outer template string. No command executed and no product file changed. The corrected call uses plain filenames in notes.

The first split prototype applied the preview class but missed the note insertion because a source replacement anchor was too narrow. The native prototype still operated; source inspection caught the missing content. Kept split-missing-preview.html and attempt01 screenshots/results, then corrected the exact insertion before comparing compositions.

## Chosen direction
Accepted the split candidate after inspecting desktop and phone native screenshots at full size and thumbnails. Both prototypes saved an owner through visible controls. The inline alternative pushes the third blocked deployment's metadata below the 640px phone frame and shifts later records as its form opens. The split candidate displays all three blocker descriptions, owners and statuses together on the phone, with stable desktop rows and the original dedicated mobile detail route. The navy selected band identifies the active object more clearly than the baseline's very pale tint; slightly stronger release type and a balanced pane ratio carry that hierarchy into detail.

The reference's strongest craft advantage was disciplined title/metadata hierarchy and clear row separation. This candidate carries those qualities through full named owners and complete blocker descriptions, without adding a separate summary area. The original list/detail model, local-save semantics, draft model and all existing actions are retained. The inline preview implements only its target assignment slice; its Export CSV text is illustrative and it is not the deliverable.

## Connector interruption
The original exploration write command queued at 2026-12-04T17:20:32.350Z and completed at 2026-12-04T17:28:27.942Z. Shared dispatch was stalled with a live heartbeat. Kept the same queued jobs and prepared verification in transient memory. Recorded connector waiting: 475.592 seconds, included in total wall time.

## Verified result
The delivered entry is index.html, a standalone browser app with original inline assets. Open it directly or serve this directory. No product request used an external service.

All 11 actual-browser checks passed (evidence/verification-results.json):
- Matched original fixtures and default/blocked/active screenshots.
- Desktop and phone assignment, retained query/filter/selection, return, and immediate reload.
- Keyboard-only search, open, owner change, Ctrl+Enter Save, Escape return, and navigation endpoints.
- Independent drafts through switching and reload; per-record Discard.
- Archive, undo after reload, restore, useful focus and all-record CSV export.
- Actual localStorage write exceptions for Save, Archive and Undo; retained draft and successful retry.
- Original search fields, all status filters, empty results and clear route.
- Existing saved assignment/archive values and an entered draft retained at startup.
- Long Latin/CJK content, doubled root text size, 390 × 360 short phone, desktop resize, and reachable Save.
- Offline file:// entry with saving and reload.

The same original fixtures produced 0 blocker descriptions in the old list and 3 in the new blocked list at both viewports. Searching “expired lease” produced 0 results before and REL-107 afterward. Default desktop rows remain 8 complete rows with title text increased from 15px to 16.005px. Phone header spacing decreased by 4px, taking complete row boxes from 5 to 6; the sixth row's content was already mostly visible before. These are clipped-geometry and 5 × 5 hit-sampling observations, not timed speed claims.

The rendered audit returned zero findings in captured default, active, failed-save and long-content states. No page errors or external product requests were observed. Native image inspection confirmed the selected state, all three phone blockers, the retained failed-save choice and reachable retry, and the long title wrapping above its owner form.

## Exact evidence
Matched pairs in evidence/ use before-/after- plus desktop-default, desktop-blocked, desktop-active, phone-default, phone-blocked and phone-active. Every pair uses the original eight records, empty search, scroll zero, 100% zoom, DPR 1 and the requested 1440 × 900 or 390 × 640 viewport. Default selects REL-108 (Nora); blocked/active selects REL-107 (Alex). Phone active is the detail page; phone default/blocked is the queue. run.json carries these states explicitly.

Additional native screenshots: after-phone-save-error.png (failed write with Mina retained), after-phone-long-content.png (long Latin/CJK title and note), and exploration-thumbnails.png. The initial source is evidence/before.html; evidence/product.diff records the exact delivered changes. The successful CSV download is evidence/releases-export.csv. Rejected and failed compositions remain in explorations/ and evidence/attempt01-*.

## Remaining tradeoffs and next opportunity
Descriptions make blocked/search rows taller, especially for long notes. The unfiltered active queue stays compact. The dark selected band gives the current record a deliberately stronger visual weight. No further change is needed for the requested task; future queue-volume needs can be evaluated against real larger data.

## Finish
UTC start: 2026-12-04T17:14:38Z

UTC completion: 2026-12-04T17:35:24.023Z

Elapsed wall seconds: 1246.024

Recorded connector wait: 475.592 seconds (included in elapsed).

All owned browsers and temporary servers are closed. Installed skill files were unchanged. No git staging, commit or push was performed.
