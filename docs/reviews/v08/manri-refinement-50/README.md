# MANRI refinement 50: reopen a saved inquiry offline

The new [refinement 3](../../../studies/plain-brief-photography/refinement-3/index.html) completes the previously failing offline reopening journey. The first implementation replay passed: offline save, offline reload, complete browser close and offline reopen, return online, native download, import into an empty persistent browser profile, reload and native re-export.

The frozen MANRI refinement 2 judgment remains **91/100, daily adoption Conditional, world-class Conditional**. This is a separately operated implementation follow-up. The original review and refinement 2 files remain unchanged.

## Observed problem and implementation

At 07:22:27 UTC on 6 December 2026, the replay again saved the full inquiry while offline in refinement 2 and then received Page.reload: net::ERR_INTERNET_DISCONNECTED. Going online recovered the exact stored record. The missing capability was fetching the page and its assets after leaving the loaded document.

Refinement 3 adds a service worker with scope /studies/plain-brief-photography/refinement-3/. Installation stores 19 existing local resources: both entry URLs, the credits page, JavaScript, CSS, six photographs, three fonts, favicon and linked attribution/license files. After installation, requests in that directory use the cached response when present. The same worker serves the directory URL and index.html, including the inquiry hash route. The worker does not store the inquiry record.

| File | Change |
|---|---|
| index.html | Load offline.js after the existing deferred app script |
| credits.html | Load offline.js |
| offline.js | Register this directory's worker |
| sw.js | Install the local resource list, claim clients and serve scoped cached GET requests |
| app.js, style.css, existing assets | Copied unchanged |

The complete source difference is [implementation.diff](../../../../evidence/v08/manri-refinement-50/implementation.diff). The retained [source report](../../../../evidence/v08/manri-refinement-50/source-change-report.json) records the unchanged app and CSS and the copied asset names. The native key remains manri.inquiry.v1; schema and field-handling code are unchanged.

## Exact input and comparison

The full original multilingual input was saved outside the product before the original independent review. This replay copies that [authored input](../../../../evidence/v08/manri-refinement-50/original-authored.json), the [original native export](../../../../evidence/v08/manri-refinement-50/original-native-export.json), and the [authored middle edit](../../../../evidence/v08/manri-refinement-50/original-middle-edit.json). It enters the original text through the visible form, goes offline, selects the original marker in the middle of the long textarea, inserts the authored replacement through the keyboard and presses the existing save button.

The original native record has **14 top-level keys**. All 14 are compared; the complete native files preserve the values rather than reducing them to lengths or excerpts.

| Key | Expected content |
|---|---|
| schema | manri-inquiry/v1 |
| service | family |
| people | 4 |
| month | 2027-02, retained after switching to fixed-date mode |
| date | 2027-02-14 |
| timing | fixed |
| location | home |
| purpose | Complete original Chinese purpose |
| notes | Complete 1,020-character multilingual text, including the authored middle replacement |
| name | 吳雨澄 / Gabrielle Moreau |
| contact | yucheng.review46@example.com |
| references | Ordered array containing family-breakfast |
| updatedAt | Existing save/import/download timestamp |
| savedAt | Existing manual save/import/download timestamp |

The retained UI-to-native mappings are 家庭日常 → family, 指定日期 → fixed, 自己的家 → home, and 一起吃早餐 → family-breakfast. No string trimming, truncation, character normalization or reference-ID substitution was observed.

Every comparison stores its complete expected object, complete actual object and all differences in [replay-report.json](../../../../evidence/v08/manri-refinement-50/attempt1/replay-report.json). The **25 comparison groups have zero unexpected differences**. Reloading, visiting credits and fully reopening the browser preserved all 14 keys exactly, including timestamps. The existing manual-save, export and import behavior renewed updatedAt and savedAt; these differences retain their full before/after values in a separate metadata list.

The actual browser-produced files are [before-native-export.json](../../../../evidence/v08/manri-refinement-50/attempt1/before-native-export.json), [after-native-export.json](../../../../evidence/v08/manri-refinement-50/attempt1/after-native-export.json) and [after-native-reexport.json](../../../../evidence/v08/manri-refinement-50/attempt1/after-native-reexport.json).

## Operated result

| Journey | Refinement 2 | Refinement 3 |
|---|---|---|
| Fresh-profile entry and complete authored form | Passed | Passed |
| Offline middle edit and manual save | Passed | Passed |
| Offline reload | ERR_INTERNET_DISCONNECTED | HTTP 200 response from service worker; full record exact |
| Full browser close, then offline first navigation | Not run after the failed reload | Passed; offline configured before navigation, full record exact |
| Offline gallery | — | All six photographs decoded |
| Offline credits and return to inquiry | — | Passed; full record exact |
| Return online | Stored content recovered | Full record exact |
| Native download | Passed | Passed |
| Filechooser import into a new empty profile, reload, re-export | Original independent review preserved | Passed; exact authored data and IDs, timestamp mapping recorded |

