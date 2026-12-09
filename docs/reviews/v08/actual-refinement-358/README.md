# Training Atlas 358 — implementation and measured results

The completed candidate is in [after/REVIEWER-START.md](REVIEWER-START.md). The entry is neutral and selects inputs/final-workspace.atlas: the complete final 215 records, four attachments and five drafts. The original 183-record input remains at inputs/atlas-complete.atlas for the matched before/after benchmark. This report documents the build decisions and observed results.

## Results

| Task | Before | Completed candidate |
| --- | --- | --- |
| First login | Small generic wordmark above a conventional centered form | Condensed athletic wordmark, existing Atlas icon, lime brand band and aligned desktop credential controls |
| First visible draft value | 8/8 openings first displayed the saved 804-character note before the complete 1,315-character draft | 8/8 openings first displayed the complete 1,315-character draft |
| Draft over an empty saved note | Additional actual-work case | 3/3 openings first displayed all 1,218 characters |
| 320px workout toolbar | 99px high; More/Plan occupied another row | 51px high; More stays beside the existing controls, and Plan opens from its existing menu entry |
| Native transfer 1 | New runtime, new profile, new account; native export proved 0 records, 0 media, 0 drafts | 200 complete records, 4 media, 4 drafts restored and re-exported exactly |
| Work between transfers | First transfer complete | Another actual ten-set workout, complete 1,182-character saved note and 1,434-character draft |
| Native transfer 2 | Another new runtime, profile and account; native export again proved 0 | 215 complete records, 4 media, 5 drafts restored and re-exported exactly |

The original 183 records, three original attachments and three original drafts survive in the final 215-record export. Every original record value and draft-header value was compared, with the explicit account-owner UUID mapping recorded. Original media bytes were compared directly.

[Measured results](benchmark.json) · [Captured gallery](gallery.html) · [Source patch](product-source.patch) · [Portable instructions](PORTABLE.md)

## Two implemented compositions

Both compositions were actually built and rendered at 1440×900, 390×844 and 320×740. They use the same real login form, labels and handlers.

**Composition A** gives the brand a full-height forest panel on the left and places stacked credentials on the right. On phones, that panel moves above the form. Its sign-in button begins at y=610.14 at both phone widths.

**Composition B**, the selected candidate, uses a wide lime brand band above one aligned desktop row of Account, Password and Sign in. It adopts the condensed display type already used by the workout workspace and the existing Atlas mark. At phone widths the credentials stack beneath a compact wordmark. The final sign-in button starts at y=497.67, 112.47px earlier than composition A. At 320px the original button started at y=527.48 and was 44px high; the final button is 52px high.

The first B iteration retained desktop centering on mobile and placed the button at y=578.83 on the 320px screen. The final layout starts at the top on phones. That initial result, its source preimages and screenshots remain in the evidence. The choice changes composition, type hierarchy, form alignment and use of space.

The final real login was exercised with an invalid password, valid keyboard submission, language selection and visible focus. At 320px, keyboard Tab reaches Account → Password → Sign in in both text-enlargement modes. The focused button remains within the viewport after native focus scrolling. The final login audit reports no violations.

## Draft hydration: cause, change and observation

The session note form initially mounted its textarea from the saved session note while the existing asynchronous effect waited for pending training writes and read the retained draft. Disabling the mounted textarea left the stale value visible during that interval.

The change uses the existing readiness boundary: the native textarea mounts when hydration is ready, with the complete note as its initial value. During the actual read, the existing loading wording appears in a status element. The form reports its actual busy state. There is no fixed delay or additional saving step. The original native input, change handler and draft persistence remain in use.

The comparison used the same original 183-record native input and the same session on both builds. A read-only MutationObserver and animation-frame sampler recorded every changed textarea value and disabled state. Eight before openings all first exposed the 804-character saved text. The interval to the complete ready draft was 31.3–104.8ms. Ordinary Playwright inputValue reads happened late enough to return the complete draft in seven of those eight attempts; sampling the first visible value exposed the defect in all eight.

After the change, every first visible sample and every first inputValue read was the complete 1,315-character draft. A real newly created workout with an empty saved note then retained a 1,218-character draft; three first reads all returned it in full.

The first new note preserves its leading newline and complete bilingual text. Native undo/redo was tested with one keyboard text insertion and returned the exact original, edited, restored and re-edited values. An earlier per-character typing test assumed the phrase was one undo unit; Chrome grouped its final character separately. That result is retained alongside the qualified single-insertion test.

## 320px toolbar

The narrow layout already exposed Plan in the More menu. The duplicate direct Plan control is hidden at widths up to 400px, and the command bar stays on one row. Date, status, notes and More retain their original interactions. More and Notes remain 44px controls at 320px.

