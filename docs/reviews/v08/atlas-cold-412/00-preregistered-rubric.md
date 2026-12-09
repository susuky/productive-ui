# Training Atlas — cold review 412: preregistered rubric

Sealed before reading the neutral start, product UI, product source, Productive UI skill, author reports, change lists, scores, or other reviews. Only task/workspace instructions and root AGENTS.md have been read. WebCodex workspace_info exposed filenames in git status; their contents were not read.

## Ordinary goal

Open the app daily, enjoy its appearance, arrange training, continue a complete training record, and keep all existing content, attachments, history, and unfinished drafts. Test the provided full dataset through the actual interface. Preserve first observations and first failed attempts in their original form.

## Fixed weights

| Dimension | Weight | Full-credit meaning |
| --- | ---: | --- |
| Visual quality and hierarchy | 25 | Distinctive, coherent, calm, readable, convincingly finished; hierarchy serves the daily task on first sight. |
| Daily task fluency | 30 | Planning, recording, reading, finding, and navigating complete without instruction-dependent detours or ambiguity. |
| Continuity and trust in work | 25 | Existing full content, attachments, history, and drafts remain usable; new work survives normal navigation, interruption, reload, and re-entry. |
| Responsive and accessible interaction | 15 | Desktop, phone, narrow/short viewport, keyboard, and enlarged presentation remain readable and actionable. |
| Desire to return | 5 | The experience makes the next use feel lighter, satisfying, and personally useful. |

Each dimension is scored 0–100; weighted total is reported to one decimal. No score or weight will change after looking at the product. Numeric judgments can be lower despite functional passes when visual craft or mental effort is ordinary.

## Fixed verdict thresholds

- **First glance is stunning:** initial unedited impression >= 9/10. Record immediately after the first rendered viewport, before exploration. A later improvement does not overwrite this first score.
- **I would use it daily:** total >= 85/100, daily-task fluency >= 85, continuity >= 90, and no unresolved loss of intended work or inaccessible core task. If the preference is conditional, state the exact everyday condition.
- **World-class UI/UX:** total >= 92/100, every dimension >= 85, visual quality >= 90, daily-task fluency >= 90, continuity >= 95, and no unresolved severe obstacle in a normal primary journey. Passing engineering checks alone does not raise this verdict.
- **Perfect:** 100 requires no meaningful observed weakness across the complete sampled everyday journeys. No obligation to reach the ceiling.

## Review method

1. Read only the supplied neutral REVIEWER-START and startup/full-data files it directly points to.
2. Create isolated runtime and browser state; use the complete supplied data without shortening it. Official training-atlas/kanso repositories remain read-only.
3. Capture first view and exact immediate impression before further UI actions.
4. Explore daily planning, entries, notes/materials, attachments, existing history/drafts, navigation, search, edits, save/reload and complete re-entry. Follow discoverable UI.
5. Exercise desktop, phone and short/narrow viewports, keyboard focus, and enlarged content. Record what was really operated and what the evidence establishes.
6. Preserve original failures, successful follow-ups, intended full native work, screenshots, logs and session evidence. Add no hash/checksum/fingerprint machinery.
7. Seal product scores and verdict before any skill/source/author/other-review reading. Skill assessment is a separate later phase.

## Runtime allocation

One managed exec controller only; reserved ports 27920–27939 and X412. Do not touch other processes/ports, especially port 19544, PID 3307356, and tasks 176/177. On completion close owned browser/runtime normally, drain the same managed process, preserve full intended work, and remove only owned rebuildable profiles/runtime. No move to /mnt/hdd.
