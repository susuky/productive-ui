# 光盒 — a photographer's personal delivery notebook

[Open the working app](app/)

A static, offline-capable workspace for one photographer: recognize the next delivery, keep photographs with their job, record client feedback, and prepare a real handoff file.

## Use it

1. Choose **新增案件** and enter a job name, client, delivery date and notes.
2. Add JPEG, PNG or WebP photographs. The original files stay with the saved job.
3. Record client feedback for the whole job or a specific photograph. Mark a request handled, reopen it, or edit the wording.
4. Choose **整理交付**, select photographs, and add a delivery note or an existing cloud link.
5. Download the standalone HTML delivery page. It contains the selected photographs and working original-file download links. Record delivery after you have handed it over.
6. Use the header data menu to export or import a JSON backup. This also moves work between devices.

Data is kept in this browser on this device. Opening the app online once prepares its offline files. The four starting jobs are fictional examples. **清除未修改範例** removes unchanged examples; jobs you created or changed remain. Archive, photo removal, sample cleanup and import offer Undo.

## Run locally

From this directory, run:

    python3 -m http.server 8080 --directory app

Open http://127.0.0.1:8080/. The existing project preview is:

http://127.0.0.1:5840/studies/plain-brief-photo/initial/app/

The app uses browser APIs, IndexedDB and a service worker. Its photographs, styles and scripts are included in the app folder.

## Design

The selected direction is a photographic ledger: a stable deadline column, dark green selection, warm paper surfaces and restrained serif job titles. The selected job carries the larger photographs. On a phone, the list and job become separate views; search and selected work survive returning.

Two materially different, operated previews are preserved:

- [Ledger](alternatives/ledger.html) — selected for scanning dates and unfinished feedback.
- [Contact sheet](alternatives/contact-sheet.html) — stronger image prominence, with more scanning between deadlines.

[DESIGN.md](DESIGN.md) records the choice, observed Pixieset reference specimens and the transferred photo/filename/comment relationship. The final app uses its own original fictional jobs and downloaded sample photographs.

## Verification

The final main journey is recorded in **evidence/v08/plain-brief-photo-initial/run-08/**; the neighboring-action replay is in **adjacent-04/**.

The main replay completed 20 task scenarios. The adjacent replay completed another 10. These cover authored long names and notes, actual file selection, original-photo downloads, retained drafts, reload, feedback resolution and correction, delivery preparation and downloads, archive/Undo, search, sample cleanup, exported-backup import, keyboard and IME handling, touch input, 200% text, narrow layouts, orientation changes, and an offline first user write followed by reload.

Seven final operated-state rendered audits reported zero findings. Standalone rendered-audit reports and the repository checker output are retained. The final replays recorded zero browser page errors. Each browser context and browser was closed.

The 390 × 480 failed-write case checks the actual IndexedDB write boundary. Retry and Cancel remain fully inside the clipped dialog, each with 25/25 sampled pointer hits; the retained input is then saved through Retry. Actual screenshots accompany the measurements.

## Delivery records

- [TASK.md](TASK.md): original request and completion target.
- [PROVENANCE.md](PROVENANCE.md): inputs, runtime, assets and evidence locations.
- [VALIDATION.md](VALIDATION.md): observed results, methods and retained attempts.
- [FREEZE.json](FREEZE.json): exact first-delivery freeze timestamp and setup-to-freeze elapsed time.
- [README.zh-TW.md](README.zh-TW.md): Traditional Chinese usage notes.

This first delivery is frozen before external review. No external email, upload or client sending is simulated.

First delivery frozen at **2026-12-05T08:00:46.366987Z**. Setup-to-freeze elapsed time: **2408.367 seconds**.
