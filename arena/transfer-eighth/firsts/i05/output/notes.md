# Northbank Tool Library

## Decisions

The old product paired name and ID correctly and scoped returns to individual items. Its one-copy picker closed after each selection. Keep the identity visible from the first result to the returned copy. Let the search accept the next asset ID immediately, keep all dates and note with the basket, and give the next member a fresh form.

I operated the supplied product at all three requested sizes. I consulted the documented issue grouping and counts in [Linear display options](https://linear.app/docs/display-options) and search-to-cart behavior in [Shopify POS](https://help.shopify.com/en/manual/sell-in-person/shopify-pos/inventory-management/searching-for-products). I used the original product's return and file workflows and drew all tool art for this product.

At 320 × 480 the enlarged portrait option showed two full drill results. The horizontal option showed all four, including the unavailable copy, both identical available copies, and the corded alternative. I selected T-002 in each option and compared the same results. The final horizontal design keeps marks, IDs and the action in fixed positions. See draft-320-portrait and draft-320-stripe, a before selection and b after. On desktop the basket stays beside search. On a phone the same basket occupies the screen after Review.

## Evidence

- before.log records a test locator selecting every return action on the original product. before-retry.log records the corrected run.
- flows-first.log and first-failed-1440.png retain the keyboard failure. The first Tab shortcut skipped removal controls. The new destination is the top of the basket. The first CSV run stopped on the missing desktop download.
- draft-audit.json retains the accessible-name mismatch and initial measurements. Visible member and tool labels now supply the names. The masthead wraps and availability can move under the tool at 200%. The short screen uses local scrolling for the list and basket. second-audit.json contains the rerun, including measured font sizes.
- flows-second.log and csv-second.log cover a new checkout, independent return and complete files in each viewport. continuity-first.log covers the actual unchanged original product followed by the update on the same path, conflicting tabs, an injected failed storage write and a real retry. handoff-first.log follows a downloaded desktop file through two separate phone browser contexts.
- The local serving helper in browser.cjs uses a nested path. It blocks requests outside the loopback origin, disables GPU use and closes Chromium and the server. All test data stays in disposable browser contexts. No external reviewer was used.

The exported workspace preserves saved native records and history. The new-loan form is temporary until checkout. The CSV item rows retain loan and member IDs, names, physical asset IDs, all three dates, status, and the complete note.
