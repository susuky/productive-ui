# Integration 181 failure ledger

1. Two initial read-only execution requests were rejected with `INVALID_ARGUMENT` because the reused 179 task was still completed. The existing unarchived task was reopened as active before any source action. Neither rejected request changed files.
2. A combined image-return call exceeded the conversation output budget. Those images were not counted as visually inspected. They were reopened individually; the screen ledger records the completed views.
3. One documentation-write orchestration call failed JavaScript parsing because Markdown backticks appeared inside a template literal. It never reached the remote executor; the exact intended write was then issued with safe placeholder substitution.
4. No product/native-data failure occurred in the Book 14 portable or canonical fixture replay. Raw evidence, all source preimages, and process outputs are retained.
5. The independently reported MANRI 17 free-text truncation is retained in cold 180. This integration's read-only audit identifies three HTML limits; the owner assigned their correction to new version 18.

6. The first asset-check parser accepted only an ASSETS declaration and stopped on MANRI’s valid FILES declaration. The failed check source/output is retained; the corrected parser accepts both existing names.

7. The repository link check correctly found the two final freeze/cleanup report links before those reports had been written. The failed checks JSON is retained. The two reports were created, then the same check was rerun.

8. The first freeze comparison used the wrong snapshot directory layout and stopped before any freeze write. The corrected comparison uses the already recorded 179 product/file manifest; all 21 source files match. Original error output is retained.
