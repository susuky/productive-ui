# Daily cold review 38 — pre-UI rubric

Sealed before first UI access. Date: 2026-12-06 UTC.
Reviewer: daily-cold-38. Task: 1ef84a6f23c84964b27a5930ba54abee.
Scope: Training Atlas and Kanso frozen frontend actually integrated into the production applications, running only in this reviewer's private loopback workspace.

## Independent judgement

For each product, answer independently:
1. First-view visual quality (0–10).
2. Would I adopt it for my actual everyday workflow? Yes / conditional / no, with the concrete reason.
3. Does it meet the world-class working-experience threshold defined below? Pass / fail.

I will not read prior reviews, scores, builder explanations, or implementation diagnostics before the UI verdict is sealed.

## Scoring

A score of 10 means exceptional sustained work: it remains clear, composed and efficient as realistic content, editing, organization and constrained space accumulate. A score of 8 means a good product with a visible weakness I repeatedly pay for. A score of 6 means usable, but the workflow demands avoidance or unnecessary recovery. Below 6 means ordinary work is materially obstructed.

| Dimension | Weight | Evidence expected |
|---|---:|---|
| First-view visual hierarchy and craft | 15 | Desktop and mobile screenshots before edits; task emphasis, typography, spacing, density |
| Daily creation and editing | 25 | Original multilingual short/long entries, corrections, save/reload, clear state and return path |
| Navigation and organization | 20 | Search, date or notebook movement, opening/returning, recovering context |
| Trust and transfer | 20 | Native export, fresh-browser import/sign-in, reload, full original strings and records compared including IDs and relationships |
| Responsive and accessible workspace | 20 | 1440×900, 390×844, 390×420, real text enlargement 2×, reachable primary controls and useful content height |

World-class threshold: weighted score >= 9.0, each dimension >= 8.5, zero lost or silently altered authored content, and no core task requiring an implementation workaround. A minor first-use discovery cost is acceptable if the interface teaches it through the immediate result; repeated hunting for an ordinary action is not.

The adoption judgement is independent of the numeric threshold. I may adopt a strong product that still falls short of world-class, and I will say exactly where the recurring cost is.

## Method and evidence

- Use only the supplied operation packets before starting; write all own content and preserve every original string.
- Inspect the first visible screens, then execute ordinary native pointer/keyboard gestures. Direct state injection, direct API mutation and fabricated native canvas records do not count.
- Preserve early failed probes and reviewer mistakes; distinguish observed user-facing defects from a mistaken selector or test setup.
- Atlas: original workout/exercises/sets and meal/nutrition entries, edit/cancel/back/search, backup/download, fresh-context sign-in/import if exposed.
- Kanso: original document, notebook/organization/search, undo/redo, canvas native creation/selection/drag/pan/zoom, native export/import into a fresh browser/workspace, complete record comparison.
- Preserve complete native records, IDs, geometry and bindings. Record bookkeeping differences, including export times, update times and versions, instead of normalizing them away.
- Read and execute the repository text-enlargement helper; enlargement must affect actual text metrics, including connected HTML elements and line height, rather than device scale.
- Record viewport, action, exact original input, screenshot and practical consequence for each scored deduction.
- Keep all data, browsers and runtime processes private; stop them and observe exit status at the end.
- Seal the UI verdict before any additional implementation explanations are read.

No predetermined target scores and no hashes or custom integrity mechanisms.
