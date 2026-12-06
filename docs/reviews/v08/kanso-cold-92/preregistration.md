# Cold review 92 — preregistration

Reviewer task: ac4bf360ee9b4631ab14572be2395e31
Build: /home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-89/dist-integrated-actual

Independent black-box interaction. Before Phase 1 score freeze, no Productive UI skill, README, implementation, previous review/score, competitor material or another agent's report.

## Fixed 100 point rubric

| Category | Points | Standard |
|---|---:|---|
| First-view visual craft, typography, spatial hierarchy | 15 | Deliberate spacing rhythm, readable contrast, visual specificity, balanced useful workspace, consistency in populated work. |
| Information architecture and novice discoverability | 15 | Nontechnical first-time user can create a notebook/note, find content/tags, organize, import/export and understand the current state. |
| Writing, editing and navigation fluency | 20 | Long multilingual work; native middle insertion; keyboard and visible undo/redo; links; notebook/note transitions; selection/focus. |
| Daily task efficiency and feedback | 10 | Low repeated effort, sufficient workspace, precise state feedback, recoverable destructive actions, no wasted toolbar rows. |
| Responsive composition and touch | 10 | 1440×960, 390×844, 320×568, 390×480; overlays and every control measured and clicked; internal scrolling usable and reachable. |
| Text enlargement and keyboard accessibility | 10 | True 2× original computed font-size and numeric line-height for every non-root Element, SVG included; root 16px, zoom 1, native appearance kept; all four viewports. |
| Durable saving and full native transfer | 12 | Save/reload, native export, import to new empty runtime, reexport and exact field-level comparison of every exported field. |
| Offline continuity and production resilience | 8 | Close whole browser; new browser with previously loaded persistent profile starts about:blank; offline set before first origin navigation; note operation and reload. |

## Fixed judgment rules

World-class requires >=92/100, every category >=80% of its allocation, and no blocking core writing/data preservation/recovery/accessible-operation failure.
Daily-use willingness and novice success each receive independent yes/conditional/no conclusions based on actual work.
Pass counts do not mechanically earn full scores. Every deduction identifies exact viewport/state, screenshot or interaction log, action and consequence.
Resource/tool failures are evidence limitations, not invented product failures.

## Evidence protocol

Capture screenshots before changing styles. Snapshot computed values for ALL original non-root Elements before modifying ANY. Double from that snapshot; for newly mounted overlay Elements, snapshot all originals first, then double. Include SVG. Keep html root 16px, zoom 1 and native appearance.
Read-only frozen build. No actual shared DB/config, hashes/checksums/fingerprints, other agent process termination.
Owned writes: .artifacts/kanso-cold-92, docs/reviews/v08/kanso-cold-92, evidence/v08/kanso-cold-92.
Ports runtime one 23792/23793, runtime two 23794/23795. Close owned browser after its session. Root disk use <80%.
