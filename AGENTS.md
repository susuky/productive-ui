# Productive UI

## Product acceptance target

> 對於沒有任何設計背景的人，我能使用它瞬間達到世界級UIUX設計師、世界級前端工程師水平。不管是從頭開始，還是從現有的系統繼續。從現有的世界級UIUX前端，還能持續透過它繼續優化

A user with no design training should be able to use this skill to direct work at the level of a world-class UI/UX designer and frontend engineer, whether starting with an idea, an existing system, or a world-class interface that deserves another meaningful improvement. Ordinary design and implementation decisions belong to the agent. Treat this as the quality target for the installable skill itself and its evidence, not a marketing claim.

- Judge the strongest comparable finished products and demanding workflows, rather than treating the previous version or a passing audit as the quality ceiling.
- For a significant new design or broad redesign, examine relevant high-quality references, render materially different routes, and finish the one that best serves the actual task.
- For a mature interface, preserve its genuinely valuable strengths and seek a new task outcome or capability, not just a cosmetic change. Publish an external mature-product case with actual source, original baseline, patch and repeatable interaction evidence when available.
- Keep novice burden low: one plain-language request should activate the complete design and engineering workflow; the user should not be required to choose design patterns, fonts, palettes or technical stacks.

This repository publishes an agent skill and working comparison demos for software people use every day.

- Take ordinary design decisions for the user. Support a new build, an existing product, and a further refinement of a mature interface through plain-language requests.
- Validate substantial skill changes with fresh-agent work from the actual task and skill. Inspect the rendered result and complete its main journey; feed observed weaknesses back into the skill.

- Keep the installable skill in `skills/productive-ui/`. Keep tutorials, launch materials, and demo assets outside that folder.
- Preserve the task, sample data, and available features across the before/after demos. Measure both at the same viewport and initial state.
- Protect usable workspace height. Put secondary actions in an existing toolbar or the relevant component; do not give an action that already has an entry point a separate full-width row.
- Remove repeated headings and explanatory UI copy. Preserve clear names, units, data meaning, recovery messages, visible field labels, and accessible names.
- Keep text readable and controls usable with a keyboard and touch. Use a single-pane flow when the viewport cannot support multiple panes.
- Every visible demo control must work. Verify keyboard focus, saving and reloading, archive/undo, search, empty results, range changes, and mobile navigation after relevant edits.
- Publish observed measurements with viewport, state, and method. Describe targets as targets. Use original sample data.
- Keep the site static and usable offline. Avoid dependencies for tasks that browser APIs already handle well.
- Write public documentation in English and maintain `README.zh-TW.md` in Traditional Chinese. Use natural, direct wording.
- Add no hashes, checksums, fingerprints, or extra file-integrity machinery. Do not add defensive infrastructure for hypothetical problems.
- Run `python3 scripts/check.py` and syntax-check changed JavaScript. Inspect rendered desktop and mobile layouts before publishing UI changes.
- Use the existing main branch. Stage only this project's deliverables.
- Keep public cases concise: final source or patch, original input, matched evidence, actual failures and independent verdicts. Use `.artifacts/` for disposable workspaces, builds, browser profiles, caches and command journals. Remove these at the end of each completed round; avoid duplicate full-repository copies and do not commit development controllers, incomplete downloads, or commit/push logs.
- Use the portable workspace meter with explicit selectors. Keep release measurements and published screenshots aligned with the current demo.
- Keep the one-line installation and measured improvement visible on the initial landing-page view. Test navigation, installation copy, keyboard and short mobile viewports.

- Local-first verification: run focused checks locally and `npm run check:local` for release candidates. Do not dispatch GitHub Actions for routine development. GitHub Pages, install branch and search notification workflows are manual release operations; publish only when needed. Keep fresh test output temporary, not in tracked docs or evidence.

- Keep stable product and capability names in examples and current evidence directories. Do not create permanent numbered review directories for completed iterations. Retire previous review materials to their existing Git revision; link to the exact historical version when needed. Keep current original inputs, working examples, matched comparisons and independent conclusions only.

## Current joint delivery

Follow [WORKING_PLAN.md](WORKING_PLAN.md) for joint delivery with AI Discoverability. Reuse the two existing parent cards and keep at most seven unfinished cards across both projects. Keep the lead's settings. Follow the [agreed Ping Stack roles](WORKING_PLAN.md#7-ping-stack-and-task-ownership) for up to three concurrent Astra 6.3 workers, fresh assignments and independent review.

Allow 32 GiB total for Productive UI, including up to 8 GiB excluding `.git` and `node_modules`, and 512 MiB total for AI Discoverability. Keep root below 80%. Measure the [published site separately](WORKING_PLAN.md#8-storage-and-cleanup). Preserve useful Work products and current evidence. Remove disposable output at the end of each round. Never rewrite history or move residue to HDD. Keep iteration logs out of README and llms.txt.
