# Narrow integration handoff

Both patches passed read-only git apply --check against the actual repositories at freeze. Root owns application to actual source and deployment. Preserve all existing application additions and apply these hunks only.

## Atlas

- Actual repository: /home/nvidia/ping/training-atlas
- Preserved baseline: /tmp/atlas-v08/daily-cold-23-followup-baseline
- Candidate source: /tmp/atlas-v08/daily-cold-23-followup-source
- Frozen frontend: /tmp/atlas-v08/dist-iteration24-candidate-final
- [Narrow patch](files/patches/atlas.patch)

| File | Actual source matched baseline at freeze |
|---|---|
| apps/web/src/App.tsx | True |
| apps/web/src/components/ProactiveOverview.tsx | True |
| apps/web/src/components/SetLogger.css | True |
| apps/web/src/components/TodayOverview.tsx | True |
| apps/web/src/components/TodayOverview.css | True |
| apps/web/src/styles/shell.css | True |

## Kanso

- Actual repository: /home/nvidia/ping/kanso
- Preserved baseline: /tmp/kanso-v08/daily-cold-23-followup-baseline
- Candidate source: /tmp/kanso-v08/daily-cold-23-followup-source
- Frozen frontend: /tmp/kanso-v08/dist-iteration23-candidate-frozen
- [Narrow patch](files/patches/kanso.patch)

| File | Actual source matched baseline at freeze |
|---|---|
| src/components/BlockEditor.tsx | True |
| src/components/KnowledgeDesk.tsx | True |
| src/components/active-workspace.css | True |
| src/components/knowledge-desk.css | True |
| src/components/workspace-tree.css | True |
| src/workspace-modern.css | True |
| src/workspace-polish.css | True |

## Merge details

Kanso baseline includes the current expense, backup and workspace work. The patch changes the existing text selection handler and CSS; it preserves the surrounding current source. Atlas keeps its existing sync state and accessible full status while shortening the visible badge. Recovery uses the model’s dated previous score only when today is pending; its link uses that same previous date. The compact workout grid rule is scoped to desktop empty-preview short-title cards.

The native file/canvas and five-viewport behavior checks preceded the last small navigation/home refinements. The affected surfaces were then rechecked on the frozen outputs. No new score was assigned.