| Viewport | Toolbar before | Toolbar after |
| --- | ---: | ---: |
| 1440×900 | 65px | 65px |
| 390×844 | 51px | 51px |
| 320×740 | 99px | 51px |

The 320px working area gains 48px. A real touch operation opened More, then the existing Plan entry, and displayed the full workout plan. Escape closed the dialog and returned focus to More. The screenshots use the same original session and data.

## Actual browser and editing coverage

The runs used headful Chrome for Testing 159.0.8154.6 on owned Xvfb display :358, Node 24.15.0 and the supplied Playwright controller.

- Desktop, 390px and 320px captures include matched login and original workout states.
- The complete 1,315-character original draft was exercised at 320px in both root-included and descendants-only 200% text modes, using the unmodified supplied measurement helper.
- Native Chrome zoom used actual Ctrl+Plus keyboard shortcuts in the owned window. At 200%, innerWidth was 720, innerHeight 450, devicePixelRatio 2, visualViewport.scale 1 and CSS root zoom 1. The full note and focused Save notes button remained usable.
- Login was also operated at native Chrome 200%. Keyboard Tab reached the primary action.
- Ten-set work used actual field fills and select controls. The first set was logged with Enter on the real Log set button; the final set used touch.
- All eleven original session notes were opened and compared in full online and after the offline cold restart. All thirteen session notes were opened in full in the final account.
- The original plan draft was reopened through Plans → Open program → Add session. Its complete 1,049-character note, name and date matched.
- Three original attachments and the newly attached equipment diagram were opened at their original 1200×800 size and downloaded through the product UI. Their bytes matched before and after transfers.

The original three media are squat-setup-205.png (35,551 bytes), hotel-carry-route-avery.png (37,775 bytes) and bench-setup-avery.png (34,982 bytes). The first new workout attaches another actual copy of the bench diagram as its equipment reference, with a new media record and link.

## Two complete new workouts

The first workout, **Harbour morning — precise return · 358**, contains ten recorded sets:

| Exercise | Weight × reps and RPE |
| --- | --- |
| Bench press | 42.5×6 @7.5, 45×6 @8, 47.5×5 @8.5 |
| Incline dumbbell row | 20.5×10 @7, 20.5×10 @7.5, 20.5×9 @8 |
| Dumbbell shoulder press | 12.5×8 @7.5, 12.5×7 @8 |
| Face pull | 10.5×15 @7, 10.5×14 @7.5 |

It has a 1,218-character saved bilingual note and a retained draft. After the full cold shutdown, its first bench set was actually corrected offline to **43.5×6 @8**. The full draft received an offline continuation and now contains 1,769 characters.

After the first native transfer, **Harbour afternoon — measured technique · 358** was created and completed with ten more actual sets:

| Exercise | Weight × reps and RPE |
| --- | --- |
| Bench press | 40.5×8 @6.5, 40.5×8 @7, 40.5×7 @7.5 |
| Incline dumbbell row | 18.5×11 @6.5, 18.5×10 @7, 18.5×10 @7.5 |
| Dumbbell shoulder press | 10.5×10 @6.5, 10.5×9 @7 |
| Face pull | 9.5×16 @6.5, 9.5×15 @7 |

It has a complete 1,182-character saved bilingual note and 1,434-character retained draft. The previous 200 records and all earlier drafts remained exact while these 15 new records were added. Both workouts' twenty set values were read again through the final account's UI.

## Cold shutdown and native continuity

The first shutdown closed all four owned browser contexts, all owned servers and Xvfb. All 47 captured process IDs disappeared, assigned ports had no listeners and the display socket was absent.

The new browser used the preserved main profile and was configured offline before its first application navigation. Its only initial page was about:blank. The first navigation returned the app through its service worker while the server remained stopped. All original notes, all original drafts, original and new media, and the first new workout were read in full. A native offline export compared exactly with the 200-record pre-shutdown export.

The offline set correction and draft continuation were then exported through Data and settings. Two genuinely new runtime/profile/account combinations were created on separate ports. Each exported a native zero-record file before receiving any restore. Each imported through the visible native file-input and confirmation controls.

| Comparison | Complete records | Outcome |
| --- | ---: | --- |
| Original input → before restore/export | 183 | Exact |
| Original input → after restore/export | 183 | Exact |
| Existing before profile → updated app on same origin and runtime | 183 | Exact |
| New work → full cold restart/offline export | 200 | Exact |
| Transfer 1 input → fresh account restore/export | 200 | Exact |
| Previous 200 → second actual workout added | 200 retained +15 new | Every prior value exact |
| Transfer 2 input → fresh account restore/export | 215 | Exact |
| Final UI readback → final native export | 215 | Exact |
| Original input → final account | All original 183 | Exact; original drafts and original bytes retained |

