# First delivery: Afterlight / 餘光

## Ordinary brief
「我常逛展，想做一個自己用的 iPhone app，能記下展覽、作品和心得，離線也能寫，之後容易找回；希望一打開就看起來很有質感。」

## Working brief
A frequent exhibition visitor → start a visit or resume a thought → an exhibition with connected works and complete notes that can be found again → native iPhone → authored text, draft, selected visit and search survive dismissal and relaunch.

## Scope and execution
- SwiftUI, system text entry and navigation, local Codable JSON persistence.
- First-delivery design input is the complete `input-skill/` copy from commit `18d5e7fb7522b8753acd992fb49bfa1558ef92d1`.
- Read routes: core, art direction, typography, platforms, quality frontier, frontend engineering, color, design systems, interaction, accessibility.
- No prior product implementation, review, case study, or external review feedback is used.
- Official platform/API documentation supplies runtime and accessibility details.
- Isolated branch: `study/native-first-20`; worktree: `.artifacts/native-build-20/first`.
- macOS GitHub-hosted standard runner, a 20-minute job cap, no new credentials.
- The Simulator comes from the actual `xcrun simctl list devices available --json` result.

## First design question
Can a personal exhibition notebook feel like a collected publication while keeping the next writing action within reach?

Two native compositions use identical original records and the same viewport:
1. Folio: a dominant ink-green exhibition cover with a quiet index below.
2. Ledger: an open chronological notebook with dates and uninterrupted titles.

The first render is a representative composition study. The complete app follows the selected native rendering.

## Required replay
Create a long mixed CJK/English visit; write substantial original prose; add a work; edit and save; dismiss and resume a draft; terminate and relaunch; find by body text; correct a mistaken entry; enlarge system Dynamic Type; inspect active screens; run native accessibility audits and keep their actual results.

## Timing
See `setup.json` and `FREEZE.md`. Total setup-to-freeze starts at durable task creation, 2026-12-05T09:19:07.816051Z. The first successful environment/ref inspection occurred at 09:19:31.352218Z. The failed absolute-cwd invocation between those events is included in elapsed time and retained in task history.
