# Owned cleanup — actual refinement 294

The final owned Chrome process closed through Browser.close and exited 0. Both final server launchers exited 0 after SIGTERM. All 20 owned ports from 25940 through 25959 refused connections after shutdown.

Across the complete run, all eight spawned Chrome processes and all fourteen server processes have matching normal exit receipts. The durable browser controller `186a758ce9d343109dd817649ca9686c` received EOF after owned children were closed; its final process result is completed, exit 0, with all output consumed.

- `evidence/v08/actual-refinement-294/owned-cleanup.json`
- `evidence/v08/actual-refinement-294/chrome-lifecycle.json`
- `evidence/v08/actual-refinement-294/controller-exit.json`
- `evidence/v08/actual-refinement-294/final-disk-usage.json`

The final disk reading is 68.74% used, below the 80% boundary. Private profiles, runtime data, logs, native archives and screenshots remain in the owned evidence scope for reproduction. Candidate source/dist archives and the four completed native archive copies have read-only permissions.

All implementation, build/cache/output, runtime and cleanup actions target the three owned 294 scopes. Formal Training Atlas and Kanso runtimes were not restarted or deployed. Frozen 278 and reviewer 287 materials remain untouched.
