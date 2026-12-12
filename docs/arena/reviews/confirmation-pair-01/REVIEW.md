# Independent anonymous comparison

Read TASK.md and review.json. A and B are frozen first submissions. Judge their rendered behavior without inspecting source, parent directories, run reports, skill names, author notes, conditions or evaluator scores.

Inspect both sides in the same six supplied states (initial/active at 1440x900, 390x640 and 320x480). Use a temporary loopback static server and a separate fresh browser context for each side. Operate the main user task, correction/recovery and reload on desktop and the short phone; use the keyboard. The source entry for each side is in review.json. Close your own server and browser afterward.

Save verdict.json before identity reveal. Report taskPreference and visualPreference separately as A, B or tie. Give concrete visible reasons covering both sides, and record any task failure with its action and observed result. Do not infer skill identity. A tie is a valid judgment. Each pair produces one overall judgment across all six matched views, with viewport-specific observations. Include reviewedAt, actual tools/model, evidence inspected and main journeys performed. Write a concise review.md explaining the decision. Do not modify A, B or the supplied screenshots.
