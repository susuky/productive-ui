# Final driver exit observation

The managed driver process 74165812ce2541c4a6c1f61c253724b9 (OS PID 3231800) terminated after the explicit exit request. WebCodex reported **exit120** with the final output:

    Exception ignored in: Exception ignored in sys.unraisablehook

The complete observed process result is retained in evidence/v08/atlas-evolution-185/final-driver-exit.json. This is an additional harness shutdown failure retained alongside the earlier failure ledger.

Before the exit request, completion-state.json recorded no owned Chrome processes, all nine owned runtime children exited0, all owned ports24360–24363 closed, and Playwright transport stopped. The owned profiles and runtime DB/media/auth copies had been removed. Build, final typecheck and complete native comparison results remain as recorded in report.md; the source/dist freeze remains2026-12-07T11:53:00.913770+00:00. No operation was repeated after this exit observation.
