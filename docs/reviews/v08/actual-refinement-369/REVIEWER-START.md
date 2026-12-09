# Training Atlas 369 — reviewer entry

The candidate is the `after` directory. Start with a fresh local account and a fresh browser profile. Choose your own criteria and record your first impression from the actual interface before opening the author report, comparison screenshots or diagnostics.

## Open the product

Use Node 24.15.0 and Python 3. Install dependencies in your owned copy of `atlas-source` with `npm ci`, or use a compatible dependency directory through a read-only link. The prebuilt frontend is `atlas-dist`.

From the candidate directory, choose an unused port and a new runtime directory:

```sh
python3 review-tools/launch-atlas.py   --dist "$PWD/atlas-dist"   --state "$PWD/reviewer-runtime"   --backend-root "$PWD/atlas-source"   --port 27081
```

The launcher prints the local origin and the path of its newly generated private access file. Read `reviewer-runtime/access-private.json` locally; use its `accessCode` in the product's password field and choose a new account name. Visit the printed origin in your fresh profile. Use your assigned port if a different range has been reserved for your review.

The static exercise-media package and installation layout are described in `PORTABLE.md`.

## Bring the supplied workspace into the interface

Inspect the empty account first. Then open **Data and settings → Restore from complete backup**, select `inputs/final-workspace.atlas`, review the native import and confirm it. Use the actual restored interface for the populated review.

The complete unmodified baseline is the sibling `before` directory. Its original native input is `before/inputs/final-workspace.atlas`. Run it with its own port, runtime and browser profile.

After recording your direct observations, the author report, raw evidence and retained alternatives are available in the sibling `docs` and `evidence` directories. The complete frozen design Skill is `review-skill`.
