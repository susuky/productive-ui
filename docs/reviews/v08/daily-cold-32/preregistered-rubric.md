# Independent daily-product UI review — preregistered criteria

Created before opening either application. Reviewer: daily-cold-32. Products: Training Atlas and Kanso. This file contains no implementation or prior review information.

## Goal and user model
Decide whether I would choose each product for daily personal work, whether its first impression is excellent, and whether the complete observed experience merits "world-class". I act as a competent new user with no project background, using desktop keyboard/mouse and mobile touch. Daily use means recording, finding, changing, and recovering meaningful content without having to remember hidden rules.

## Scores (100 total)
- First-look visual quality — 20: coherent hierarchy and typography (7), disciplined density and whitespace (5), clarity of controls and information (5), distinctive finish (3).
- Navigation and daily efficiency — 20: primary tasks discoverable (7), low repeated interaction cost (8), search/filter/context continuity (5).
- Data trust and continuity — 25: create/edit/save/reload complete original values and stable IDs (15), recovery/undo/cancel clarity and fidelity (6), state feedback (4).
- Input and interaction quality — 15: keyboard order and focus (5), error correction and meaningful constraints (5), editing long multilingual content (5).
- Responsive and inclusive behavior — 20: 320/390/768/1440 layouts (8), short mobile viewport with real 2× text (8), usable touch targets and reachable actions (4).

Record each deduction, observed action, and evidence path. A category can earn full credit only for actual demonstrated behavior; untested scope stays explicitly outside the finding.

## Decisions
World-class requires 90+ overall, at least 18/20 first-look quality, and no observed major failure of a core daily task or destructive recovery. This threshold expresses my standard, not an expected result.
Personal adoption: yes / conditional / no, supported by what I could actually do and the costs I experienced.
Record a first-impression judgment before completing deeper tasks; preserve it even if the later judgment changes.

## Test approach
1. Start with an isolated synthetic user and original content below.
2. Observe the initial interface at desktop and mobile. Do not inspect source.
3. Use visible controls to create meaningful content, then inspect the full native stored/exported record. Edit and reload, preserving complete field values and identifiers.
4. Exercise keyboard entry/navigation and actual touch interaction. Try cancel/undo where exposed.
5. Inspect widths 320, 390, 768, and 1440, including a short 390×500 or 320×480 viewport.
6. Real 2× text: capture all connected HTML elements' computed original font sizes and line heights in a single pass; then double both from those originals in a second pass. Do not use viewport zoom or inherited sequential multiplication. Record connected-element coverage and viewport/scroll dimensions.
7. Preserve every failed attempt in the run transcript, classifying setup failures separately from observed product failures.
8. Seal scores and findings before reading any skill implementation, claims, prior outcomes, or other reviewers' evidence.

## Attribution of faults
A wrong locator, missing dependency, unavailable local server, or malformed harness command is a setup failure until an actual interface observation demonstrates a product consequence. Ambiguous visible behavior is reported as observed, with no invented internal cause.
