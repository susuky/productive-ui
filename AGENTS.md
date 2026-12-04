# Productive UI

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
- Use the portable workspace meter with explicit selectors. Keep release measurements and published screenshots aligned with the current demo.
- Keep the one-line installation and measured improvement visible on the initial landing-page view. Test navigation, installation copy, keyboard and short mobile viewports.
