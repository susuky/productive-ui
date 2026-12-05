# Frozen handoff — Atlas 24 / Kanso 23

**Two narrow patches are ready.** Atlas changes 6 files; Kanso changes 7. Both passed read-only `git apply --check` against the actual repositories at freeze, and all changed files still matched the preserved current-source baselines. Existing Kanso expense, backup and workspace work is included in those baselines.

[Full report](index.html) · [Integration details](integration.md) · [Exact public manifest](public-manifest.json) · [Freeze metadata](files/freeze.json)

## Matched results

| Measurement | Before | After | Evidence |
|---|---:|---:|---|
| Atlas, original 109-character title, desktop card | 611px | 406px | [before](before-atlas-long-home-1440x900.png) / [matched candidate](after-atlas-long-home-1440x900.png) |
| Atlas, same desktop title block | 299px | 94px | [matched measurements](files/matched-after.json) |
| Atlas, short empty-draft desktop card, final refinement | approximately 361px | 287px | [before](after-atlas-ordinary-title-1440x900.png) / [final](final-atlas-home-short-1440x900.png) |
| Kanso, original 110-character title at 320×568 | 350px | 59px | [before](before-kanso-title-320x568.png) / [after](after-kanso-title-320x568.png) |
| Kanso, same title at true individual 2× text | 1,400px | 119px | [before](before-kanso-title-320x568-font2.png) / [after](after-kanso-title-320x568-font2.png) |
| Kanso, actual desktop tree toggle | 18px wide | 24×32px | [focused audit](files/focused-navigation-before-final.json) / [final navigation](files/final-kanso-navigation-validation.json) |

The first two rows are the controlled long-title comparison before the final dated-recovery refinement. All captures and their intermediate build states remain available.

## What changed

Atlas keeps Add set in the existing collapsed row, gates first-use UI on initial record readiness, uses an actionable offline review message, shortens the visible sync badge, and applies the same exercise naming as the entry page. The full long title stays in the existing native edit field. Its previous recovery value is shown with the actual date and “上次” while today is pending; current and no-reading states passed separate UI checks. Short empty-preview desktop cards use a smaller existing grid span.

Kanso keeps the complete title in a bounded native textarea with internal scrolling. The title remains visible while the body is focused. One Ctrl/Meta+A selects the current document. “繼續 →” sits beside the existing featured title. Excerpts, navigation labels, Organize contrast and actual tree-control hit areas are improved within existing rows.

## Validation and retained evidence

Original native CSV / Kanso JSON / .excalidraw roundtrips, fresh contexts, offline return, actual object selection/move/Undo/edit/pan, five viewports, individual HTMLElement 2× font and numeric line-height, and three mobile two-contact gestures passed. There are **20 complete native full-title reading traces**, including visible intermediate and final text. [Reading sequence](title-reading.html)

After the final small changes, 20 Atlas short/long home states, 8 fixed-date current/absent recovery states, 10 Kanso navigation states and 2 focused editor states passed. The navigation data records the exact checked build. Original failures and correction reasons remain in [actions.jsonl](files/actions.jsonl).

Atlas final build and `npm run typecheck` exit 0. Typecheck expands to `tsc --noEmit` using the candidate root `tsconfig.json`. Kanso final build, including TypeScript, exits 0.

## Frozen paths

| Product | Source | Static output | Patch |
|---|---|---|---|
| Atlas | /tmp/atlas-v08/daily-cold-23-followup-source | /tmp/atlas-v08/dist-iteration24-candidate-final | [atlas.patch](files/patches/atlas.patch) |
| Kanso | /tmp/kanso-v08/daily-cold-23-followup-source | /tmp/kanso-v08/dist-iteration23-candidate-frozen | [kanso.patch](files/patches/kanso.patch) |

The original independent scores remain **92 / 91**, daily adoption **Yes / Yes**, world-class **No / No**. This builder follow-up assigns no new score. [Original phase-one seal](../daily-cold-23/phase1-seal.md)

Root owns actual-source application and deployment. [Cleanup record](files/cleanup.json) covers this worker’s fixtures; private profiles, databases and credentials are excluded from the public manifest.
