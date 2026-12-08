# Reproduction and source linkage — cold266

## Frozen inputs

Project root: `/home/nvidia/ping/productive-ui`.

| Item | Original | Retained review copy |
|---|---|---|
| Application | `docs/reviews/v08/skill-cold-261/app` | `.artifacts/novice-adoption-cold-266/input/app` |
| Neutral setup | `docs/reviews/v08/skill-cold-261/review-setup.md` | `evidence/v08/novice-adoption-cold-266/inputs/review-setup.md` |
| Complete supplied native work | `evidence/v08/skill-cold-261/downloads/final-native-work.json` | `evidence/v08/novice-adoption-cold-266/inputs/final-native-work.json` |
| Installed Skill reviewed after product seal | `docs/reviews/v08/skill-refinement-259/installed-skill/productive-ui` | Frozen package remains at this exact source path. |

The application copy used byte-preserving file copies. The four retained source files are app.css (16,575 bytes), app.js (19,126 bytes), index.html (5,722 bytes), and sw.js (814 bytes). No application source changes were made. File paths and sizes are also recorded in `evidence/v08/novice-adoption-cold-266/input-source.json`.

The supplied native JSON is 1,219,040 bytes and contains three appointments plus one draft, complete handling/pickup notes, history, and original JPEG media. The operator's additional reports and other input files were not opened.

## Durable task and execution

- WebCodex task: **be91ff3bdb734e2fa32b8bcb4ede989f**.
- Native control script: `evidence/v08/novice-adoption-cold-266/native-worker.cjs`.
- Native command/result/snapshot log: `evidence/v08/novice-adoption-cold-266/native-session.jsonl`.
- Private HTTP origin: `http://127.0.0.1:25420/`.
- Persistent primary profile: `.artifacts/novice-adoption-cold-266/profiles/main`.
- Fresh restoration profile: `.artifacts/novice-adoption-cold-266/profiles/restored`.
- Chromium was launched through the project's installed Playwright, headless, locale zh-TW, with native downloads enabled and a 1440 × 900 initial viewport. Phone viewports were 390 × 844 and 320 × 760.

| Process | Role and outcome |
|---|---|
| `5653ae845802440081898a0f652435d1` | Initial persistent worker, PID 4186308. Browser and server closed together during the deliberate cold test; worker completed with exit 0. |
| `11fa53db34034553a95c1560a0a7b71a` | Cold-reopen worker, PID 52225. A 120-second runner deadline ended it with -9 after successful restoration, before the final edit command started. |
| `dd2ba3e76a094c92906316de6321c1c3` | Read-only runner/log inspection after that deadline; completed with exit 0. |
| `5a7d3c0edac54b33bee90a5d838c7c58` | Continued persistent worker, PID 71233, with 1800-second allowance. Inspected restored state, made the final native edit/export, closed all browser contexts and HTTP service after sealing, and wrote reports. Final closure is recorded in resource-cleanup.json. |

One absolute-cwd execution request was rejected without running; successful calls used the project's relative cwd. Native browser scripts shared one persistent worker at a time. No shared service or another agent's resource was operated.

## Replay sequence

Use the preserved source bytes and a fresh review profile. The native worker records the exact controls, field values, timings, viewport changes, and observations in its command log. For a separate replay, copy the worker to that review's own evidence area and change its D/E/W paths; preserve this completed review's evidence.

1. Serve the retained app on the review's private origin. Open an empty profile and capture 1440/390/320 views before importing anything.
2. Open the data menu and choose the original native JSON using the ordinary file input. Preserve the preview showing three appointments and one draft, then explicitly confirm import and observe its acknowledgement.
3. Open Ali. Read full handling/pickup instructions and history. Download and open the original JPEG. Correct pickup to 16:35 and append the full correction used in the native log. Capture before and after saving.
4. Start Ali's grooming. Open the completion form, enter the complete handoff note and actual 16:38 pickup, then save completion. Read the completed card, summary, and lower history.
5. Open Matcha's completed and future visits. Download/open its original JPEG. Correct the December 22 visit to 11:45 and enter the complete authorised-pickup note.
6. In history, use Ali's observed date-labelled control. Create a return appointment for December 29 at 10:00, initially with 12:00 pickup. Preserve the prefilled customer/pet/media and linked history.
7. Resume Migo's unfinished intake, append the quiet-arrival/low-blower instructions, change pickup to 12:15, close and resume. Add the later towel/pickup note and leave the intake open and unfinished.
8. Exercise native keyboard controls and touch at both phone widths. Run the exact `textStress` helper on the 320 px intake and 390 px record: read every visible element's computed font size and numeric line height first, then double them without changing viewport width. Inspect top, full note, media/history, and bottom actions. Reload clears the transient presentation changes.
9. Capture the pending 正在暫存… state separately, wait for 草稿已儲存, and capture it. Close every owned context, the HTTP server, and the worker process.
10. Restart the same origin and reopen the same primary profile. Inspect today's records and unfinished intake.
11. Set the browser context offline and reload. Correct the Ali return to 12:10, append the complete traffic note, save, reload offline, and read the new value, long notes, and photograph.
12. Download the full native export. Open a second fresh profile, capture zero records, select that export, capture its four-appointment/one-draft preview, then explicitly confirm import.
13. Open both restored pets, read full notes/history, download/open both original JPEGs, and resume Migo's unfinished intake.
14. Inspect Matcha's restored 11:45 value before editing to 11:50 with the full final note. Save, reload, inspect history, and download the final native work.
15. Seal score/daily/world-class decisions before reading the frozen Skill or official alternatives. Close all owned browser/server resources. Retain native files, original media, profiles, first failures, and pending/committed captures.

## Saved states and media

| Artifact | Size | Contents |
|---|---:|---|
| `downloads/reviewer-native-work-before-restore.json` | 1,564,399 bytes | Four appointments and one draft exported offline before fresh import. |
| `downloads/reviewer-final-native-work.json` | 1,564,658 bytes | Restored work plus the saved/reloaded next edit. |
| `downloads/ali-original.jpg` and `restored-ali-original.jpg` | 256,298 bytes each | Original 1200 × 1600 JPEG downloaded/opened from the initial and restored records. |
| `downloads/matcha-original.jpg` and `restored-matcha-original.jpg` | 325,690 bytes each | Original 1200 × 1924 JPEG downloaded/opened from the initial and restored records. |

Download paths are relative to `evidence/v08/novice-adoption-cold-266`. The final export contains Matcha December 8 completed, Ali December 8 completed with actual 16:38 handoff, Matcha December 22 booked for 11:50 pickup, Ali December 29 booked for 12:10 pickup, and Migo's unfinished 12:15 intake. All full notes and original photos remain in the native export.

The deliberate pending-save snapshot, initial history locator timeout, import previews, and runner-deadline recovery are retained. The native log includes original download data URLs; it is the full evidence record and may be large when printed. The file index provides small, targeted entry points.

## Phase B reproduction

Read the frozen installed package only after the app verdict seal. The current official-source URLs and retrieval reference identifiers are in `official-sources.json`. The comparison uses source-described capabilities; this task did not generate alternative product outputs.

The app score is fixed in `app-verdict-sealed.json`. The two substantive reports are `app-review.md` and `adoption-review.md`. Resource inventory and final process closure are recorded in `evidence/v08/novice-adoption-cold-266/resource-cleanup.json`.
