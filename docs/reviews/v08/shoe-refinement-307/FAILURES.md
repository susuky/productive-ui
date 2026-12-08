# Preserved first failures and collection incidents

The original screenshots, native files, action failures and process output remain retained. Later qualified results have distinct names and paths.

## 1. Inert-background measurement

Action `baseline-mobile-matrix` captured the before states, including the first text-200 editor screenshot. The read-only workspace meter rejected the background region while the modal made it inert:

`page.evaluate: Error: Workspace is not visible`

The failure is in `action-results.jsonl`. The collector was changed to record unavailable background measurements and continue measuring the actual active surface. Screenshot `008-before-editor-text200-fixedroot-320x568.png` remains.

The first runtime replacement of that helper lost its local module closure and returned:

`ReferenceError: path is not defined`

Action `baseline-editor-meter-qualified` preserves this error. The next action bound the existing path/root/filesystem variables correctly. The normal editor matrix was then recaptured at the correct normal text scale, followed by the matched enlarged states.

## 2. Initial patch assertion

Implementation process `7355d00874eb4a06a042483c956a0529`, request `307-apply-layout-refinement`, exited 1 because the exact source replacement expected two leading spaces where the source used one:

```text
File "/home/nvidia/ping/productive-ui/.artifacts/shoe-refinement-307/implement307.py", line 9
    assert old in s;s=s.replace(old,new)
AssertionError
```

The assertion occurred before writing the candidate file. The source match was corrected and the next command exited 0.

## 3. First enlarged-layout overflow

The first new editor screenshot and metadata are retained:

`027-after-first-editor-text200-fixedroot-320x568.png` and its JSON.

The document scroll width was 331 pixels in a 320-pixel viewport because the background ticket toolbar and money group had been forced into a single unwrapped line. The final CSS permits intrinsic wrapping while preserving 44-pixel navigation targets. The matched final text-200 screenshots `037` and `040` record scroll width 305 with inner width 320; the editor retains one content scroller. Both active enlarged audits and axe runs returned zero findings.

## 4. Rejected collector dispatch

The first combined new-intake command returned `{"error_code":"INVALID_ARGUMENT"}` before a durable execution job was created. No corresponding product action was logged. The command was split into observed draft and completion steps. `collection-incidents.jsonl` records the rejected dispatch; the following actions preserve the complete new ticket, actual draft export, immediate saved export, payment and pickup.

## 5. Offline Save interrupted before completion

Action `whole-cold-offline-continuation` first passed complete workspace equality after whole Chrome and server closure. It then clicked Save and immediately reloaded before observing editor closure. The assertion expecting the new time as the saved value failed.

The actual native download is retained:

`downloads/068-after-offline-correction-full-transfer/履修所-2026-12-08.json`

It contains saved pickup **12:20** and pending pickup **12:45**. The full pending notes, original photos, other records and history are present. This file is retained as the first interrupted result and excluded from the final transfer chain.

A new whole-browser offline launch reopened the original profile with the server closed. The pickup control contained the full pending **12:45** value. Save was clicked, the editor's close was observed, and the page was immediately reloaded. Native output:

`downloads/069-after-offline-correction-after-save-ack/履修所-2026-12-08.json`

contains the saved **12:45** value and the remaining full notes draft. Subsequent empty-profile transfers used this actual completed output. The runtime log retains the failed assertion and its later qualified passing checks.

## 6. Fresh-profile collection attached to the preceding Chrome

After the failed assertion above, a fresh-profile action was mistakenly queued while Chrome PID **2172834** still owned 127.0.0.1:26130. A second spawned Chrome, PID **2176475**, reported:

`bind() failed: Address already in use (98)`

Its stderr is `after-fresh-one-1796743408554-chrome-stderr.log`. That process also advertised an IPv6 DevTools listener. The collector connected to the existing IPv4 context. The observed initial URL was the populated application rather than `about:blank`; the empty-state assertion timed out **before import**.

The first action and stderr remain. Both Chrome processes were closed and both exited 0. This attempt is excluded from empty-profile evidence.

A distinct `fresh-one-qualified` profile then opened its own `about:blank` target and exported an empty 160-byte workspace. It was closed with the server, reopened offline before navigation, and restored native output 069. The restored export 074 equals it completely. Another distinct `fresh-two` profile repeated the empty/offline procedure using the frozen candidate and final output 077; export 083 and later 088 equal that final native file completely.

## Raw offline values

The raw browser value was false at the blank page before each accepted offline navigation and true after navigation. These exact values are retained. The same-page unique uncached requests failed with service-worker bypass and the actual server closed. No navigator override or post-navigation repetition was used.

## Evidence locations

All filenames above are relative to:

`/home/nvidia/ping/productive-ui/evidence/v08/shoe-refinement-307/`

The full index is `EVIDENCE-INDEX.json`. Raw actions and results are `actions.jsonl` and `action-results.jsonl`. Native events and real completed paths are `native-download-events.jsonl` and `native-download-results.jsonl`. Exact Chrome/server/controller exits and closed ports are in `cleanup.json`.

The retained failures consist of collection and timing boundaries plus the corrected first layout overflow. The final qualified native chain, frozen-source restoration, ordinary operations and cleanup are complete.
