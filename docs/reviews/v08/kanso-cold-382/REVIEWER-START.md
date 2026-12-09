# Review replay entry — complete Kanso candidate

This entry identifies the complete candidate, original native input, runtime, and retained final workspace. It contains no score or author interpretation.

## Candidate and materials

- Frozen source: /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-379/frozen/candidate/source
- Frozen built application: /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-379/frozen/candidate/dist
- Runtime/tools: /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-379/frozen/tools
- Complete starting native input: /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-379/frozen/inputs/final-native-output.zip
- Earlier original archive retained by the supplied candidate: /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-379/frozen/inputs/original-complete.zip
- Complete workspace produced by this review: /home/nvidia/ping/productive-ui/.artifacts/kanso-cold-382/final-native-output.zip
- Original new attachment: /home/nvidia/ping/productive-ui/.artifacts/kanso-cold-382/waiting-area-brief-382.txt

Use the starting native input to reproduce the review's initial state. Use this review's final native output to continue the entire completed workspace. Neither requires a repository clone or duplicate source/media archive.

## Runtime

Read the supplied frozen runtime's own usage before launching. The invocation used here was:

```text
KANSO_REVIEW_ROOT=/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-379
DATA_DIR=<new owned data directory>
node /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-379/frozen/tools/review-runtime.mjs frozen <assigned port>
```

Keep the frozen candidate read-only. A fresh DATA_DIR and a fresh full browser profile create an empty recipient. The runtime uses the adjacent port for its preview service. This review used 27320/27321, 27322/27323, and 27324/27325, all closed at completion.

Explicit browser executable used for the complete handovers:

```text
/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome
```

Record the actual browser.version() for the environment you launch. This review observed 159.0.8154.6 there. Original attempts using /usr/bin/google-chrome (152.0.7977.82) are retained separately in the attempt record.

## Reproduce operations

1. Seal independent criteria before opening screenshots/application source/other reviews.
2. Open the empty application and export its workspace through Settings → 匯出工作空間. Inspect workspace.json: all user-record arrays must be empty; the built-in personal workspace/inbox are defaults.
3. Reopen Settings → 匯入檔案 and choose the complete starting native ZIP. Inspect empty and full real workspaces at 1440, 390 and 320; seal first impressions.
4. Locate long notes through search, continue useful writing, attach an original file, exercise real undo/redo, inspect older versions, and restore a version on a new note. Preserve the pending capture draft and original materials.
5. Settings → 離線下載 → 完整工作區 → 下載. Wait for the completed downloaded state. Export a checkpoint.
6. Close the full browser and server. Reuse the whole profile, keep the server off, set offline before the first app navigation, and continue meaningful work. Export from the application while still offline.
7. Use two separate fresh server data directories and browser profiles. Each must export its zero-user-record native workspace before import. Add meaningful work after the first import, then carry that full output to the second recipient.
8. Export and inspect full native values and direct bytes, including original media, versions, relationships, aliases, settings and pending draft attachments. Retain raw differences and explicit intended changes separately.
9. Close and drain all owned processes; delete regenerable profiles/runtime data after the final native export is retained.

The two 200% text probes used here were (a) doubling root font-size only, and (b) doubling every existing text element's computed font-size and line-height. All temporary presentation styles were restored. Actual browser zoom was separately invoked through native Ctrl+Plus keys and measured at innerWidth 720 / DPR 2 for a 1440-wide browser.

## Retained replay evidence

- criteria-sealed.md and first-impressions-empty-sealed.md / first-impressions-full-sealed.md contain the pre-evidence seals.
- evidence/v08/kanso-cold-382/original-controller-attempts.jsonl contains the original controller requests/results.
- evidence/v08/kanso-cold-382/original-process-output.txt contains the complete original managed-process stdout, including failed input parsing and final exit.
- evidence/v08/kanso-cold-382/controller-failure-index.json and original-tool-failures.json index failed attempts.
- evidence/v08/kanso-cold-382/final-fidelity-ledger.json records all original values/bytes and explicit changes.
- Native empty/import/offline/final ZIP stages are retained in .artifacts/kanso-cold-382.
- evidence/v08/kanso-cold-382/closed-processes-and-disk.json and controller-exit.json record cleanup and exit.

Review findings are in score-sealed.md and REPORT.md. Read them after independent impressions if preserving a cold review.
