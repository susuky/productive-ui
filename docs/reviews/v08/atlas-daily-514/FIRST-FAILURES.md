# Atlas 514 — retained first failures

## Driver recoveries

1. **Hidden desktop select.** The first baseline journey completed both native Logs and Finish, returned to Today, and reloaded at 1440 px. The driver then waited for `.today-log-select` to be visible. The desktop uses the visible tab controls and the select was hidden. The same recipient and completed record were resumed by waiting for the visible timeline. No Log or Finish was repeated.
2. **Driver module edit.** The first resume module failed with `SyntaxError: Invalid or unexpected token`. A JavaScript replacement string expanded a literal replacement metacharacter in the regular-expression source. The module was rewritten, syntax-checked with exit 0, and the same baseline state resumed. Product source was unchanged.
3. **Chrome native Save path.** The first export click opened Chrome’s system Save dialog. The driver waited 30 seconds for a Playwright download event, which this file-picker path does not emit. The pending export remained active. The observed native dialog was continued with the private destination.
4. **Save requires the button.** Enter left the native dialog open with the correct path in its filename field, so waiting for the saved status timed out. The actual Save button was then clicked. The existing pending export completed and the candidate export followed the same native Save-button path.
5. **Early archive inspection.** The initial inspector ran before the files existed and assumed ZIP. Both calls exited 1 and changed no data. The final comparison used the product’s existing native container structure, complete record values and direct media bytes; it introduced no new digest mechanism.

Preparation also encountered an unavailable stored variable, an absent historical helper filename and no-match source searches. Actual project files were read before further work. These read/preparation issues produced no product change.

## Product result and retained material

The first candidate typecheck and Vite build both exited0. The candidate completed the matched native journey without a source revision after its first build. The full native export comparison and the complete 1,476-file source replay passed. The source remained frozen after 21:13:37.657 UTC.

Original baseline frames, candidate frames and bounded receipts are retained in the exact public manifest. Full failure logs, native archives, account state, OS save-dialog captures and DOM diagnostics remain private. Successful receipts do not overwrite those original observations.
