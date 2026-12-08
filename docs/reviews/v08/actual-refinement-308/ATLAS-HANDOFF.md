# Atlas 308 — integration handoff

The restore flow now reports the actual records, original attachments and unfinished drafts stages. The existing server restore job continues to own uploaded records. Leaving the restore route preserves a visible incomplete state; returning reads that same job, and selecting the same complete backup resumes the remaining native steps. A 100% completion message appears only after records, media, drafts and refresh have all succeeded.

## Integration source

Use the four files in source/atlas/after, preserving their apps/web/src paths. ATLAS-SOURCE-FREEZE.json identifies the exact full source, dist, build command and frozen archive. atlas-source-changes.patch records the change against 294. Today/workout files are unchanged. Direct comparison covered 1,451 original source files; the only new product source is lib/backup-restore.ts.

## Native evidence

- The first route interruption remains in atlas-first-interruption.json and its actual native export. It contains the restored records/media and an absent draft while the interface explicitly says incomplete.
- atlas-resume-observed-stages.json contains the observed stage transitions and no premature 100% state. atlas-resume-full-business-comparison.json preserves the original 108 records, the new 10-set Lower A work, four media files and the full restored plan draft.
- atlas-whole-cold-offline.json records full Chrome/server exit, closed ports, offline before first navigation, actual navigator.onLine false before / true after, and a unique no-store request failing with the service worker bypassed while the backend remained stopped.
- atlas-cold-all-originals.json records native discovery and actual downloads of all three original images. Their bytes match the original input.
- atlas-two-empty-restores-full-comparison.json: first empty restore 125 → 125 records / 4 media / 1 draft; a complete new Upper B added 10 logged sets, a 1,269-character note and original bench image; second empty restore 142 → 142 records / 5 media / 1 draft. Full record values and draft values have zero differences after explicit owner remapping. The original 108 business records remain unchanged. All media bytes match.
- All native archives and full decoded header/record JSON are retained. Undo raw values, whitespace and newlines are retained without trimming.

## Layout and input

Final restore panel captures cover 1440×900, 390×844 and 320×568 at normal, fixed-root text 200%, and root-plus-text 200%. All nine have zero horizontal page overflow and complete computed text enlargement records. Keyboard focus and native CDP touch were exercised. atlas-open-restore-audits.json has no rendered findings and no axe violations in the open restore area.

Chrome appearance zoom 200% has CSS viewport 720×450 and DPR 2; the original two Playwright captures show only a background and remain preserved. Native Page.captureScreenshot renders the actual UI; atlas-native-chrome-zoom200-open-restore.jpg shows the completed records/media/drafts panel with zero overflow. No font or DPR override was used for that control.

## Preserved first observations

The initial return state reflected the last client-confirmed record count while the server had completed; the final implementation reads the existing restore job on return. The first 320 root-plus-text capture showed count overlap and five-pixel overflow; the final intrinsic vertical count groups remove it. Collection incidents (wrong locator/API calls, queued connector calls, blank Playwright zoom captures) remain in runs and screenshots and are distinct from product behavior.

## Resource ownership

The Atlas fresh and second-empty Chrome processes and Atlas servers were closed with exit code 0. The first Atlas server and whole-cold browser had already closed with exit code 0. atlas-owned-resource-close.json and events.jsonl contain the exact receipts. The shared 308 controller and isolated Kanso processes remain active until Kanso validation finishes.