The outside-scope fetch probe failed while offline, while the candidate's navigation returned fromServiceWorker: true. The recorded service worker scope, controller URL and all 19 cache URLs are in the report.

The replay started at 07:22:24 and completed at 07:22:34 UTC. All four browser instances were closed, with browserConnectedAfterClose: false: baseline, candidate before offline reopen, reopened candidate, and the empty import profile. The single run is retained as attempt1; no implementation retry was needed.

## Appearance and narrow screens

I inspected the paired first-frame screenshots at 1440 × 1000 and the inquiry screenshots at 320 × 800 and 390 × 480. They preserve the same layout, typography, controls and copy. Root scroll width was 320 and 390 respectively, with no horizontal page overflow.

- [Before desktop](../../../../evidence/v08/manri-refinement-50/attempt1/before-home-desktop.jpg) · [After desktop](../../../../evidence/v08/manri-refinement-50/attempt1/after-home-desktop.jpg)
- [Original offline failure](../../../../evidence/v08/manri-refinement-50/attempt1/before-offline-reload.jpg) · [Working offline reload](../../../../evidence/v08/manri-refinement-50/attempt1/after-offline-reload-desktop.jpg)
- [Before 320 px](../../../../evidence/v08/manri-refinement-50/attempt1/before-online-inquiry-320x800.jpg) · [After offline 320 px](../../../../evidence/v08/manri-refinement-50/attempt1/after-offline-inquiry-320x800.jpg)
- [Before 390 × 480](../../../../evidence/v08/manri-refinement-50/attempt1/before-online-inquiry-390x480.jpg) · [After offline 390 × 480](../../../../evidence/v08/manri-refinement-50/attempt1/after-offline-inquiry-390x480.jpg)
- [First offline navigation after complete browser reopen](../../../../evidence/v08/manri-refinement-50/attempt1/after-offline-full-browser-reopen.jpg)

The original independent-review failure is also retained as [original-offline-observations.json](../../../../evidence/v08/manri-refinement-50/original-offline-observations.json) and [original-offline-reload.jpg](../../../../evidence/v08/manri-refinement-50/original-offline-reload.jpg).

## Reproduction

Serve the repository's docs/ directory at http://127.0.0.1:19544/. Use the bundled Chromium and the existing Playwright Python environment. The replay performs actual browser actions and actual download/filechooser import.

Command: /home/nvidia/ping/markword/.venv/bin/python -u .artifacts/manri-refinement-50/replay.py --run-label replay2

Choose a new run label to retain the completed evidence and begin with empty profiles. The script prepares owned assets and fixture copies, syntax-checks app.js, offline.js and sw.js, then runs the before/after journey. Run labels create subdirectories only beneath this follow-up's owned artifact and evidence paths.

Runtime output is retained in [worker.log](../../../../evidence/v08/manri-refinement-50/worker.log), with step records in [events.jsonl](../../../../evidence/v08/manri-refinement-50/attempt1/events.jsonl). The repository check result is retained in [repository-check.json](../../../../evidence/v08/manri-refinement-50/repository-check.json). The documentation-write syntax error and the first worker shutdown error are retained in [harness-events.jsonl](../../../../evidence/v08/manri-refinement-50/harness-events.jsonl).

## Highest-value skill follow-ups from the sealed comparison

1. **Finish the already specified data/recovery journey before handoff.** The shipping skill already asks for full authored/native comparison and recovery work. Coffee19's character loss and MANRI2's offline navigation failure were execution gaps. The smallest useful acceptance is original multilingual content, every native field/ID, actual export/import and the first offline navigation after complete browser closure.
2. **Use the cold first frame to choose between real compositions.** The shipping skill already asks for materially different rendered routes. Stillwork35's ordinary centered first form and weak empty-canvas identity survived that workflow. Preserve a new ordinary brief's first handoff and ask a fresh reviewer to inspect the actual two directions and complete the main task before picking one.
3. **Operate the claimed hook and source-accept path in the actual harness.** Productive has edit-hook.py, watch-interface.mjs, audit-interface.mjs and the literal source bridge in live-source.mjs. The inspected hook installs Claude PostToolUse Edit|Write. The next concrete comparison is a real Codex edit/completion event and a repeated-component structural edit with a dirty form: accept it, preserve unrelated edits, reload and compare the full draft. This gives a specific runtime result for the gap against the inspected Impeccable multi-harness/Stop and structural-live source.

The full nine-repository matrix, official source paths, evidence distinctions and original verdicts remain in [the sealed independent report](../ordinary-cold-46/REVIEW.md).

The first worker exited 120 during interpreter log flushing after the four browsers had already closed. Its complete output is retained in [process-log-first-worker.txt](../../../../evidence/v08/manri-refinement-50/process-log-first-worker.txt) and [first-worker-closure.json](../../../../evidence/v08/manri-refinement-50/first-worker-closure.json). The helper now restores stdout/stderr before closing its log; a separate shutdown check verifies the corrected helper. The successful product replay remains attempt1.
