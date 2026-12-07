# Neutral runtime setup

The exact candidate build is:

`/home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-155/dist-final2`

The exact baseline build is:

`/home/nvidia/ping/productive-ui/.artifacts/release-integration-143/dist-integrated-actual`

Use the existing launcher:

`/home/nvidia/ping/productive-ui/.artifacts/kanso-cold-135-launcher.mjs`

It accepts dist directory, isolated data directory, and main port. It starts the existing Kanso server with host 127.0.0.1, previewPort = main port + 1, and seed:false. This preserves the actual server implementation.

## Fresh reproduction

From `/home/nvidia/ping/productive-ui`, after checking root disk use is below 80%, start:

```sh
node .artifacts/kanso-cold-135-launcher.mjs .artifacts/kanso-evolution-155/dist-final2 .artifacts/kanso-evolution-155/runtime-repro 24312
```

Observe this same process until KANSO_READY. Open `http://127.0.0.1:24312/` in a fresh browser profile. Import `evidence/v08/kanso-evolution-155/native-original-source-150.zip` through the existing Settings → Import files control. This creates the complete native 18-note/10-notebook workload and original history/media. No database fixture injection is needed.

Open note `3d5e63dd-45b2-45f7-b556-aa7965032e59`. Its full title is “Who gets to pause? A field essay on benches, shade, river paths, and the ordinary politics of staying in public”. Its notebook is “Essays in progress — everyday infrastructure”. Search for maintenance.

The default composition has the native note list collapsed. Use its existing toolbar toggle to open it; explicit preferences persist through reload. The native location control opens complete hierarchy and note names. The scheduling icon opens the existing scheduling dialog. The query-row filter control contains advanced search and archive inclusion.

## Browser/runtime used for evidence

Python: `/home/nvidia/ping/markword/.venv/bin/python`

Chromium: `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`

Viewport set: 1440×960, 390×844, 320×568, 390×480. The original source was imported through native UI for each fresh runtime. All final profiles and runtime data have been cleaned after evidence preservation. Ports24310–24313 are released.

For a fresh offline transfer, import `native-final2-offline-after-edit.zip`; it contains the final meaningful offline edit and all original history/media. The recorded fresh restore/export is `native-final2-offline-fresh-restored.zip`.

For exact UI text scaling and measurements, use the saved `scripts/text200.js`, `font-audit.js`, `geometry.js`, and documented visibility method. These are evidence instrumentation, not product styling.
