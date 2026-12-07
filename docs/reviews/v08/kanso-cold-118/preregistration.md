# Kanso independent cold review — Phase 1 preregistration

Recorded before opening the product UI. Reviewer: cold-118. Review date: 2026-12-06. The reviewer has no target score and will retain original failures and deductions.

## Inputs and blindness

Allowed inputs: assigned task instructions, WebCodex task workflow skill, applicable AGENTS.md, one neutral launcher, installed browser tooling, and the rendered Kanso product. The target is the supplied integrated frontend at `.artifacts/kanso-evolution-113/dist-integrated-actual`. No Productive UI Skill, application source/bundle, other review/build reports, gallery, competitor material, other agent findings, or task/agent lists will be read during Phase 1. Workspace metadata may expose file names; their contents will not be opened.

## Intended daily use

I want a calm, fast home for project research and personal planning. I will create a substantial multilingual planning/research notebook, related child pages, a second notebook, tags, cross-links, and attachments wherever exposed by the UI. I must be able to revise the middle of long prose with ordinary keyboard actions, undo/redo, save, close, return, search, and carry the full workspace to a clean installation without losing content or structure.

## Rubric (0–10 per dimension)

| Dimension | Weight | A 10 requires |
| --- | ---: | --- |
| Visual quality and first impression | 20% | A coherent, distinctive, restrained visual system; excellent type, spacing, hierarchy, density and state clarity; the first real work screen feels fully finished. |
| Navigation and comprehension | 15% | I can discover, create, move, find, and resume notes without procedural guidance; controls match user intent and preserve context. |
| Writing and organization | 25% | Long multilingual writing, selection, middle edits, undo/redo, notes and nested organization all feel dependable and efficient. |
| Data continuity and portability | 20% | Save/reload, native backup/restore, native relationships and attachment bytes survive exactly; offline return works after complete process shutdown. |
| Responsive and inclusive usability | 15% | Core work remains understandable and reachable at desktop, phone, narrow and short phone sizes; real 2× text is usable through intentional scrolling with no trapped actions. |
| Interaction finish | 5% | Focus, feedback, empty states, recovery and transitions consistently explain the actual outcome with minimal friction. |

Weighted score = sum(dimension × weight), reported as /10 and /100. Scores describe the observed experience, with explicit deductions and supporting evidence. A failure is classified from its actual cause; reviewer mistakes remain in the record without becoming product deductions.

## Decisions registered in advance

Daily adoption: overall ≥8.0/10, writing and data continuity each ≥8.0, responsive usability ≥7.5, and no unresolved content-loss or unreachable-core-action blocker in the tested daily workflow. Adoption can be conditional on a clearly identified workflow restriction, but the restriction must be stated.

World-class: overall ≥9.0/10, each dimension ≥8.5, visual quality ≥9.0, no observed high-severity task blocker, and successful whole-data native transfer and offline restart. A merely attractive screen is insufficient for this decision. The final determination will use these exact gates.

First impression: record before creating data, then separately evaluate the populated product. No score changes to meet a threshold.

## Verification method

Use independent empty runtime data and browser profile, real UI actions, ordinary keyboard input, and native export/import only. Compare the entire native backup before and after clean-profile restore, including all strings, IDs, order, relationships, versions, timestamps and every offered attachment byte. Record every difference without silently discarding metadata. Close the complete browser and runtime, restart with an offline blank page, then make the first product navigation offline and inspect full content and native attachments.

Viewports: 1440×960, 390×844, 320×568, 390×480 at normal text and genuine 2× text. At 2×, keep root 16px and zoom 1, capture each non-root element's baseline computed font size and finite line-height first, then set each element independently to twice its own baseline; record normal/auto/unknown line-heights separately. Inspect screenshots and actual reachability, titles, values and beginning/middle/end of long notes. Overflow candidates alone are not defects.

## Evidence and cleanup

Only write under `docs/reviews/v08/kanso-cold-118`, `evidence/v08/kanso-cold-118`, and `.artifacts/kanso-cold-118`. One managed execution process owns all browser/server children. Preserve test source, raw failures, native exports, screenshots and conclusions. Delete only this review's disposable profiles and runtime databases after verification. Keep disk usage below 80%. No hashes, checksums, fingerprints, source edits, Git mutations or existing database access.
