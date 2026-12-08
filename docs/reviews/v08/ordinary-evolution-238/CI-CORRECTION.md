# CI continuation for 238

The original Check run for `73b9d5f481b43ec60b011507f4760f4bc57b6584` passed 23 of the first 24 Stillwork journeys. The empty-first-launch journey waited for the previous exact accessible name `Save`; the refined form uses `Save conversation`.

The correction changes that one exact locator in `scripts/verify-demo.mjs`. The original inputs, leading and trailing whitespace, downloaded reply content, complete native backup and fresh-context restore assertions are unchanged.

The same original verification script was executed with its documented `VERIFY_OUTPUT_DIR` directed to `evidence/v08/ordinary-evolution-238/ci-correction/qualified-1`. It passed **24/24**, with zero application console errors. Outputs were written to that private evidence directory.

The original failed CI log, one-line source patch and complete rerun remain in `evidence/v08/ordinary-evolution-238/`. Direct public retrieval separately matched all **59** selected website files to the published 73b9d5f source and its original Pages transforms. The follow-up repository CI belongs to the correction commit recorded with publication evidence.

- [Original failed workflow](https://github.com/susuky/productive-ui/actions/runs/47972555905)
- [Original failed step log](../../../../evidence/v08/ordinary-evolution-238/original-check-failure.log)
- [Single locator change](../../../../evidence/v08/ordinary-evolution-238/ci-correction/source.patch)
- [Complete 24-case rerun](../../../../evidence/v08/ordinary-evolution-238/ci-correction/qualified-1.log)
- [Native measurements and checks](../../../../evidence/v08/ordinary-evolution-238/ci-correction/qualified-1/measurements.json)
- [Public retrieval](../../../../evidence/v08/ordinary-evolution-238/public-release/normal-1/verification.json)
