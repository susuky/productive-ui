# Release 184 CI follow-up — semantic date row

The original GitHub Check run completed 23 Stillwork journey checks and failed one analytics assertion. The interface now uses a native `th scope="row"` for each date; the old test collected only `td` values, so its six-column comparison omitted the date.

[Original failed CI output](../../../../../evidence/v08/release-checks/integration-184/ci-check-failure.log) · [Exact two-line test change](semantic-date-row-check.patch)

The corrected collector includes the semantic date header and the five numeric cells. All original expected dates, row counts, zero-day values, summaries, chart geometry and complete CSV comparisons remain unchanged. The test additionally asserts that accessible row headers equal the full date column.

`node --check scripts/verify-demo.mjs` exits 0. The same GitHub Check workflow runs against the follow-up commit, using its isolated checkout and the existing complete test suite. The original failed run remains available.

The shipping Skill input remains byte-identical to main revision b9cff3fdf2570ea313bdd221402d6031abb94dc9 and the verified install branch revision 8de932861f6e86d4253ed5b877c786a625103d7c. This follow-up changes the test's date-cell collection and retains its original acceptance values.

## Completed result

Commit `7ce00d82026fb25b0d0c7f90f6d12115aa6a9324` passed all three existing workflows: [Check](https://github.com/susuky/productive-ui/actions/runs/47809816441), [Publish site](https://github.com/susuky/productive-ui/actions/runs/47809816585), and [Publish install branch](https://github.com/susuky/productive-ui/actions/runs/47809816548). The complete workflow record is in `semantic-date-fix-ci.json`. The original failed run is retained.
