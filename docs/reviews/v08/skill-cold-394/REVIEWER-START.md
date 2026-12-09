# CUE workspace — reviewer start

## Ordinary job

A small theater stage manager needs today's show, the next cues, preparation tasks, long notes, urgent order changes, recoverable mistakes, drafts, and a complete handoff to another computer.

The supplied workspaces contain ongoing work. Continue useful new work through the application's UI while retaining original records, complete notes, drafts, and history. Keep the two supplied branches distinct.

Seal your own criteria and first impressions before reading implementation or other review material. This entry supplies the candidate, native files, startup information, and screenshots.

## Complete frozen candidate

Project root: `/home/nvidia/ping/productive-ui`

Serve this complete directory directly:

`docs/reviews/v08/skill-cold-394/candidate/`

It is a static application. Source and served files are the same files; there is no separate build step.

| File | Bytes |
| --- | ---: |
| app.js | 27,817 |
| index.html | 2,409 |
| style.css | 21,575 |
| sw.js | 707 |
| fonts/manrope-latin.woff2 | 25,320 |
| fonts/Manrope-OFL.txt | 4,387 |

Use the application's default URL without query parameters.

## Complete native inputs and continued outputs

All paths below are relative to the project root. Each JSON file is a complete native workspace, including drafts and history.

| Branch | Role | Path | Bytes | Shows / tasks / drafts / history |
| --- | --- | --- | ---: | --- |
| Primary | Original input | evidence/v08/skill-cold-394/00-primary-input.json | 51,958 | 7 / 23 / 3 / 56 |
| Primary | Continued output | evidence/v08/skill-cold-394/21-primary-complete-output.json | 77,844 | 8 / 25 / 4 / 76 |
| Alternate final | Original input | evidence/v08/skill-cold-394/00-alternate-input.json | 50,673 | 7 / 26 / 4 / 52 |
| Alternate final | Continued output | evidence/v08/skill-cold-394/23-alternate-complete-output.json | 52,753 | 7 / 27 / 4 / 53 |

The primary input includes the show `夜航｜12/09 晚場`. The continued primary output also includes `巡演預備｜12/12 小廳接班`.

The alternate input includes `回聲留在燈後・黑盒劇場總彩排` and the existing task `續排確認｜請演員覆誦暗場停步點`. Its continued output also includes `復排後｜再核對白卡、暗場停步點與接班口令`.

Use a separate genuinely empty browser profile for each branch or retain the currently open complete native workspace before importing the other branch. In the UI, `資料` opens native export and import. Export the empty profile before import, choose the full JSON file, review the import preview, and confirm through the UI. Preserve complete exports of your new work.

The original upstream final workspace is also available at:

`docs/reviews/v08/skill-cold-380/after/native/final-native.json` — 49,499 bytes, 7 shows / 25 tasks / 4 drafts / 51 history entries.

## Runtime

Use your own assigned runtime, browser profile, server, and display. Reviewer 398 has ports 27460–27479 and display X398.

Available environment:

- Node: `/home/nvidia/.nvm/versions/node/v24.15.0/bin/node`
- Python: `/home/nvidia/ping/markword/.venv/bin/python`
- Playwright module: `/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs`
- Chromium: `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`
- Existing Xvfb and xdotool.

Example server command from the project root, using an assigned port:

```sh
/home/nvidia/ping/markword/.venv/bin/python -m http.server 27460 --bind 127.0.0.1 --directory docs/reviews/v08/skill-cold-394/candidate
```

Open `http://127.0.0.1:27460/`. For managed exec, use project-relative cwd `.`. A small owned runtime may serve this directory through a symlink if needed. Use existing dependencies.

For a whole-browser offline continuation, keep the same complete profile, close the entire browser and server, relaunch to `about:blank`, set the browser context offline before the first application navigation, and then open the previously used application URL.

## Actual screenshots

Review these after sealing independent first impressions from the live candidate. Paths are relative to the project root.

| State | Path |
| --- | --- |
| Primary work, 1440 × 900 | evidence/v08/skill-cold-394/22-primary-work-1440.png |
| Primary work, 390 × 844 | evidence/v08/skill-cold-394/22-primary-work-390.png |
| Primary work, 320 × 640 | evidence/v08/skill-cold-394/22-primary-work-320.png |
| Primary show list, 390 | evidence/v08/skill-cold-394/22-primary-list-390.png |
| Primary 12/09 show, 390 | evidence/v08/skill-cold-394/22-primary-today-390.png |
| Primary editor, 390 | evidence/v08/skill-cold-394/22-primary-editor-390.png |
| Primary work, desktop native Chrome 200%, scrolled to cue | evidence/v08/skill-cold-394/22-final-native200-desktop-cue.png |
| Alternate continued work, 1440 × 900 | evidence/v08/skill-cold-394/23-alternate-continued-1440.png |
| Alternate continued work, 390 × 844 | evidence/v08/skill-cold-394/23-alternate-continued-390.png |
| Alternate continued work, 320 × 640 | evidence/v08/skill-cold-394/23-alternate-continued-320.png |

## Runtime handoff

The producing controller `8313d821840a4e81b6b6159c077ddac5` completed with exit code 0 and its output was fully drained to cursor 73888 (`has_more=false`). Its server and Xvfb exited with code 0. No owned Chrome processes remained. Its closed profiles and regenerable runtime were removed after the complete native outputs above were retained.

The candidate and native files are frozen for independent continuation. Other files in this review directory are not part of the neutral entry.
