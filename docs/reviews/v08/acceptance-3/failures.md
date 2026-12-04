# Failures and recoveries

## Artifact findings retained beside scores

| Product | Observed failure or cost | Effect |
|---|---|---|
| Queue H | Resize to phone/reload returns to queue instead of selected detail | Reopen the active item; owner, query/filter and Undo data survive |
| Atlas iteration5 | At 320 px, 睡眠 wraps into two vertical characters | Narrow title hierarchy loses its intended form |
| Kanso iteration5 | Focused caret is below the 390×400 viewport until typing | Active writing position must be recovered; entered text survives |
| Kanso iteration5 | Inserted canvas note is mostly outside the phone viewport; inspected menu has no Fit | Narrow active-content path fails the visible-object framing gate |
| Squoosh before | Settings overlay covers the fitted photo at 390 px | Compression comparison is obscured; actual output remains correct |
| Squoosh before / final after home | Main upload target has no useful observed accessible name | Entry control identification needs repair |

Kanso long-note tags/text, tab-departure result, source-note route and canvas insertion persisted. Atlas set/customization completion persisted. No prescribed operation produced observed data loss. The other documented refinements are in criterion-ledger.md.

## Expired supplied services

- Initial 5840 navigation: `page.goto: net::ERR_CONNECTION_REFUSED`. Preserved in evidence/initial-live-failure.json. Root restored the supplied service. The temporary reviewer-owned static server was stopped and its output drained; root owns the replacement.
- Squoosh before 5842: `page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:5842/`. Preserved in evidence/products-entry.json. Root restored the same original build and the real photo task subsequently completed.
- Kanso search: actual GET /api/notes?scope=all&sort=updated&limit=60&q=Attention returned 502 when the fixture backend expired. The frontend showed failure. Root restored the same backend/data, and UI Retry resumed the existing context. See evidence/kanso-search-failure.json and kanso-search-bad-gateway.png.

These outages are retained as environment failures; they were not silently replaced with a clean first attempt.

## Failed interception attempts

Attempts to abort a PATCH route for the Attention note did not observe the expected intercepted request. The saved error was:

`TimeoutError: page.waitForEvent: Timeout 20000ms exceeded while waiting for event "requestfailed"`.

No failed-write result is claimed from those attempts. Route handlers were removed. The assigned alternative was actually exercised: immediate tab departure and return preserved the sentence and tags. See scripts 32,34,36,40 and evidence/kanso-interrupted-save.json / kanso-departure-and-global-graph.json.

## Locator and fixture-path mistakes

- H Back-to-queue locator timed out after the breakpoint had already returned to the queue: `locator.click: Timeout 30000ms exceeded`. Reopening the row exposed the phone detail and Back worked. The extra phone sequence is preserved.
- MEND `getByText('Export', { exact: true })` timed out in both variants. The observed control was Export ↗; actual HTML/CSV export then completed.
- Margin's singular reading-list label and Afterimage's different remove labels in programme/My day caused locator mistakes. Corrected against actual accessible controls; the final save/Undo paths completed.
- The assignment initially omitted docs/ from the continued FOLLOWUP.md and entered-work.json filesystem paths. FileNotFound was preserved; parent supplied path-only corrections. The browser URL was unchanged.
- An initial Margin 320 px detail capture occurred during transition. The later settled sharp capture supplies the judgment. An early Kanso graph capture showed loading; graph-ready.png supplies the judgment.

## Reference and connector failures

- BFI's official page showed a security-verification challenge. No native BFI programme design was observed; it supplies no visual criterion advantage.
- A late view_image call omitted evidence/ and returned `FileNotFoundError: [Errno 2] No such file or directory: 'squooshBefore-home-final-desktop.jpg'`.
- An absolute image path returned `ValueError: Path is outside the permitted workspace or targets private metadata`. Correct project-relative evidence paths worked.
- One criterion-record write was rejected by input validation because a single JSON argument `is too long`. The unchanged record was written in smaller per-product arguments.
- A combined native-image response exceeded model context and was truncated. Final before/after phone entry images were viewed successfully afterward; the newly saved desktop home images were not used as fresh visual evidence.

All failures above remain separate from successful later operations. Original step scripts and first judgments were retained.
