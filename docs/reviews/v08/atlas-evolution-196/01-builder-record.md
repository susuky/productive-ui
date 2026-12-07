# Atlas evolution 196 — scoped builder record

## Frozen inputs and candidate

The matched baseline is the actual KTQI frontend copied on 2026-12-07 at 13:29 UTC: `index-KTQI4bNM.js`, root stylesheet `index-JJgYWSqE.css`. The candidate is a separate thin frontend. All web source and 111 package source files are fixed local copies; installed dependencies, backend source, build helpers and large exercise media are shared read-only.

The four changed product files are:

- `apps/web/src/pages/Training.tsx`
- `apps/web/src/pages/PlanEditor.css`
- `apps/web/src/components/BackupBundles.tsx`
- `apps/web/src/lib/offline-backup.ts`

Full original preimages are under `.artifacts/atlas-evolution-196/preimages/`. The complete patch and changed-source manifest are beside this record. The first candidate was `index-ClpnW6Pe.js`. The current candidate is `index-cyNxY3tW.js`; the root stylesheet is unchanged because the plan editor stylesheet is a lazy-loaded asset.

## Product changes

**Completed-workout attachments:** the existing completed-session menu now says “More” / “更多”, with accessible name “More actions” / “更多操作”. Its existing panel retains “Workout images and videos” and the existing reuse commands. The command stays in the same footprint; no permanent secondary row was added.

**Long notes:** the native plan-note textarea grows with its content, bounded by the editor's visible height. This preserves its native browser editing history and the existing draft/save path. At ordinary desktop and phone sizes, the same complete 6,779-character input occupies 460.8px at 1440×960, 405.1px at 390×844, and 355.2px at 320×740. The baseline was 112px in all three. The modal uses its existing visual-viewport height variable. A separate cap applies only at width ≥600px and height ≤600px, preserving the narrow-phone working area while keeping the native-200% wide/short editor's actions inside the dialog.

**Pending-work native backup:** the web Create backup command goes directly to the existing complete native exporter. That exporter already merges current complete repository rows, plan forms and local media with the cached native source snapshot. It prepares the existing snapshot only when its cache is absent or out of date. A queued operation no longer has to receive a server acknowledgement before its local data can be exported. The existing native-bridge/server backup route retains its behavior.

The changes introduce no export format, table, dependency or digest mechanism. The previous OPFS byte-lifetime repair is retained verbatim.

## Matched corpus and native entry

The regression input is the complete **185 reconnected output**, with its explicit rep-6→5 correction and London display preferences:

`evidence/v08/atlas-evolution-185/exports/final-019-reconnected-full-training-atlas-ea9bb5dc-ab0a-4eb3-86c5-2acff226e3aa.atlas`

It contains 86 native records and two original PNGs. Its pending program draft is compared with all 83 original native controls in `final-020-reconnected-full-draft-all-draft-fields.json`.

The note body is the unchanged 189 original corpus: 6,748 characters plus its 31-character revision suffix. It was entered through the native plan form reached from Save as template, preserving the separate original program draft. Keyboard Undo returned the complete 6,748-character body, Redo returned all 6,779 characters, and the first Save and reload retained the complete body.

Each account and backend database is private to196. Only ports24410–24413 are used. Actual Atlas source, Git, databases, configuration and services are read-only throughout.

## Observed baseline and corrected behavior

The baseline completed-session action showed “Reuse” while its panel also contained the attachment action. The candidate's “More” name describes the panel's actual scope; native menu and attachment entry were opened at desktop,390 and320 widths.

In the baseline, a real queued note was saved with its private server stopped. The browser reported online while network calls failed. Create backup displayed “Finish syncing and resolve conflicts before creating a backup.” The complete original queue and failure screenshot are retained. Switching that same browser to explicit offline allowed its existing native local exporter to produce a full backup.

The candidate completed both the server-unreachable/online-flag export and the genuine cold-offline export. Its cold source contains 90 records, three original-media payloads and three queued operations. The complete before/after outbox arrays are retained and compared.

## Native200 and text scaling

Browser zoom was changed through Chrome's own Appearance settings in the same browser context, without viewport resizing after selecting200%. Measurements were inner720×480, DPR2 and a16px root font. Independent text scaling doubled descendant text while retaining a16px root; the plan note was32px at390 width.

The first candidate exposed a concrete wide/short layout failure: the enlarged textarea pushed all three action centers outside the dialog's visible area under native200%. That candidate, screenshots and measurements are retained. The current candidate's native200 action centers all hit their intended buttons. Keyboard Tab reached Close, Discard draft and Create template, with each full48px button inside modal y20…460; Create template was y410.37…458.37. Enter performed the first Save, and the full note survived reload.

At320×568, the complete note was reopened, Close was measured inside the dialog and actually clicked. Further touch-context and native-capture evidence is recorded separately as it completes.

## Preserved failures and continuation

1. Initial typecheck exited2 because the thin operational tree lacked the two MCP source imports used by an existing build script. The read-only apps/mcp link fixed this setup issue; typecheck-02 exited0. Both logs remain.
2. The first baseline workflow completed all UI, Undo/Redo and Save checks, then its10-second graceful runtime stop timed out while Chrome retained an open connection. Closing that owned Chrome allowed the private runtime to exit0. The original timeout and closure remain; the queued-backup baseline continued from the same profile.
3. The first candidate's native200 footer clipping is retained and was corrected by the width-scoped short-window rule.
4. The first independent mobile offline restore attempt selected the complete90-record/3-media native file, then displayed a connection failure. The browser was already offline in about:blank before navigation. Its exact screenshot, UI state and network-continuity diagnosis remain. The profile was not reset.
5. Playwright's native200 screenshot rendering disagreed with the live coordinate record. Original images remain; a direct CDP capture with before/after layout metrics is the next visual check. No image is cropped or redrawn.

## Remaining evidence

Finish the same independent restore profile, complete the90-record native roundtrip, compare all original media bytes and the83 draft controls, reconnect and save the restored draft, inspect native200 capture, then freeze the exact changed source and close/clean only owned disposable state. No new score is assigned.
