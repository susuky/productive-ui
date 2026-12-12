# Observing night · First implementation

Serve the candidate directory over ordinary HTTP and open index.html. The app needs only the supplied night.json and its local HTML, CSS and JS. Re-run node checks.cjs in the candidate directory with the installed Playwright and Chrome for the workflow tests. The test starts its own loopback server and closes it and the browser after the run.

## Implementation

The original seven records stay in the user's array order. Catalog IDs distinguish the two pairs of identical names. The linked Next label always uses the first planned target in the entire night. Choosing it clears any filter and focuses the target. Up and down buttons operate on the full plan with Enter, Space, click or tap. Recording a result leaves the selection and row in place. Activating the recorded result again returns it to planned. Notes save on input and the complete session is stored in browser localStorage. Download JSON serializes the full session. Open file previews a replacement night before accepting it.

I rendered and exercised a wide illustrated header with controls above a grid and a single ordered list with a side detail view. On a short phone the header version pushed the queue off the initial screen. I chose the ordered list and put actions in the selected row on phones. Original canvas illustrations are decorative. The sample label and supplied estimates are preserved.

## Operations and observations

Chrome 152.0.7977.82 at 1440 × 900, 390 × 640 and 320 × 480 passed the final workflow suite. Each size started cold with the supplied order and checked the following with browser interactions.

- Observed M 45, reloaded and reversed it. Searched by nickname, skipped NGC 884, typed a multiline Unicode note with blank lines and checked the untouched NGC 869. Reloaded, searched by compact catalog ID and reversed the skip.
- Moved NGC 884 to the front with keyboard Enter and repeated clicks or touch taps. Checked visible keyboard focus, persistence, order and global Next. Observed M 43 in a filtered view and compared the entire downloaded JSON to the expected session, including M 42, synthetic and all original metadata.
- Exercised empty search, return to Next and edge-of-screen skip correction on M 1. In a clean second browser context, tried malformed input, cancelled a valid replacement, opened the actual download, reloaded, compared the complete stored data and continued observing. Completed the queue and reopened a planned target.
- The first phone import failed because rebuilding the list detached the inline editor. I moved it outside the list before rebuilding and replayed all sizes. I also corrected a clipped search prompt, accessible names, touch sizing and enlarged wrapping. The final selected and observed state had zero reported axe violations and zero bundled rendered audit findings at normal size. The rendered audit also reported zero findings with 200% text both including and excluding the root. Each width matched the document width. Screenshots were inspected during development and temporary comparison renders removed.

## Scope

Touch tests used Chrome emulation. A handoff uses an explicit JSON download and open. Concurrent edits in separate tabs have no merge behavior. Physical devices and other browser engines were not exercised. The checks cover single-session editing and transfer. Full notes on narrow displays open by tapping the note preview.

## Observed timing

The UTC start is the host clock read at the very first tool operation. Wall time includes discovery, the initial task identifier and absolute working-directory rejections, successful project-relative inspection, implementation, tool waits, test reruns, cleanup and report drafting. There were no pauses subtracted. The finish is the UTC clock read during the final metadata write. Generation usage is unavailable and all original generation fields remain null.

Started 2026-12-12T08:16:07+00:00. Completed 2026-12-12T08:25:50.444052+00:00. Observed duration 583.444052 seconds.
