# Observing night

The static entry is `candidate/index.html`. Serve `candidate/` over HTTP. The app uses native HTML, CSS and JavaScript, the supplied `night.json`, an inline SVG symbol set and locally drawn canvas illustrations. Each illustration is decorative. No live sky information or remote resources are used.

## Interaction choices

The blue selection stays on the object being logged so the operator can finish notes or correct a result. The gold next control follows the first planned item across the full array, including when a search hides it. Choosing that control clears a filter that excludes the next item. Row arrows move one position in the full queue and the position selector jumps directly to a slot. The displayed order numbers are global. Changes save immediately in local storage for this origin and directory. Opening a night replaces that local working copy. Downloads contain the entire session.

## Verification

Run `node verify.cjs` in the candidate directory with the existing Playwright and Chrome installation. The helper `preview.cjs` serves the app on an ephemeral loopback port and closes the server and browser after testing. Running the helper by itself creates three local screenshots. I reviewed both initial and filtered result screenshots at all requested sizes and removed the temporary JPEGs.

| Source | Fresh receiving context | Result |
| --- | --- | --- |
| 1440 × 900, mouse and keyboard | 390 × 640 | Passed |
| 390 × 640, touch | 320 × 480 | Passed |
| 320 × 480, touch | 1440 × 900 | Passed |

The final run used Chrome 152.0.7977.82 and exited with code 0. Assertions covered fixture order, sample identification, both duplicate-name pairs, compact catalog IDs, multiline Unicode text, observed and skipped results in place, correction after reload, repeated keyboard and touch moves, position selection, global next across filters, empty search, completion and reopening the queue. The test compared parsed downloads with expected full session data, imported the actual download bytes through a file chooser, reloaded the receiving context and continued logging. It also checked horizontal overflow and control clipping. Each mobile viewport used Chrome touch emulation. Physical phones and other browser engines were outside this check.

An initial keyboard test used programmatic focus immediately after pointer input and failed its focus-visible assertion. The corrected test enters the move control using Tab and verifies visible focus through repeated Enter and Space moves. I also balanced the narrow header and made keyboard focus on the target panel visible. The final run added a downward move of a logged object and verified its position after reload.

## Run record

gpt-6.3-astra with max settings. UTC start 2026-12-12T09:06:42+00:00, freeze 2026-12-12T09:16:09+00:00. Elapsed 567 seconds including tests and waits. No interruptions. Token usage, inference-only duration and cost were not exposed. Verification process `3a2ea0d0e81846fe9f97d4db965dc02a` completed. The original task and fixture remain unchanged.
