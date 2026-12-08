# Retained failures and corrections

The raw event stream and original failed outputs are retained. Corrected outputs use separate files.

## Material findings

- Original Stillwork native paste expanded line breaks; fixed serializer/paste behavior and exact native paste/Undo/Redo were rerun.
- First MANRI narrow transfer layout failed; the final layout uses bounded transfer controls and readable single-pane flow.
- Initial text-spacing instrumentation converted auto margins to fixed pixel offsets; the corrected method uses CSS Typed OM and preserves auto/percentage units. The initial complete matrix remains under failures/002-first-manri-matrix.
- Morrow Undo first remained hidden, then lacked its event handler. Both failed states remain. The final run restores the complete workspace exactly.
- Frame and Bookshop early background-tab observations ran before asynchronous UI updates. Separate visible-state observations record the restored values.
- The first new-work audit expected numeric Frame dimensions even though the application preserves input strings, and expected no new Borrowed correction draft after Undo. The original audit remains. Dimension types now match the actual format; the new Borrowed correction draft was explicitly abandoned through the existing UI before final return, then all six final files were restored in another empty profile.

## Controller error events

1. 2026-12-08T17:10:18.365Z · morrow-one-save-and-undo — locator.click: Timeout 7000ms exceeded.
2. 2026-12-08T17:14:18.685Z · frame-visible-undo-and-stillwork-menu — locator.scrollIntoViewIfNeeded: Timeout 6949.526999999769ms exceeded.
3. 2026-12-08T17:16:31.085Z · stillwork-link-touch-undo — locator.scrollIntoViewIfNeeded: Timeout 7000ms exceeded.
4. 2026-12-08T17:39:39.392Z · final-values-and-original-dialogs — locator.scrollIntoViewIfNeeded: Timeout 7000ms exceeded.

## Durable tool failures

- exec_command · 11966310b1a4481cba504f4472e3f032: Read attempted morrow-press/style.css; actual file is styles.css. Read retried using the observed filename.
- exec_command · 2d8a149202654ec8af3e6191925d6d38: A read-only Python command contained a literal escaped newline and failed to parse. Corrected command used actual newlines.
- exec_command · a6bc63b533764d7a8bf4fdc520381383: Too many running processes; cancel or wait for one first. Existing owned controller was reused.
- functions.exec transport: h2 protocol / broken-pipe response while writing new-work-b.js; the orchestration runtime was replaced. Existing task/process and completed files were inspected; durable remote execution remained intact.
- read_process: An output request above the 131072-byte limit was rejected; the same process was drained with a bounded read.

## Files

See [machine-readable register](../../../../evidence/v08/ordinary-refinement-309/failure-register.json) and [complete raw events](../../../../evidence/v08/ordinary-refinement-309/events.jsonl). The gallery includes retained first screenshots.
