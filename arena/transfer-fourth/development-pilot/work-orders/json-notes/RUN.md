# Work order

Record the current runner UTC time as startedAt. Read input/TASK.md and its supplied files. Use guide/SKILL.md and its relevant materials when present. Work independently within this run. Do not use another design skill, inspect parent research, other runs or evaluations, or involve other workers. Keep the input and assigned guide unchanged.

Build the working static product in site/ with site/index.html as its entry. Start from the supplied product when one is provided. Preserve the original licenses, dependencies, data and workflows. Keep runtime files together in site/ so the product works offline when served over HTTP at any directory path. Keep your test scripts, screenshots and other work material in output/.

You have the installed Node, Playwright, Chromium and Chrome tools and the same free public web access as other builders. Use headless checks in the background, stopping any temporary server on completion. No paid services, additional models, GPU work, new hashes or checksums, commits, publishing, work cards or outside changes.

Aim for 900 working seconds including your own checks. This is a soft target. Record the actual elapsed working time using the runner clock, excluding observed queue time. Record interruptions or outside interventions. Submit once with your actual result, including any failed or incomplete work. Finish by writing delivery.json in this directory. Use these fields:

- startedAt and endedAt as UTC timestamps in YYYY-MM-DDTHH:MM:SSZ format
- observedWorkingSeconds as a number
- actualTokens and costUSD as null
- entry as "site/index.html"
- checks as an array of actual checks and outcomes
- interventions as an array, empty when none occurred

Stop when you submit. Do not revise the submission or include assignment details in the product.
