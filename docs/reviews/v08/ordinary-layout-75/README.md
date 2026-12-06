# Ordinary layout75 — complete identity in a short viewport

## Shipped changes

Stillwork40 removes the redundant home wordmark only at widths up to360px. The existing scene selector and options remain directly operable. At320px with actual2× text, measured title/options overlap changes from 760.78 to 0.00px². The document history repair from39 is retained.

Bookshop3 places reservation ID/status and the collection date before the complete customer name on phones. In the same390×480 actual2× scene, the complete date moves from y630.73–842.36 to y172.39–373.02. The full multilingual name remains present. Desktop uses the existing sequence.

## Actual alternatives and preserved attempts

Bookshop candidateA reduced display-title hierarchy while retaining the original order. Its date still ended below the short viewport; the full matrix and failed result remain in bookshop-attempt2. CandidateB changes the hierarchy through layout and passes the same original data and conditions.

Attempt1 completed all33 Stillwork checks, then stopped because the bookshop harness used an ambiguous label that matched a button and a named dialog. That failure remains verbatim. The corrected harness uses the visible button role. The final bookshop run passes 48 checks. The aggregate completed-verification.json cites these original runs; it does not replace their outcomes.

## What was verified

Four sizes:1440×960,390×844,390×480,320×780, at normal and actual2× text. The root font size and page zoom remain unchanged; every measured non-root font and numeric line height doubles. Native appearance remains intact.

The complete native originals are imported through the visible interface. Viewing preserves every original value apart from export time. Whole browser processes close before offline first navigation; service-worker origin and full native export continuity are recorded. Stillwork retains full conversation/document relations, activity and unsaved drafts. The bookshop retains full reservation, cart, counter, contact and note values.

The canonical Stillwork integration checks the exact previous three source files before replacing them. demo.js remains identical to39. Bookshop3 includes a complete offline ZIP and original asset licenses.

## Replay and evidence

Run the provided replay.py with --product stillwork or --product bookshop against the existing preview on127.0.0.1:19544. --run-name selects a separate result folder. The Python environment requires Playwright and the installed Chromium path recorded in the script.

[Complete evidence](https://github.com/susuky/productive-ui/tree/main/evidence/v08/ordinary-layout-75) · [Exact source changes](implementation.patch) · [Bookshop offline package](../../../studies/plain-brief-bookshop/refinement-3/bookshop-refinement-3-offline.zip) · [Stillwork40](../../../studies/stillwork/refinement-40/README.md)

Independent71's96/99 scores remain bound to Stillwork38/bookshop2. New implementation results receive no substituted score.
