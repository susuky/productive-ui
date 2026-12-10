# Training Atlas 428 — rebuild the complete application

The public reconstruction starts with the existing complete source and original exercise catalogue, applies the preserved source layers, then applies the four complete 428 files in [candidate/](candidate/).

## Download and build

- [Complete baseline source](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-refinement-369-full.tar.gz)
- [Original exercise catalogue](https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/atlas-exercise-catalog.tar.gz)

Place the downloads beside a checkout of productive-ui:

~~~sh
tar -xzf atlas-refinement-369-full.tar.gz
tar -xzf atlas-exercise-catalog.tar.gz -C atlas-refinement-369
node productive-ui/docs/reviews/v08/actual-refinement-428/prepare-portable.mjs atlas-refinement-369/after
cd atlas-refinement-369/after/atlas-source
npm ci
cd ..
node build.mjs
node atlas-source/node_modules/typescript/bin/tsc --noEmit --project atlas-source/tsconfig.json
~~~

Use Node 24 and Python 3. The supplied lockfile retains the application dependencies. The preparation calls the existing complete 414 reconstruction, which applies the earlier 384, 396, 404 and 408 source layers and the 414 source and asset layers. It then copies the four complete 428 files.

## Run and continue complete work

From atlas-refinement-369/after:

~~~sh
NODE_BINARY=node python3 review-tools/launch-atlas.py \
  --dist atlas-dist \
  --state ../../atlas-runtime-428 \
  --backend-root atlas-source \
  --port 29620
~~~

Choose an available port and your own state directory. The launcher writes its local access details in that state directory. Use them privately in the application's entry form.

Open Data and settings → Restore from complete backup, select a complete native file and confirm the restore. The full inputs and continuations are:

- [Original complete input](../../../../evidence/v08/actual-refinement-428/natives/00-complete-input.atlas): 383 records, seven media entries and twelve unfinished drafts.
- [Author's complete continuation](../../../../evidence/v08/actual-refinement-428/natives/50-complete-receiver.atlas): complete native work, including the continued note and retained drafts.
- [Independent reviewer's complete continuation](../../../../evidence/v08/atlas-cold-430/natives/50-receiver-complete.atlas): 392 records after a new session is completed in an empty receiving workspace, retaining every original record, draft and media file.

Keep the two continuations as their named workspaces. Their complete original values and actual changes are recorded in their corresponding author and reviewer evidence.

## Executed reconstruction

Publication 434 reconstructed an independent owned copy from the previously extracted complete 414 source, reapplied every published layer and added 428. All four resulting changed files equal the source used by the independent product reviewer in their complete values.

Node 24.15.0 completed preparation, production build and full TypeScript check with exit 0. The build took 10,881 ms and the typecheck 23,069 ms. Existing build warnings remain in the logs.

- [Preparation and four full-file comparisons](../../../../evidence/v08/release-checks/completed-reviews-434/06-portable-source.json)
- [Build and typecheck results](../../../../evidence/v08/release-checks/completed-reviews-434/08-portable428-result.json)
- [Build output](../../../../evidence/v08/release-checks/completed-reviews-434/07-build-portable428.log)
- [Original implementation and matched frames](REPORT.md)
- [Independent product review 430](../atlas-cold-430/PRODUCT.md): 8.87/10, daily use Yes, first-sight exceptional No, world-class No.
