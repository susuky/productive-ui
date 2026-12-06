# Frozen frontend entry for a new cold review

Candidate frontend:
`/home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-113/dist-candidate`

A task-owned launcher is available at:
`/home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-113/launcher-ready.mjs`

It sets the frontend path before importing the unchanged existing server entry, starts a blank runtime with `seed:false`, and emits `KANSO_READY` after startup. Arguments are frontend directory, new data directory, and main port; preview uses the next port. Allocate two free ports for the new review. Do not use shared 19544 or actual 4310.

Register the review rubric and success criteria before the first browser navigation. Keep the cold evaluation independent by leaving builder reports, patches, results, and prior evaluation scores unopened until the new evaluation is frozen. The existing launcher's small infrastructure contract is enough to start the review; frontend implementation is unnecessary.

The original complete native fixture is:
`/home/nvidia/ping/productive-ui/evidence/v08/kanso-evolution-113/original-e106/native-export-source.zip`

Import it through Settings → Import file in a new blank runtime and browser profile. It contains coherent long multilingual fieldwork, a child handover note, a reading note, a quick note, notebooks, tags, aliases, versions, links, a PNG seating plan and a multilingual CSV. Full original authored text and attachment state accompany the ZIP in that directory. The review can also author new material through the native interface.

Use real native controls for editing, attachments, import/export and navigation. For offline-first operation, finish the native offline download, close the whole browser, stop both owned runtime ports, relaunch the same profile, and enable offline before its first navigation. Test actual PNG and CSV downloads as well as note rendering.

Representative viewports are 1440×960, 390×844, 320×568 and 390×480. The retained `text2x-measured.js` generates a non-root stylesheet, keeps root font size at 16 px and zoom at 1, preserves native appearance, doubles computed font sizes and numeric line heights, and records normal line heights as unknown. Record the numerical measurements with the review. A compact selection of meaningful states is sufficient.

After capturing the completed review, close its owned runtime and browser and remove its completed runtime/profile directories. Keep `df /` below 80%. Dependencies and static media are shared; no repository or dependency copy is required.
