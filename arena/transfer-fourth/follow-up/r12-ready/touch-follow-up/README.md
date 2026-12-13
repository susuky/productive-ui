# Coordinate overlay and double tap

Independent testing at 320 × 480 found that the coordinate output appearing after the first map tap intercepted the second tap at (150, 248). The coordinate overlay now lets map gestures reach the map; its Add and Cancel buttons remain interactive. The original failed interaction is preserved in the independent review. The earlier ready-state source can be reconstructed by replacing `site/app.css` with [before.css](before.css).

[Changes](changes.patch). Independent and deployed checks are in progress.

The subsequent [independent local review](https://github.com/susuky/productive-ui/tree/main/research/publication/joint-release/repairs-independent) covers the ready-state, cancelled-drop and coordinate-overlay fixes with first observations, native outputs and replay scripts. Deployed verification follows this checkpoint.
