# Stillwork refinement 38

An empty correspondence desk, a direct complete-contact view and native conversation/document links.

The running snapshot is [demo/](demo/). Its frozen baseline is [refinement 37](../refinement-37/demo/). The populated workspace preserves the baseline's visual direction.

[Implementation report, matched views and replay](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/stillwork-evolution-65/REPORT.md) contain the full native benchmark and source patch.

## Record changes

Notes may include an integer `conversationId`. Workspace backups preserve the field on saved notes and drafts. Notes backups include the exact linked conversation records. The relationship is resolved by IDs in both directions.

The initial workspace remains empty. The benchmark's customer, long multilingual text and created work are entered or imported through the actual UI in isolated browser profiles.

## Snapshot contents

The demo carries its original local Manrope asset at `assets/fonts/manrope-latin.woff2`, matching the relative path requested by its stylesheet and offline cache. The snapshot adds no external runtime dependency.

Frozen for independent review on 2026-12-06.
