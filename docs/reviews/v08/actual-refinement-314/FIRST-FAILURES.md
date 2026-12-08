# First failures retained

## Frozen native312 product observations reproduced in314
- Run013, baseline-menu-first-failure.json and baseline-workout-more-*.jpg: document width465 at320 and535 at390. Save as template x206–437 at320.
- Run015, baseline-saved-toast-first-failure.json and screenshot: actual Save changes produced Saved,6setsremaining. Focused weight y336.48–380.48 was covered by toast y338–408; hit testing returned the toast.
- Run016, baseline-focus-states.json and nine screenshots: preserve the actual normal/fixed-root200/root+text200 outcomes. Text methods kept CSS viewport and DPR1 unchanged.
- Run018, baseline nativeChrome200: actual appearance zoom200 resulted in CSS720×450,195×422,160×284,DPR2. All images use native CDP capture.

## Implementation observations, not overwritten
- Runs007–012: the two design routes exposed inherited specificity and flex-axis conflicts. Unversioned/v2/v3 route images remain. V4 is the qualified route comparison; root selectedB.
- Firstbuilt candidate static exercise thumbnails fell back because the postbuild original-media link from312's native build chain had not yet been attached. candidate-first-today-*.jpg remains. The complete frozen media directory was directly copied into owned atlas-media and the same native dist/public links now reference that copy. No media bytes were edited.
- The first disclosure used an unsupported generic Icon name, which rendered the existing fallback icon. It now uses the existing arrow.
- Run024 sampled corners2px inside rounded input bounds. Those corner samples fell in the rounded cutout for mobile inputs. The original report remains. Run031 uses explicit mid-edge/center5px-inside samples and stores every hit, while retaining the actual visible notification.
- Run031 found a real remaining root+text200 desktop problem: the Previous table cell painted over the weight input. The screenshot and false samples remain. The final scoped correction reflows the exercise context above its table when available container width becomes insufficient for enlarged type.
- Run032 found a real remaining root+text200320 menu problem: Save as template y460.4–567.2 was covered by the bottom navigation beginning y452.2. The screenshot and hit remain. The final scoped correction places the existing menu against actual viewport/navigation bounds and retains its native internal scrolling.

## Collection incidents
- An initial restore selector used a nonexisting guessed label; native visible Confirm or resume restore was then used. The first timeout remains in run004.
- Several read-only path guesses returned missing-file or substring errors. These did not change app state.
- One tool transport connection failed before returning the second build. The exact stable request was observed/retried; only one durable build process ran.
- All earlier results, screenshots, native files and run scripts remain in evidence. Final success controls are added alongside them.

- Run036 retained the first measured-placement attempt. A container on the entire workout editor changed the fixed menu's containing block, adding the editor offset to viewport coordinates. The container is now limited to the exercise area; the toolbar/menu stays in viewport coordinates. This is a source correction, not a collection-only dismissal.

- Run037 Chrome200 at outer320 captured body focus after two rapid saves; the earlier toast was still present before the second acknowledgement. Run038 used a pointer click that waited until the toast disappeared, so it is retained and explicitly does not qualify as visible-feedback success. The final control uses one newly acknowledged save with the previous notification dismissed first, then stable native field focus while that new notification remains visible.
- Run038 measured a four-pixel native-zoom overflow at CSS160: the existing header's three44px controls plus gaps exceeded the120px content column. The controls now wrap within the actual header width.

## Run 041/043: remaining fixed-root text200 placement

The fourth build retained a real 320×568 fixed-root text200 failure: Save as template extended to y507.22 while the actual bottom navigation began at y452.19. The menu inline top was239.41 but painted at303.41. Run043 preserves the complete ancestor styles and actual rectangles: the existing training-page transform/container changed the fixed containing block. The fifth build measures that actual positioning origin before placing within the visible viewport/navigation region. The original run041 JSON/screenshots and run043 diagnosis remain unchanged. Native Chrome200 run042 separately passed with new Saved feedback visible and a live62.5kg/63kg input.

## Native note Undo transaction grouping

Run048 used separate native key events for a64-character correction; one Undo removed only the final period. Every full raw textarea value and the first actual native archive are retained. Run049 restored the original1433-character field through the native editor. Run051 then used one native insertText transaction; Undo restored the entire original value, Redo restored the insertion, and final Undo again matched the original including whitespace/newlines. The corrected complete native export is compared directly to the supplied archive. This differentiates per-key undo grouping from lost note content. A comparison collection command first used an underscore module import for the hyphenated compare-atlas.py filename and failed before reading data; runpy loads that same existing helper.

## Native set Undo collection selectors

Runs063/064 looked for the visible button text Delete set as its exact accessible name; the actual native aria-label is Delete set 3, retained in the original DOM snapshots. Run065 clicked that correct native control but looked for Undo before the native confirmation was accepted; its screenshot preserves the confirmation and six unchanged sets. Run066 confirmed Delete, then used the actual Undo delete control and retained complete before/after native exports. Raw UI input arrays have different lengths because the detail disclosure closes after Undo; complete native business comparison is authoritative and retained separately, with no trimming.

## Final transport collection incident

Two transport failures occurred before the combined new-work log/note command reached the runner. Task/process inspection showed no job or controller run for that action. The work then continued as smaller native UI actions in runs067–069; no workout or record was recreated. All six intended native log actions and the full1413-character note are retained. The lost functions cell containing run042 was recovered from the existing run file and original process, which was drained through cursor1060.
