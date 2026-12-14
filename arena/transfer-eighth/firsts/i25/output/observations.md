# Calling a rehearsal

The 320 × 480 comparison in trial.png follows LX 12 into SND 12. The first pair keeps the next two triggers beside their actions and reserves a steady GO target. The second pair repeats the active cue in the sheet. The shipped phone desk follows the first pair. On desktop the full sheet stays in reach. A segmented rail shows the next position and individual calls, including skipped segments.

The QLab workspace masthead (https://qlab.app/docs/v5/fundamentals/workspace/) informed the connection between the GO button, pending cue and notes. The mark, icons and layout are original. Inter and Barlow Condensed came from the Google Fonts repository, directories ofl/inter and ofl/barlowcondensed. Their OFL files accompany the local fonts.

# Operation and replay

Space on the desk or G calls a cue. Tab and Enter reach the buttons. Slash focuses search. Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z operate saved actions outside the native fields. A single Save commits the changed fields and position together. Files contains Download JSON, Export CSV and Open JSON. Keep the same local origin and directory for automatic reopening. A transferred JSON carries committed show data, running order, call state and history. The independent client's search starts clear.

From this run directory, node output/desktop.mjs delivered exercises keyboard, native editing, local return, failed and valid imports, two transfers and the end. python output/checkcsv.py compares the actual CSV with the delivered JSON. node output/mobile.mjs delivered uses mobile contexts and touch. node output/all.mjs measures all cues. node output/audit.mjs delivered uses the installed audit helpers and axe. The tests use a loopback origin under /preview/, block outside requests, and close their browsers and servers.

Initial evidence includes the missing SVG MIME type in the test server, automatic checks on names and enlarged controls, and three keyboard failures. Updating the saved marker during each keystroke interrupted native text Undo. Restricting DOM changes to real save-state transitions restored the plain textarea behavior. A subsequent edit failed to reach Move up, so explicit pencil actions bypass text selection and the test targets the sheet row. One later file chooser wait timed out on Open JSON. Starting the chooser listener as the page opens allowed the same keyboard replay to finish. All original failing logs remain alongside the completed checks.
