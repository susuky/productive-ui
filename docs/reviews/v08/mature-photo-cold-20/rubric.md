# Mature/photo cold review 20 — frozen rubric

Frozen before opening any product UI. Reviewer: independent fresh-context subagent mature_photo_cold_20. Products are S, D and F; score each independently out of 100.

| Criterion | Weight | Full-credit evidence |
| --- | ---: | --- |
| Complete the central job | 30 | A newcomer completes the product's actual primary workflow and obtains usable output; settings and edits affect output correctly. |
| Understand and control the work | 15 | Entry, navigation, controls, progress, current selection and recovery are understandable without source or external explanation. |
| Visual craft and information hierarchy | 15 | Clear task priority, legible content, disciplined spacing, usable work area and coherent visual feedback during real work. |
| Responsive task continuity | 15 | Actual task remains usable at 1440, 1024, 390, 320 and short 390×420/480 viewports; no consequential clipping or hidden actions. |
| Text scaling, keyboard and interaction access | 15 | Genuine 2× computed typography including root and SVG text, keyboard access, clear focus, labels and touch affordances preserve task completion. |
| Data/output persistence and recovery | 10 | Actual exported/downloaded artifacts, reload/reopen, import and offline use preserve meaningful user data; induced write failures are visible and recoverable. |

Scoring rule: award or deduct only against observed evidence. A material failure is charged primarily to the most relevant criterion to avoid repeating the same deduction. Report test limitations as evidence boundaries, not imaginary defects. Successful ordinary actions do not justify subjective extra points beyond the weighted criterion.

Adopt: Yes when I would use the tested build for its intended work on the tested environments; No when an observed failure materially obstructs the work or risks user data. World-class for a user with no design background: Yes only when the entire observed experience is coherent, polished and dependable without design decisions or technical workaround from the user. The numerical score informs this judgment but does not replace observed severity.

## Frozen procedure

- Start isolated browser contexts; use fictional material only.
- No product source, implementation README, patch note, historical review or other reviewer conclusions before first verdict.
- Allowed: repository AGENTS and neutral S fixture setup.
- Execute downloads and reopen/decode outputs; inspect live UI screenshots as well as rendered DOM.
- Preserve failed attempts and corrected selectors in the event log.
- Double typography once from a complete snapshot of visible getClientRects elements, including HTML root and SVG text. Numeric fontSize and lineHeight are multiplied by two from the snapshot, never cumulatively. Record before/after actual values.
- Freeze first-verdict, criterion-ledger, provenance and this rubric before any optional source phase. Do not modify first scores afterward.
- Do not change product files, shared review index, skill, server processes or other review folders.
