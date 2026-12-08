# 履修所 — independent cold review rubric (sealed before UI)

Task: shoe-cold-291
Durable task: 181e2bcd3a214ea88edec3d03ee9e9ab
Scope: frozen source and complete native inputs identified only in REVIEWER-START.md.
Pre-UI condition: no product page, previous verdict, implementation explanation, HANDOFF, installable product Skill text, or comparative score has been opened.

## Actual goal and decision
A small shoe-repair shop must keep a faithful record of customer shoes, original condition photos, requested repairs, agreed price and collection time; progress work into ready and customer-notification states; and resume the same work reliably on a phone.
The final choices will state (1) whether I would choose this for daily use in that shop and (2) whether I would call the finished product world class. Neither choice has a target score.

## Independent weights (100 total)
1. First-glance aesthetic quality — 15: hierarchy, typography, spacing, visual identity, density and immediate legibility. Record the unaided first view before exploring.
2. Daily usefulness and navigation — 25: rapid intake, queue prioritization, status/notification flow, price and pickup meaning, finding/reopening work, useful empty states.
3. Full content and interaction quality — 20: preserve complete original text, photos, price/time, changes, drafts and history; correct labels, predictable dialog/keyboard behavior, useful errors and action outcomes.
4. Small screens and real text-only 200% — 15: 390×844 and 320×568, short viewport, controls reachable, no lost content; text-only size increase measured with device pixel ratio and viewport held constant; browser zoom separately assessed.
5. Durability, native interchange and subsequent new work — 25: actual native export completion, new-profile import, original media and history recovery, whole Chrome and server restart, offline before first navigation with owned server stopped, native navigator.onLine retained, same-page unique no-store SW-bypass fetch failure, then continued editing and new intake.

## Rating anchors
0–2 unusable or major loss; 3–4 recurring blockers; 5–6 useful with substantial friction; 7–8 strong everyday tool with identifiable gaps; 9 excellent across demanding ordinary work; 10 unusually complete, coherent and delightful, without observed material weaknesses.
Weighted score = sum(category score / 10 × category weight). The report will list category and total scores candidly.
Daily-use choice may be yes, yes with concrete reservations, or no, and must follow observed work outcomes.
World-class choice requires both strong craft and complete real workflow reliability; it is an independent categorical judgment.

## Evidence requirements and test order
Preserve inputs intact in owned evidence. First preserve all failures before any diagnostic retries. Never repair product source.
1. Fresh-profile first glance and empty/intake affordances.
2. Native workspace import; read complete supplied records and inspect original images; exercise meaningful queue, detail, edit, draft, history, notification and collection work.
3. Native export with browser download-completion receipts; native import in a fresh profile; verify complete content/media and do subsequent new work.
4. Small/short screens; real text-only 200%; separate browser zoom.
5. Close entire owned Chrome and stop owned server; retain shutdown signals and exits. Restart Chrome offline before first navigation, while server stays stopped; capture actual online state and unique same-page no-store SW-bypass fetch failure. Resume content and new work; restart server and exercise continuity.
6. Seal verdict and evidence references before reading external evaluations or builder explanations.

## Ownership
Writes only under docs/reviews/v08/shoe-cold-291, evidence/v08/shoe-cold-291, .artifacts/shoe-cold-291.
Ports 25840–25859. Frozen source, formal training-atlas and formal kanso are read only.
No Google/SERP/auth/CAPTCHA/Search Console actions, new hashes/checksums/fingerprints, global shared-tree scans/builds, or unrelated process cleanup.