Every exact comparison includes all nested JSON values, revisions and timestamps, the complete draft headers and every original media byte. Only the explicit one-to-one owner UUID replacement is applied. Individual comparisons record that mapping.

## Source, tools and reproducibility

The baseline contains all 1,456 regular source files from the supplied frozen 349 source, byte-for-byte unchanged. The candidate contains 1,457 regular source files. Six app paths differ: App.tsx, main.tsx, WorkoutForm.tsx, WorkoutForm.css, TrainingIdentity.css and the added login-entry.css. No source file was removed.

The sole design skill is the complete 60-file capture-precision-357/after snapshot. The owned skill copy and the three browser measurement helpers were copied exactly. The supplied source and full native 354 input are preserved. Formal Training Atlas and Kanso paths remain read only; builds, caches, data, media writes, browser profiles and runtime credentials use owned locations.

Vite builds use --configLoader native and owned output/cache paths. The TypeScript check exited 0. The final portable archive was extracted to a separate owned directory and rebuilt with its own included configuration; that build exited 0. Of the 355 rebuilt dist files, 354 matched byte-for-byte. The remaining service worker differed only in its existing build-time cache name; all subsequent bytes matched. The final neutral-entry update selects the 215-record input and leaves application source and dist unchanged. The standalone full_compare.py CLI was also executed successfully against the complete second-transfer files.

### Deliverables

- [Neutral candidate entry](REVIEWER-START.md)
- [Completed candidate archive](https://github.com/susuky/productive-ui/releases/download/verified-candidates-370/atlas-refinement-358-after.tar.gz)
- [Complete baseline archive](https://github.com/susuky/productive-ui/releases/download/verified-candidates-370/atlas-refinement-358-before.tar.gz)
- [Alternate composition archive](https://github.com/susuky/productive-ui/releases/download/verified-candidates-370/atlas-refinement-358-route-a.tar.gz)
- [Final 215-record native workspace](../../../../evidence/v08/actual-refinement-358/public-native-inputs/final-workspace.atlas)
- [Complete original 183-record input](../../../../evidence/v08/actual-refinement-358/public-native-inputs/atlas-complete.atlas)
- [Measured benchmark JSON](benchmark.json) and [collector](collect_benchmark.py)
- [Actual screenshot gallery](gallery.html) and [original screenshot paths](gallery-sources.json)
- [Exact source patch](product-source.patch)
- [Raw evidence](../../../../evidence/v08/actual-refinement-358/)

The unchanged 1.04GB static exercise-media collection uses the existing shared release described in PORTABLE.md. User-uploaded originals are inside the native inputs. Archive sizes and entry counts are in portable-archives.json.

## Retained first attempts and closure

The initial mobile composition, source preimages, hydration samples, per-character undo observation and all collector failures remain. Two note-opening collector failures followed the real Finish workout navigation back to history; subsequent actions used the actual route. One native-zoom collector called a browser-only audit in the Node context; it was corrected to evaluate in the page. The first installed-update collector stopped the old server and then encountered an undefined Python Path alias; its old offline export and 99px toolbar capture remain explicitly identified. The qualified update subsequently restarted the new app on the same existing profile/runtime, observed the 51px toolbar and preserved all 183 values.

These retained observations are in actions.jsonl, worker-events.jsonl, preimages/, installed-update-first-attempt-note.json and benchmark.json. The sealed earlier review remains untouched. This report supplies implementation evidence and contains no self-assigned review score.

All owned browsers, servers and the display were fully closed after the final readback. final-services-zero.json records the observed absence of captured PIDs, assigned listeners and the display socket. Worker closure and the final drained process result are recorded separately.

## 繁體中文交付摘要

完成版已修正登入視覺、草稿首次顯示與 320px 工具列。登入採用實際比較後選定的橫向品牌構圖；320px 的主要登入按鈕比另一構圖提前 112.47px 出現。原始草稿八次測試都先顯示完整內容，新的空白已存筆記案例三次也全部完整。320px 工具列由 99px 降至 51px，Plan 保留在既有 More 入口內。

實際新增兩場各十組訓練，保留小數重量、半階 RPE、完整雙語長文與未提交草稿，並加入器材原圖。完整關閉 47 個程序後，新的瀏覽器第一次導航直接離線成功；原始全部筆記、草稿與圖片仍可讀取，也完成離線更正與備份匯出。

兩次還原都先以全新 runtime、profile、account 的原生匯出證明 0 筆。第一次還原 200 筆後完成另一場真實操作的新工作，第二次還原 215 筆。完整 JSON、草稿標頭、原圖 bytes 均逐一比對一致，最初的 183 筆全部保留。中立入口、完整來源／dist／工具／設定、可攜封裝、原始失敗紀錄與清理證據均已交付。
