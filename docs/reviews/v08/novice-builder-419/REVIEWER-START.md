# Reviewer start

## Brief

“I use Kanso every day for work notes. Make it more beautiful and more useful. The designer chooses the design. Preserve all notes, attachments, history, and drafts. Deliver a working version I can keep using daily.”

Record your first impressions and chosen criteria before source inspection or reading the author's decision and result files. Use the complete native workspace and product.

## Inputs and working state

All paths below are relative to `/home/nvidia/ping/productive-ui`.

| Item | Path |
|---|---|
| Neutral baseline entry | `docs/reviews/v08/skill-cold-400/REVIEWER-START.md` |
| Baseline source | `.artifacts/skill-cold-400/candidate/source` |
| Baseline build | `.artifacts/skill-cold-400/candidate/dist` |
| Complete continuation input used for this build | `evidence/v08/novice-builder-419/natives/input-complete-workspace.zip` |
| Additional original reference | `evidence/v08/novice-builder-419/natives/original-reference-395.zip` |
| Candidate source available in this workspace | `.artifacts/novice-builder-419/candidate/source` |
| Complete source archive, with dependency declarations | `evidence/v08/novice-builder-419/kanso-source.tar.gz` |
| Candidate build available in this workspace | `.artifacts/novice-builder-419/candidate/dist` |
| Complete build archive | `evidence/v08/novice-builder-419/kanso-build.tar.gz` |
| Working native output | `evidence/v08/novice-builder-419/natives/final-working-workspace.zip` |
| Runtime entry | `docs/reviews/v08/novice-builder-419/run.mjs` |

The working output contains the ordinary work performed during the build. Keep its entire state when continuing. The input archives remain unchanged.

## Run in an isolated workspace

Use the assigned reviewer port and an owned empty data directory. The runtime also uses the following port for previews.

```sh
DATA_DIR=/absolute/path/to/your/owned/data node docs/reviews/v08/novice-builder-419/run.mjs 28310
```

Open the printed local address in a fresh browser profile. In Settings, import the complete working native ZIP. For a comparison starting from the input state, import the continuation input into a separate empty instance.

The source overlay uses read-only baseline entries for unchanged files. The source archive contains regular source files, without those source symlinks. Installed dependencies are declared in `package.json` and `package-lock.json`; the current environment has the project's installed dependencies at `/home/nvidia/ping/kanso/node_modules`.

To run extracted archives, set `KANSO_SOURCE_DIR` to the extracted `source` directory and `KANSO_DIST_DIR` to the extracted `dist` directory. Keep `DATA_DIR` owned by the reviewer.

The baseline, `/home/nvidia/ping/kanso`, and training-atlas are read-only. Do not reuse a live author's browser profile or data directory. The author's managed processes are closed at handoff.

## Material for later inspection

After preserving independent observations, the build's first impressions, decisions, actions, failures, native comparisons and runtime records are under:

- `docs/reviews/v08/novice-builder-419/`
- `evidence/v08/novice-builder-419/`

The supplied design skill for this execution is the complete frozen package `docs/reviews/v08/skill-refinement-416/candidate`.
