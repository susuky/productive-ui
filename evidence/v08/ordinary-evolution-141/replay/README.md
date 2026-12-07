# Replay notes — builder 141

## Preserved execution

- driver-as-used.py is the exact final JSONL driver used for the warm and cold runs.
- verify_helpers.py contains native export controls, full raw comparisons, actual EML decoding, native keyboard positioning and the four-viewport matrix helper.
- ../operations.jsonl preserves every executed packet, including unsuccessful and superseded attempts, with its run label, timestamp and packet byte count.
- ../failures.jsonl and ../failure-classification.jsonl preserve the failures and their classifications.
- ../design-results.log, ../candidate-results.log, ../final-results.log and ../final-cold-results.log retain the execution output.
- ../manifest.json, ../source-16.patch and ../preimages / ../postimages preserve the exact 16-file implementation.

The shared server was already running at http://127.0.0.1:19544 with the repository docs directory as its root. The driver did not start, stop or replace that server.

The as-used driver commands were executed from the repository root with timeout_seconds=7200:

```text
/home/nvidia/ping/markword/.venv/bin/python -u .artifacts/ordinary-evolution-141/driver.py final
/home/nvidia/ping/markword/.venv/bin/python -u .artifacts/ordinary-evolution-141/driver.py final --offline
```

Warm and cold were distinct browser processes. The warm process received its EXIT packet, closed its entire owned Chromium tree, completed with exit 0 and was drained before the cold command started. The cold constructor sets offline=true before its initial about:blank page and first navigation.

## Isolated replay

driver.py is a parameterized copy that writes to separate replay evidence and runtime directories. Its defaults are:

- Evidence: evidence/v08/ordinary-evolution-141/replay-output
- Runtime: .artifacts/ordinary-evolution-141-replay

EV141_REPO_DIR, EV141_EVIDENCE_DIR and EV141_RUNTIME_DIR can override those locations. Use a fresh runtime directory and keep the same directory for the two stages.

The generated warm-packets.jsonl imports the complete archived warm Stillwork and Bookshop fixtures and the actual decoded Photography EML attachment using visible native import controls. It exports warm snapshots and both receipts, visits the actual credits page, records the installed cache URLs, and closes the browser.

The generated cold-packets.jsonl replays the successful native cold edit operations, exports and actual image/credits inspection. It starts with the original about:blank/offline/process-exit checks. It preserves every complete comparison. It uses the corrected seven-gallery-plus-homepage inventory and the corrected last-credits-entry framing. The historical failed attempts remain in the original operation trace.

From the repository root:

```bash
/home/nvidia/ping/markword/.venv/bin/python evidence/v08/ordinary-evolution-141/replay/build_packets.py
/home/nvidia/ping/markword/.venv/bin/python -u evidence/v08/ordinary-evolution-141/replay/driver.py final < evidence/v08/ordinary-evolution-141/replay/warm-packets.jsonl
/home/nvidia/ping/markword/.venv/bin/python -u evidence/v08/ordinary-evolution-141/replay/driver.py final --offline < evidence/v08/ordinary-evolution-141/replay/cold-packets.jsonl
```

Run the cold command only after the warm command has exited and its browser-after-close file records all processes gone. When using WebCodex, keep each JSONL stdin packet below 3,950 bytes, send one packet at a time, and observe the same job/process to completion before following dependent steps. The durable command output is authoritative for exit state.

The generated replay packets and helpers were prepared and compiled as deliverables. They were not run as another product test after the final cold validation.

## Original matrix and middle edits

The original candidate operations contain the baseline and successor matrices, complete inputs and native actions. The relevant IDs are:

1. still-native-baseline-candidate-matrix; still-middle-edit; still-export-recovery-book-matrix.
2. book-long-matrix; book-manager-matrix; book-native-add-open; book-native-add-save; book-reload-accessible-detail; book-reserve-native-recovery; book-cart-recovery-receipts-open; book-receipts-photo-native-import.
3. photo-footer-matrix; photo-footer-keyboard-settings; photo-native-exports-and-footer-source; photo-native-middle-edit-save.
4. fresh-native-all-three-final-footer-matrix; fresh-photo-native-outputs-and-resources.
5. cold-still-native-complete; cold-book-native-complete; cold-receipts-photo-native-complete; cold-actual-images-and-credits; cold-homepage-image-and-credits-completion.

Use the exact complete code from operations.jsonl when examining how a result was obtained. Design-stage operations also contain source edits and prototype injections, so they are retained for provenance rather than included in the isolated replay.

The text enlargement helper restores its own previous inline changes before reading native computed styles, then applies the requested factor to each visible mounted element. Root font remains 16 px and zoom remains 1. Run the helper again after opening a menu, mounting a form, saving or reloading. Unknown/normal line heights stay unchanged; finite computed pixel line heights scale with the fonts.
