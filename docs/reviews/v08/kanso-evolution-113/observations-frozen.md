# E113 preserved observations

E106 remains the original cold review, with its original 93 score and rubric unchanged. Its complete report is `docs/reviews/v08/kanso-cold-106/phase1.md`; its source fixture and original reproductions are under `evidence/v08/kanso-cold-106`. E113 makes no new aggregate usability score.

## Original five findings

1. Immediately filling the title after saving a new notebook reverted to 未命名. The native keyboard counterpart passed. E113 retains both results. Its matched passive event trace observed an open modal and focus on the modal Save button during the failed fill, with no title input event. The keyboard route naturally waited for pointer interaction with the title to become possible. The candidate uses the existing modal state to make the title read-only through that transition and performs modal show/close in the layout effect.
2. Opening the child from the overview left its ancestor collapsed and the current child hidden. The candidate reuses the existing notebook ancestry expansion for note opening.
3. Edit tags was the ninth action in the mobile note menu. It required scrolling in the short viewport. The same action now follows child/sibling creation in the existing menu.
4. Desktop overview notebook metadata was truncated within a fixed 130 px allocation despite free row space. The candidate allows the existing metadata area to use available width and wrap within its bounded share.
5. Quick-capture placeholder text was 16 px with effective contrast 3.165804597. Its existing muted color is retained and placeholder opacity is explicitly 1, giving measured contrast 4.591901939.

## Independently discovered sixth finding

The first strict E113 offline run closed the whole Chromium instance and stopped the owned backend and preview runtime, then relaunched the same browser profile offline before its first navigation. The four original notes remained readable with exact complete UI strings. The PNG resource returned from the service worker with its original 8040 bytes. The file-row CSV download was canceled.

The cached CSV was then fetched from the same exact attachment URL and returned HTTP 200 with all original 116 bytes. The failed native link and cached-resource success are both retained in `after-fixture-offline-csv-cause.json`, `after-fixture-offline-cached-supplies.csv`, the native action log, and the original failure log. This isolates the download path: the plain native attachment anchor bypassed the service-worker fetch path. The approved candidate reuses the existing resolved-file/fetch/Blob implementation for that existing row action and the existing selected-file toolbar action.

## Harness observations retained

- The first typecheck lacked the unchanged server helper symlink in the thin build stage. The corrected stage shares that existing directory read-only. Both successful typecheck/build logs and the original failure are retained.
- The first baseline middle-edit restoration used a visual-line End/backspace operation and removed other text. The raw failure and export remain. Native paragraph selection and full original paragraph replacement restored the complete original fixture; the corrected replay checks the selected full paragraph before replacement.
- The first combined final-runtime attempt reached the page before a listening runtime, then the managed driver was observed complete with exit 0. Its completion cause is unknown. No product observation is inferred from that attempt.
- Shared runner process-quota rejections created no process. The final replay uses one managed driver owning sequential thin runtimes and browser profiles.
