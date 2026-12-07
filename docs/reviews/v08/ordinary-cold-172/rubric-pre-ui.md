# Ordinary cold review 172 — pre-UI rubric

Frozen before opening any product UI, product source, product Skill, or previous review. The only workflow instructions consulted are the WebCodex transport documentation and root AGENTS.md returned automatically by workspace_info. No previous review contents were opened.

## Definitions and fixed thresholds

First-glance polish means that an unbriefed user immediately sees a deliberate composition, a clear primary task and consistent typography, without clipping or overlap in the first desktop and phone views. Pass requires visual >=16/20 and no first-view text collision or clipping.

Daily adoption means I can use the product's native main workflow for realistic sustained work, resume unfinished work, locate previous work and transport my data into a genuinely empty browser profile. Pass requires total >=80/100, workflow >=24/30, data trust >=21/25 and no observed data loss or failed complete restoration.

World-class UIUX means polished first contact and reliable, efficient, readable sustained use across the tested situations. Pass requires >=92/100, each major category >=80%, and no blocking workflow, data-integrity or readability defect. Product scope is determined by its native interface and promises, without reading implementation or prior reports.

## Fixed score weights

| Category | Subcriterion | Points |
|---|---|---:|
| Visual (20) | Typography | 6 |
| Visual | Hierarchy | 6 |
| Visual | Spacing/alignment | 4 |
| Visual | Coherence | 4 |
| Workflow (30) | Creation and editing | 10 |
| Workflow | Navigation and search | 8 |
| Workflow | Feedback | 6 |
| Workflow | Keyboard and native Undo/Redo | 6 |
| Data trust (25) | Save/reload | 8 |
| Data trust | Complete native export/import | 12 |
| Data trust | Unfinished/pending state | 5 |
| Adaptive readability (20) | Desktop | 4 |
| Adaptive readability | Phone | 4 |
| Adaptive readability | Short phone and 320px | 6 |
| Adaptive readability | Actual double text size | 6 |
| Native promise (5) | Offline cold-start chain if offered, otherwise the product's primary explicit promise | 5 |

Scoring: award each subcriterion the demonstrated fraction of its points, with every deduction explained by an actual observed failure, friction or visual weakness. Half-point increments are permitted. A blocking failure in a subcriterion may receive zero. Passing a later workaround does not erase the original failure. Do not adjust weights or thresholds after seeing results. Observed transport failures are retained separately from product failures.

## Workload — every product

1. Look at the untouched initial desktop and phone views. Capture screenshots and form an independent first impression.
2. Discover native controls from rendered UI. Use the primary journey with original, realistic long and short content. Preserve the original long input before any retry; never shorten failed text to create passing data.
3. Exercise creation/import, editing, ordering/relations where present, search including no-result recovery, navigation, keyboard focus and native Undo/Redo. Preserve input-method differences between fill and actual click/native keyboard.
4. Save/reload, retain unfinished work with saved and pending values distinguished, and inspect the native export with actual downloaded bytes.
5. Create a fresh empty profile/runtime, import the native downloaded file, then compare all records, field values, relations, ordering, pending/saved values and original media bytes. Preserve container metadata differences; byte comparison uses no hashes/checksums/fingerprints.
6. Check 1440x900 desktop, 390x844 phone, 390x568 short phone, 320x568 narrow phone, and real text doubling with root font 16px and zoom 1. Measure every visible text node/control that is enlarged to verify an actual 2x ratio. Inspect screenshots; DOM length is not a substitute for visual judgement.
7. If offline is offered: use a private thin static server on assigned ports 24372-24375. Warm only the reviewer's own profile, close its entire Chrome and stop its own server. Launch a new Chrome process at about:blank, set offline before first app navigation, navigate, edit, save, reload, download a native export, then restore into another genuinely empty runtime/profile and compare everything. Never stop or restart shared port 19544.
8. Archive complete Phase 1 scores, report, raw inputs, screenshots, downloads and observed failures before receiving Phase 2 reference material.

## Boundaries

Read-only frozen products: Stillwork refinement-50; Bookshop refinement-13; Photography refinement-16. No source, Skill, README, gallery or other reviews modified/read for diagnosis. All created material lives only in docs/reviews/v08/ordinary-cold-172, evidence/v08/ordinary-cold-172 or .artifacts/ordinary-cold-172. Before creating any browser profile/build, record df / and keep disk <80%. Reuse existing dependencies and media; do not duplicate repository or node_modules. training-atlas and kanso are untouched. No external model benchmarks, rankings, search, CAPTCHA or auth.
