# Source attribution after the first verdict freeze

The first verdict was frozen at **2026-12-05T09:57:06.568720+00:00**. Atlas 83/100 and Kanso 98/100 remain unchanged. The source inspection below began after that freeze.

## Atlas

The real repository is `/home/nvidia/ping/training-atlas`; the tested original UI was `/tmp/atlas-v08/dist-iteration19-final`.

`apps/web/src/components/SetLogger.tsx` at the original source-before state:

- `pendingEntries` near line 498 excludes existing `planned` rows whenever `preservePlanned` is true, including edited planned inputs. New drafts still enter the staged writes.
- `setData` near line 364 uses `values.status || 'completed'`. New drafts start with a completed result selection, so whole-workout Save submits a new row as completed without an explicit Record action.
- `prepare` near line 506 stages that result; the fallback `save` uses the same conversion through `complete`.
- The visible inline result selector near line 757 offers completed, failed, and partial. The separate modal SetForm has a planned option, but the tested inline editing and recovery path does not expose it.
- `Training.saveSession` near line 871 counts only persisted planned rows when deciding the remaining count and whether to close the workout. New unrecorded drafts were absent from this count.

The actual first-review sequence remains: original 5 recorded / 7 planned; explicit offline Record of rowing set 2 made 6 recorded; Record of set 3 made 7; Delete → Add → fill → move → Save returned 7, so recovery failed. The independent no-reorder probe added 2.5 kg × 3 / RPE 5 without pressing Record; Save changed 7/13 to 8/13 and removed its Record action. See the frozen verdict and raw event log for the exact failed operations and corrected selectors.

Iteration-20 implementation and validation live separately in `docs/cases/products/atlas/v08/iteration-20` and `evidence/v08/atlas-iteration-20`. The implementation was authorized by root after the first freeze. No revised score is issued here.

## Kanso

The actual repository is `/home/nvidia/ping/kanso`. `src/components/NoteTabs.tsx` near line 83 adds the current mobile title only when `currentTab.kind === 'canvas'`. Ordinary notes in a multi-tab state therefore show the tab count without their current title, matching the observed 2-point context deduction. Kanso source and deployment were not changed by this reviewer.
