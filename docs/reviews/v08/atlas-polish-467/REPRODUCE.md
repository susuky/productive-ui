# Reproduce Training Atlas 467

Begin with the published 463 B source chain described in ../release-checks/current-refinements-456/ATLAS463-RUN.md. Apply the three full replacement files under this directory's public-source/ to the reconstructed atlas-source directory.

Run the application's ordinary TypeScript check and Vite build. Use the existing isolated launch-atlas.py with the built dist, reconstructed backend source, a new state directory and an available local port. Restore either full original native input listed in REVIEWER-START.md through the normal UI.

For the exact author sequence, steps/01-build-v2.mjs applies PREPARED-PATCH.json to an isolated 463 B copy; steps/06-continuity-build-v2.mjs then applies PREPARED-CONTINUITY-PATCH.json. The first step's layout-only frames are retained separately. Steps/03-matched-frames.mjs, 04-affected-audit.mjs, 08-completion-theme.mjs, 10-enlargement-keyboard.mjs and 12-native-theme-preference.mjs record the affected rendered and operated consequences.

The source map uses complete source file comparison, and the matched frame association names the exact complete native input. Raw browser profiles, authentication, runtime state and controller output are private.
