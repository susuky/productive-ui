# Independent daily use review — cold 21

Rubric fixed before opening either candidate. No prior scores, design skill, source changes, or other reviewers' findings are inputs to this verdict.

## Goal

Would I choose this interface for daily real work, and is the finished result convincing enough to let an engineer without design training ship world-class UI/UX?

## Weighted score (100)

- Core work and direct manipulation — 25: first-use discoverability, true click/keyboard, edit speed, correct focus, useful feedback.
- Information hierarchy and space — 20: task first, clear value/action association, readable density, useful vertical workspace at desktop and phone sizes.
- Visual craft — 20: typography, alignment, rhythm, contrast, cohesion, restraint, deliberate composition under real long content.
- Persistence and recovery — 20: save/offline/reload/new-context continuity, trustworthy outcome cues, exports and actual native reopening.
- Responsive and enlarged-text usability — 15: 1440×900, 1024×768, 390×640, 320×568, 390×420; exact 2× current computed font size and numeric line height on every HTMLElement, including html/root.

## Interpretation

90–100: exceptional daily experience; no material weakness in the tested core path. 80–89: strong and usable, with visible friction that affects adoption or craft. 70–79: promising but repeated workflow or layout cost. 60–69: meaningful core interruption. Below 60: not ready for my daily use.

World-class is judged by the finished task experience and consistency, not a numeric threshold alone. A severe failure in saving, recovering, or reaching the main work can prevent adoption even if other categories score well. I will explicitly state both adoption and world-class decisions, with concrete causes.

## Method

Use private fixtures and browser contexts, create original fictional titles, prose, training values and native canvas text through actual UI inputs, retain authored data and actual downloaded files. Observe screenshots and current DOM independently. Baseline all HTMLElement fonts before applying exact absolute 2× values; disable transitions, record replacement-node rounds, and rebaseline new DOM states. Do not count background controls behind a modal as successful interaction. Close owned contexts/processes after freezing the verdict. Preserve shared services.
