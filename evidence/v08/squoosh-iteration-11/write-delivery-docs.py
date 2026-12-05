from pathlib import Path
import json, datetime
ROOT=Path('/home/nvidia/ping/productive-ui')
I11=ROOT/'docs/studies/squoosh/v08/iteration-11'
R3=ROOT/'docs/studies/editable-diagram/refinement-3'
SE=ROOT/'evidence/v08/squoosh-iteration-11'
DE=ROOT/'evidence/v08/editable-diagram-refinement-3'
now=datetime.datetime.now(datetime.timezone.utc).isoformat()
docs={}
docs[I11/'TASK.md']="""# Squoosh iteration 11 — text growth and visible controls

## Request

Refine frozen iteration 10 after a cold review found clipped controls under true 200% text enlargement and a nearly invisible Close icon on the Light background. Deliver a separate candidate with source changes, a fixed preview, actual downloads, matched evidence, and preserved failures.

## User task

Use a personal image, select format, quality and dimensions, inspect the comparison, keep the selected view and camera while opening and closing Edit, and download the result. Complete everyday compression on desktop, 390 px mobile, 320 px mobile, and a short viewport.

## Acceptance

- Snapshot all computed font sizes before mutation, including the root, then apply each original absolute px size times two. Use no page zoom.
- Record required input, select, download, View options, open menu and Close bounds, clipping, hit samples and actual operation.
- Preserve format, dimensions, quality, divider, view toggles, zoom and pan across Edit collapse/reopen.
- Decode actual downloads; check format, dimensions, alpha and bytes.
- Preserve failed prototypes and probe corrections.
- Keep the frozen product available and assign no new review score.

This is feedback-informed refinement. The frozen 94/100 verdict remains in [first-verdict.md](../../../../reviews/v08/mature-and-diagram-cold-15/first-verdict.md). Original delivery, later refinements and this replay are distinguished in [final-review.md](../../../../reviews/v08/mature-and-diagram-cold-15/final-review.md).
"""
docs[I11/'README.md']="""# Squoosh iteration 11

[繁體中文](README.zh-TW.md)

**Candidate:** http://127.0.0.1:5944/  
**Frozen iteration 10:** http://127.0.0.1:5934/

This candidate fixes clipping at true 200% text size and makes Close visible on the Light background. Six CSS files change; the actual compression and state-continuity tasks passed.

## Changes

| Observed problem | Change |
| --- | --- |
| Enlarged intrinsic content extends outside the mobile workspace while document overflow is zero. | Constrain grid/flex children and selects; allow fields to reflow with text growth. |
| Zoom, View options and download lose visible width. | Allow mobile controls to grow vertically, bound the view menu to the viewport, and wrap result details. |
| The white Close X blends into the Light checkerboard. | Use an opaque dark background and visible border on its existing target. |
| A short-window prototype's sticky Edit title covers the format select. | Use a non-sticky title in the short, text-expanded options layout. |
| A desktop prototype clips 100% and Lanczos3. | Give desktop zoom intrinsic width and let the expanded method row use the available column. |

[source/](source/) retains the six full CSS overlays at their original paths. [source.patch](source.patch) compares them with the frozen iteration 10 checkout. Codec logic, readiness logic and state handling did not change.

## Actual results

| Task | Result |
| --- | --- |
| Personal 1800 × 1200 skyline → 900 × 600 WebP, quality 65, effort 4 | Actual download: **48,004 bytes**, decoded as 900 × 600 WebP. |
| Transparent graphic → 360 × 270 WebP, quality 65 | Each mobile viewport downloaded **3,862 bytes**, RGBA; corner alpha 0. |
| The same graphic → Browser PNG | Each mobile viewport downloaded **17,648 bytes**, 360 × 270 RGBA; corner alpha 0. |
| Manual 100%, pan, 35% divider, Pixelated and Light; collapse/reopen Edit | Controls and both camera records were exactly equal before and after. |
| Desktop 2× method and resting zoom | Lanczos3 complete at 28.8 px; 100% button 156 × 41.39 px, scrollHeight = clientHeight. |
| Final desktop page errors | None. |

Evidence: [desktop-final-results.json](../../../../../evidence/v08/squoosh-iteration-11/desktop-final-results.json), [actual desktop WebP](../../../../../evidence/v08/squoosh-iteration-11/after-desktop-900x600-q65.webp), and [desktop zoom record](../../../../../evidence/v08/squoosh-iteration-11/desktop-zoom-final.json).

### True 2× text and required controls

The probe snapshots computed font sizes on every current element, including html, before changing any size. Each gets its original absolute px value times two. After format changes create new elements, original recorded inline styles are restored, the current DOM is snapshotted, and the same method is applied again. No page zoom is used. Root text grows 12→24 px, quality 16→32 px, format 14.4→28.8 px and Edit 16.8→33.6 px.

The measurement records full bounds, clipped visible bounds and 25 elementFromPoint samples inside the visible rectangle. A clipped baseline control can still score 25/25 within its remaining visible portion; its geometry shows the lost width. Inputs and selects are measured before and after scrolling into view. The format is actually tapped, focus checked, then changed. Actual downloads, menu options and Close follow.

| 2× text state | Width: full / visible width | Format: full / visible width | Download: full / visible width | View options: full / visible width |
| --- | ---: | ---: | ---: | ---: |
| Iteration 10, 390 × 844 | 262.84 / 251.84 px | 370 / 359 px | 44 / 23 px | 44 / 10 px |
| Iteration 11, 390 × 844 | 336 / 336 px | 336 / 336 px | 44 / 44 px | 44 / 44 px |
| Iteration 11, 320 × 568 | 266 / 266 px | 266 / 266 px | 44 / 44 px | 44 / 44 px |
| Iteration 11, 390 × 480 | 280.31 / 280.31 px | 350 / 350 px | 44 / 44 px | 44 / 44 px |

Every candidate control and open menu action reached 25/25 hit samples at its operated position. Format taps focused the select in all three mobile cases. Both downloads completed; Close returned to upload. Raw records retain 0.14–0.31 px edge differences in three dimension-input heights, within the helper's 0.5 px geometry tolerance. Text and actual operation stayed visible and usable.

- [Complete control matrix](../../../../../evidence/v08/squoosh-iteration-11/required-control-matrix.json)
- [390 × 844](../../../../../evidence/v08/squoosh-iteration-11/after-390x844-results.json)
- [320 × 568](../../../../../evidence/v08/squoosh-iteration-11/after-320x568-results.json)
- [390 × 480](../../../../../evidence/v08/squoosh-iteration-11/after-390x480-results.json)

### Matched evidence

| View | Frozen iteration 10 | Candidate iteration 11 |
| --- | --- | --- |
| 390 × 844, 2× opening state | [Before](../../../../../evidence/v08/squoosh-iteration-11/before-390x844-2x-start.png) | [After](../../../../../evidence/v08/squoosh-iteration-11/after-390x844-2x-start.png) |
| Same viewport, open menu | [Before](../../../../../evidence/v08/squoosh-iteration-11/before-390x844-2x-menu.png) | [After](../../../../../evidence/v08/squoosh-iteration-11/after-390x844-2x-menu.png) |
| Same viewport, Light | [Before](../../../../../evidence/v08/squoosh-iteration-11/before-390x844-2x-light.png) | [After](../../../../../evidence/v08/squoosh-iteration-11/after-390x844-2x-light.png) |
| Candidate Edit continuity | [Before collapse](../../../../../evidence/v08/squoosh-iteration-11/after-desktop-continuity-before.jpg) | [After reopen](../../../../../evidence/v08/squoosh-iteration-11/after-desktop-continuity-after.jpg) |

The matched mobile run uses the same graphic, settings, viewport, font method and sequence. [matched-mobile.py](../../../../../evidence/v08/squoosh-iteration-11/matched-mobile.py) retains the replay.

## Preserved failures

The short-window prototype had a geometrically complete format select with **5/25 reachable samples** beneath the enlarged sticky title. Its [screenshot](../../../../../evidence/v08/squoosh-iteration-11/prototypes/short-sticky-header/after-390x480-2x-format.png), [results](../../../../../evidence/v08/squoosh-iteration-11/prototypes/short-sticky-header/after-390x480-results.json) and CSS are retained. Final short-window operation reached 25/25 and changed format.

The desktop prototype's 84 × 39 px zoom had 71 px scrollHeight against 37 px clientHeight. Its [screenshot](../../../../../evidence/v08/squoosh-iteration-11/prototypes/desktop-text/desktop-small-image-2x.jpg) and [final screenshot](../../../../../evidence/v08/squoosh-iteration-11/after-desktop-small-image-2x.jpg) show the correction.

[provenance.json](provenance.json) records incorrect probe assumptions about the PNG accessible label and the short layout's active select, the observed service-worker update toast during development, and the corrected fresh-context replays. A delivery-worker logger collision occurred after product verification and server-log handoff; it is retained separately.

## Build and serve

From the repository root:

    python3 docs/studies/squoosh/v08/iteration-11/prepare-candidate.py
    python3 docs/studies/squoosh/v08/iteration-11/serve.py evidence/v08/squoosh-iteration-11/runtime/build --port 5944

The helper copies the frozen base at .artifacts/v08/squoosh-iteration-10-after into a fresh runtime and applies the six overlays. Use --base PATH for another copy of that checkout, and --runtime PATH for a fresh destination. Existing base dependencies are symlinked; otherwise npm ci runs. The active preview already has a built runtime.

[build.txt](build.txt) records the final successful npm run build. Both helper and server passed Python compilation. Ongoing requests go to ignored runtime/server-live.log; the completed [server.log](../../../../../evidence/v08/squoosh-iteration-11/server.log) is retained.

## Status

**Ready for a fresh independent review.** This is feedback-informed refinement. The iteration 10 verdict stays frozen at **94/100**; this implementation round assigns no new score. [verification.json](verification.json) indexes the operated scope and [provenance.json](provenance.json) records its origin and limits.
"""
docs[I11/'README.zh-TW.md']="""# Squoosh iteration 11

[English](README.md)

**候選：** http://127.0.0.1:5944/  
**凍結的 iteration 10：** http://127.0.0.1:5934/

本候選修正真正 2 倍文字時的控制裁切，以及 Light 下不易辨認的 Close。六個 CSS 檔調整排版，保留此次實際操作的格式、尺寸、品質、比較位置與檢視狀態。

## 實際結果

| 操作 | 結果 |
| --- | --- |
| 自備 1800 × 1200 圖片，輸出 900 × 600 WebP，品質 65、effort 4 | 實際下載 48,004 bytes，成功解碼。 |
| 透明圖輸出 360 × 270 WebP，品質 65 | 三種手機視窗均下載 3,862 bytes，保留透明度。 |
| 改成 Browser PNG | 三種手機視窗均下載 17,648 bytes，尺寸與透明度正確。 |
| 100%、平移、35% 比較、Pixelated 與 Light；收合再開啟 Edit | 控制與兩側相機資料完全相同。 |
| 桌面 2 倍文字 | Lanczos3 與 100% 完整顯示，最終重播無 page error。 |

手機涵蓋 390 × 844、320 × 568、390 × 480。先 snapshot 所有 computed font size，包含 html，再設定各自原值 ×2 的絕對 px；格式改變後重新處理目前 DOM，沒有全頁縮放。

最終欄位、格式、下載、View options、展開選項和 Close，在實際操作位置均為 25/25 命中點。格式實際點擊取得焦點，兩種下載完成，Close 回到上傳頁。三筆欄位高度保留 0.14–0.31 px 邊緣差值。

- [控制矩陣](../../../../../evidence/v08/squoosh-iteration-11/required-control-matrix.json)
- [桌面保留工作與下載](../../../../../evidence/v08/squoosh-iteration-11/desktop-final-results.json)
- [390 × 844](../../../../../evidence/v08/squoosh-iteration-11/after-390x844-results.json)
- [320 × 568](../../../../../evidence/v08/squoosh-iteration-11/after-320x568-results.json)
- [390 × 480](../../../../../evidence/v08/squoosh-iteration-11/after-390x480-results.json)

短視窗原型曾讓 sticky Edit 蓋住格式選單：幾何完整但只有 5/25 命中點。最終版改為隨內容捲動，恢復 25/25 並完成切換。桌面原型的 100% 與 Lanczos3 裁切亦已修正；所有失敗與修正證據保留。

| 比較 | Before | After |
| --- | --- | --- |
| 390 × 844，2 倍文字 | [凍結版](../../../../../evidence/v08/squoosh-iteration-11/before-390x844-2x-start.png) | [候選](../../../../../evidence/v08/squoosh-iteration-11/after-390x844-2x-start.png) |
| View options | [凍結版](../../../../../evidence/v08/squoosh-iteration-11/before-390x844-2x-menu.png) | [候選](../../../../../evidence/v08/squoosh-iteration-11/after-390x844-2x-menu.png) |
| Light 與 Close | [凍結版](../../../../../evidence/v08/squoosh-iteration-11/before-390x844-2x-light.png) | [候選](../../../../../evidence/v08/squoosh-iteration-11/after-390x844-2x-light.png) |

[source.patch](source.patch) 對照凍結來源；[source/](source/) 保留六個 CSS overlay。重建步驟見 [English README](README.md#build-and-serve)，建置輸出見 [build.txt](build.txt)。後續請求寫入 ignored runtime，本輪 server log 已停止追加。

原始 94/100 保持凍結，候選交由新 reviewer 評估。[provenance.json](provenance.json) 與 [verification.json](verification.json) 記錄來源及實測範圍。
"""
docs[R3/'TASK.md']="""# Editable diagram refinement 3 — repeated services and native handoff

## Request

Refine frozen refinement 2 after the cold review found that repeated service boxes needed clearer shared identity and the Excalidraw download needed a visible next step into the real editor. Preserve refinement 2 and the first verdict.

## User task

Understand document upload, parsing, indexing and source-based answers. Download a diagram for a README. Open its actual native file in official Excalidraw, change text, move a connected component, save and reopen for later maintenance.

## Acceptance

- Explain repeated API, web app and index identity in the existing composition.
- Keep the existing header entry compact; add no permanent instructional row.
- Operate actual native download and official-editor access.
- Operate desktop, 390 px, 320 px, short viewport and true absolute 2× text.
- Embed actual SVG downloads at 680 px for matched README comparison.
- Complete a real native save/reopen with edits and preserved connections.
- Assign no new score.

This is feedback-informed refinement. The frozen 96/100 verdict remains in [first-verdict.md](../../../reviews/v08/mature-and-diagram-cold-15/first-verdict.md). Original delivery and subsequent refinements are distinguished in [final-review.md](../../../reviews/v08/mature-and-diagram-cold-15/final-review.md).
"""
docs[R3/'README.md']="""# Editable document-reader diagram — refinement 3

[繁體中文](README.zh-TW.md)

**Candidate:** http://127.0.0.1:5840/studies/editable-diagram/refinement-3/output/  
**Frozen refinement 2:** http://127.0.0.1:5840/studies/editable-diagram/refinement-2/output/

This candidate identifies repeated service instances and provides a compact route from native download to official Excalidraw. Its SVG, native file, responsive page and real editor save/reopen were operated.

## Changes

The existing second-section heading reads **“02   Ask & cite · same API, web app & index”**. The explanation travels with the exported diagram. The Requests edge into the ingestion API now belongs to Upload; selecting Ask fades it with the ingestion API.

The existing **Excalidraw** header entry opens a native details menu containing **Download file** and **Open editor ↗**. The latter opens https://excalidraw.com/ in a new tab. Escape closes the menu and returns focus; clicking outside closes it. Enlarged text wraps within the viewport.

The diagram retains **79 native elements, 14 node instances, 14 arrows and 14 bound arrow labels**. [source.patch](source.patch) records the two source changes and the measured heading width, 507.25390625 px at 26 px Arial before the existing 0.65 native scale. The existing composition remains in use.

## Download and maintain

- [SVG for a README](output/document-reader.svg)
- [Editable Excalidraw file](output/document-reader.excalidraw)
- [Architecture data](output/architecture.json)
- [Preview](output/index.html)

Use the Excalidraw menu to download and open the editor. In the official editor, open the file, edit, then save a native file for the next session.

Verification used that actual download and the official file-picker and Save to file workflow. **Worker → PDF extractor** was edited through the native text UI. **Google** was dragged **80 px right and 20 px up**, with grouped labels and attached authentication connection. The saved file was reopened in a fresh browser context.

| Artifact | Actual result |
| --- | --- |
| SVG download | **19,336 bytes**, 1000 × 1180 |
| Native download | **77,682 bytes**, 79 elements |
| Actual edited Save to file download | **85,054 bytes**, 79 elements |
| Fresh-context reopen | New text, moved Google group and connections preserved |

The official editor normalized legacy binding fields during import/save. [native-roundtrip-changes.json](../../../../evidence/v08/editable-diagram-refinement-3/native-roundtrip-changes.json) retains element-level changes.

| Native step | Evidence |
| --- | --- |
| Header handoff | [Both actions](../../../../evidence/v08/editable-diagram-refinement-3/handoff-download-then-editor.png) |
| Open actual native download | [Imported](../../../../evidence/v08/editable-diagram-refinement-3/native-imported.png) |
| Change text and move component | [Edited](../../../../evidence/v08/editable-diagram-refinement-3/native-edited.png) |
| Save and fresh-context reopen | [Reopened](../../../../evidence/v08/editable-diagram-refinement-3/native-reopened.png) |
| Saved editable artifact | [native-edited.excalidraw](../../../../evidence/v08/editable-diagram-refinement-3/native-edited.excalidraw) |

## README and responsive evidence

Actual SVG downloads were embedded by relative image links at **680 px**, in matched **900 × 1100** browser viewports. Both loaded with natural width 1000 px.

| Frozen refinement 2 | Candidate refinement 3 |
| --- | --- |
| [README before](../../../../evidence/v08/editable-diagram-refinement-3/readme-680-before.png) | [README after](../../../../evidence/v08/editable-diagram-refinement-3/readme-680-after.png) |

The Ask state is recorded in [desktop-ask.png](../../../../evidence/v08/editable-diagram-refinement-3/desktop-ask.png).

The page was operated at **390 × 844, 320 × 568 and 390 × 480**, normally and with true 2× text. All current computed font sizes, including html, were snapshotted before mutation, then each original absolute px value was doubled. No page zoom was used.

At 2×, the summary measured **163.72 × 57 px**, and each menu link **207.66 × 63 px**. All had 25/25 reachable samples and no horizontal document overflow. Each mobile case actually downloaded SVG and native. The 320 px case also followed Open editor to the official site.

Desktop keyboard operation completed: Enter opens; the first and second Tab reach Download file and Open editor; Escape closes and restores summary focus; outside click closes. [keyboard-results.json](../../../../evidence/v08/editable-diagram-refinement-3/keyboard-results.json) records this.

Mobile records: [390 × 844](../../../../evidence/v08/editable-diagram-refinement-3/390x844-results.json), [320 × 568](../../../../evidence/v08/editable-diagram-refinement-3/320x568-results.json), [390 × 480](../../../../evidence/v08/editable-diagram-refinement-3/390x480-results.json).

## Rebuild

From the repository root:

    python3 docs/studies/editable-diagram/refinement-3/source/build-diagram.py

The generator reads [composition.py](source/composition.py) and [native-text-metrics.json](output/native-text-metrics.json), then writes the static preview, SVG, native file and architecture data. No layout engine was added.

Python compilation and the preview JavaScript's node --check passed. [syntax-and-health.json](../../../../evidence/v08/editable-diagram-refinement-3/syntax-and-health.json) records these checks and HTTP responses.

## Status

**Ready for a fresh independent review.** This feedback-informed candidate receives no new score. Refinement 2 stays frozen at **96/100**, with a positive world-class judgment for the operated architecture explanation, README and native maintenance scope.

[provenance.json](provenance.json) records origin and official-editor operation; [verification.json](verification.json) indexes completed tasks.
"""
docs[R3/'README.zh-TW.md']="""# 文件讀取系統架構圖 — refinement 3

[English](README.md)

**候選：** http://127.0.0.1:5840/studies/editable-diagram/refinement-3/output/  
**凍結的 refinement 2：** http://127.0.0.1:5840/studies/editable-diagram/refinement-2/output/

第二段既有標題加入 **same API, web app & index**，說明重複繪製的是同一組服務。Ask 路徑會與 ingestion API 一起淡化 Requests 箭頭。

原有 Excalidraw 入口改為選單，提供 **Download file** 與 **Open editor ↗**。Escape 關閉並還回焦點，點擊外部也能關閉；沒有新增永久教學列。79 個 native 元素、14 個節點實例、14 條箭頭與 14 個綁定標籤保留。

## 真正原生保存與重開

從候選 UI 下載並開啟官方 https://excalidraw.com/，透過官方檔案選擇器匯入後：

1. Worker 改為 **PDF extractor**。
2. Google 向右 80 px、向上 20 px；群組文字跟著移動，箭頭保持連接。
3. 官方 Save to file 下載，再用新的瀏覽器工作階段開啟。

| 檔案 | 結果 |
| --- | --- |
| SVG | 19,336 bytes，1000 × 1180 |
| Native 下載 | 77,682 bytes，79 個元素 |
| 編輯後保存檔 | 85,054 bytes，79 個元素 |
| 重新開啟 | 改字、位置與連線保留 |

- [SVG](output/document-reader.svg)
- [原生檔](output/document-reader.excalidraw)
- [實際保存檔](../../../../evidence/v08/editable-diagram-refinement-3/native-edited.excalidraw)
- [重開截圖](../../../../evidence/v08/editable-diagram-refinement-3/native-reopened.png)
- [逐元素變化](../../../../evidence/v08/editable-diagram-refinement-3/native-roundtrip-changes.json)

實際下載 SVG 以相對路徑嵌入 680 px README；[Before](../../../../evidence/v08/editable-diagram-refinement-3/readme-680-before.png) 與 [After](../../../../evidence/v08/editable-diagram-refinement-3/readme-680-after.png) 使用相同視窗。

390 × 844、320 × 568、390 × 480 均完成正常與真正 2 倍文字操作。先記錄所有 computed font size，再各自設定原值 ×2 的絕對 px。入口為 163.72 × 57 px，選單連結各為 207.66 × 63 px，均 25/25 命中點且無水平溢位。三種尺寸都下載 SVG 與 native，320 px 另完成官方編輯器交接。

桌面亦完成 Enter、Tab、Escape 焦點返回與點擊外部關閉。[鍵盤紀錄](../../../../evidence/v08/editable-diagram-refinement-3/keyboard-results.json) 保留結果。

## 來源與重建

[source.patch](source.patch) 記錄對 refinement 2 的修改。於 repo 根目錄執行：

    python3 docs/studies/editable-diagram/refinement-3/source/build-diagram.py

原有 composition 與文字尺寸資料產出所有靜態交付；Python 與 JavaScript 語法檢查通過。原始 96/100 及已操作範圍內世界級判斷保持凍結，本候選交由新 reviewer 評估。[provenance.json](provenance.json) 與 [verification.json](verification.json) 記錄來源及範圍。
"""
for path,content in docs.items():
    path.write_text(content)
    print('WROTE',str(path.relative_to(ROOT)))

mobile=json.loads((SE/'required-control-matrix.json').read_text())
desktop=json.loads((SE/'desktop-final-results.json').read_text())
server=json.loads((SE/'server-handoff.json').read_text())
syntax=json.loads((DE/'syntax-and-health.json').read_text())
sprov={
 'candidate':'Squoosh iteration11','status':'ready for independent review','written_at_utc':now,
 'base':'.artifacts/v08/squoosh-iteration-10-after','base_preview':'http://127.0.0.1:5934/',
 'candidate_preview':'http://127.0.0.1:5944/','frozen_base_score':94,'new_score':None,
 'origin':'Parent-authorized feedback refinement after Phase1 and Phase2 judgments froze.',
 'implementation':'Six CSS overlays; source.patch against frozen iteration10. No codec, readiness or state-logic change.',
 'source_files':[str(p.relative_to(I11/'source')) for p in (I11/'source').rglob('*') if p.is_file()],
 'fixtures':['evidence/v08/mature-and-diagram-cold-15/taipei-evening-original.png','evidence/v08/mature-and-diagram-cold-15/graphic-alpha.png'],
 'fixture_origin':'Reviewer-owned/generated personal inputs uploaded through the normal UI.',
 'text_method':mobile['after-320x568']['font_method'],
 'dynamic_text_method':mobile['after-320x568']['dynamic_font_method'],
 'measurement':'Full and clipped bounds; 5x5 elementFromPoint samples inside the visible rectangle. Inputs/select measured before and after scroll_into_view_if_needed, followed by actual taps and downloads.',
 'precision':'Raw heights retain 0.14–0.31 px edge clipping; helper geometry tolerance is 0.5 px.',
 'actual_operations':['Desktop format, quality, resize and download','100 percent zoom, pan, 35 percent divider, Pixelated and Light','Edit collapse/reopen','390x844, 320x568 and 390x480 normal and true 2x text','Actual WebP and PNG downloads decoded with Pillow'],
 'not_replayed':['Rapid stale-download race','Corrupt-file recovery'],
 'failures_preserved':[
  {'type':'prototype','issue':'Short sticky title covered format select: 5/25 hit samples','evidence':'evidence/v08/squoosh-iteration-11/prototypes/short-sticky-header/','fix':'Non-sticky title in short expanded-text layout; final select tapped and changed, 25/25.'},
  {'type':'prototype','issue':'Desktop enlarged 100% and Lanczos3 clipped','evidence':'evidence/v08/squoosh-iteration-11/prototypes/desktop-text/','fix':'Intrinsic zoom size and expanded method row.'},
  {'type':'probe','issue':'Expected Download PNG; actual label was Download Browser PNG','evidence':'evidence/v08/squoosh-iteration-11/probe-png-label-timeout.png','correction':'Use observed accessible name and repeat actual download.'},
  {'type':'probe','issue':'Short layout exposed one active format select','evidence':'evidence/v08/squoosh-iteration-11/probe-short-select-index-timeout.png','correction':'Use observed last active select.'},
  {'type':'development state','issue':'Older context displayed service-worker update toast during rebuild','evidence':'evidence/v08/squoosh-iteration-11/probe-serviceworker-upgrade-toast.png','correction':'Preserve state; final fixed-version replays use fresh contexts.'},
  {'type':'probe','issue':'Zoom input stayed an input after Enter/blur','correction':'Inspect resting 100% button using a small image whose initial fit is 100%.'},
  {'type':'harness','issue':'Original worker timed out','process_id':'a710ef1bb5784c1982fb9bcde09edd88','exit_code':-9,'final_cursor':441781},
  {'type':'harness','issue':'Delivery script reused global logger variable for a binary server log','process_id':'faac07a811fe48fc966e76dc30f70cfd','exit_code':1,'final_cursor':43967,'evidence':'evidence/v08/mature-and-diagram-cold-15/delivery-worker-error.json'}
 ],
 'server':server,'frozen_judgments_unchanged':True,
 'scope':'Original iteration10 files and server untouched by this implementation. Parent handles repo-wide gate and git.'
}
sverify={
 'candidate':'Squoosh iteration11','build':{'exit_code':0,'command':'npm run build','record':'docs/studies/squoosh/v08/iteration-11/build.txt'},
 'desktop':{'preserved':desktop['preserved'],'download':desktop['download'],'pageerrors':desktop['pageerrors'],'record':'evidence/v08/squoosh-iteration-11/desktop-final-results.json','zoom_record':'evidence/v08/squoosh-iteration-11/desktop-zoom-final.json'},
 'mobile':{case:{'downloads':v['downloads'],'format_tap_focused_select':v['format_tap_focused_select'],'light_pressed':v['light_pressed'],'pixelated_pressed':v['pixelated_pressed'],'close_returned_to_upload':v['close_returned_to_upload'],'all_operated_hit_samples_25_of_25':all(x['hitTest']['reachablePoints']==25 and x['hitTest']['sampleCount']==25 for x in v['controls'].values()),'record':'evidence/v08/squoosh-iteration-11/'+case+'-results.json'} for case,v in mobile.items() if case.startswith('after-')},
 'matched_baseline':'evidence/v08/squoosh-iteration-11/before-390x844-results.json',
 'matrix':'evidence/v08/squoosh-iteration-11/required-control-matrix.json',
 'syntax_record':'evidence/v08/editable-diagram-refinement-3/syntax-and-health.json','new_score':None
}
dprov={
 'candidate':'Editable diagram refinement3','status':'ready for independent review','written_at_utc':now,
 'base':'docs/studies/editable-diagram/refinement-2','frozen_base_score':96,'new_score':None,
 'preview':'http://127.0.0.1:5840/studies/editable-diagram/refinement-3/output/',
 'origin':'Parent-authorized feedback refinement after Phase1 and Phase2 judgments froze.',
 'implementation':['Repeated service identity in existing heading','Requests edge assigned to Upload','Native details menu in existing Excalidraw entry','Escape focus return and outside click dismissal','Measured heading width'],
 'official_reference':{'url':'https://excalidraw.com/','extent':'Actually opened from candidate; imported real downloaded native file, edited text, dragged Google, saved through official Save to file and reopened in fresh context.'},
 'browser':{'engine':'Chrome channel through Playwright','native_editor_flag':'--disable-blink-features=FileSystemAccessLocal','reason':'Use official standard file-picker/download route supported by the harness. No editor state injection.'},
 'native_operation':{'rename':'Worker to PDF extractor','component':'Google','dx':80,'dy':-20,'saved_elements':79,'fresh_context_reopen':True,'record':'evidence/v08/editable-diagram-refinement-3/native-roundtrip-changes.json'},
 'native_migration':'Official editor normalized legacy binding fields; element-level changes retained.',
 'readme':{'source':'Actual downloaded SVGs','width':680,'viewport':[900,1100],'before':'evidence/v08/editable-diagram-refinement-3/readme-680-before.png','after':'evidence/v08/editable-diagram-refinement-3/readme-680-after.png'},
 'text_method':'Snapshot every current computed font size including html, then set each original absolute px value times two. No page zoom.',
 'viewports':[[390,844],[320,568],[390,480]],
 'scope':'Only refinement3 and its root evidence changed. Refinement2 and original delivery preserved. No new score.'
}
scene=json.loads((DE/'document-reader.excalidraw').read_text())
saved=json.loads((DE/'native-edited.excalidraw').read_text())
dverify={
 'candidate':'Editable diagram refinement3',
 'actual_downloads':{'svg':{'bytes':(DE/'document-reader.svg').stat().st_size,'width':1000,'height':1180},'native':{'bytes':(DE/'document-reader.excalidraw').stat().st_size,'elements':len(scene['elements'])},'saved_native':{'bytes':(DE/'native-edited.excalidraw').stat().st_size,'elements':len(saved['elements'])}},
 'native':{'rename':'PDF extractor','google_delta':[80,-20],'fresh_reopen':True,'record':'evidence/v08/editable-diagram-refinement-3/native-roundtrip-changes.json'},
 'keyboard':json.loads((DE/'keyboard-results.json').read_text()),
 'mobile':['evidence/v08/editable-diagram-refinement-3/'+case+'-results.json' for case in ['390x844','320x568','390x480']],
 'readme':['evidence/v08/editable-diagram-refinement-3/readme-680-before.png','evidence/v08/editable-diagram-refinement-3/readme-680-after.png'],
 'syntax_and_health':syntax,'new_score':None
}
for path,data in [(I11/'provenance.json',sprov),(I11/'verification.json',sverify),(R3/'provenance.json',dprov),(R3/'verification.json',dverify)]:
    path.write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
    print('WROTE',str(path.relative_to(ROOT)))
error={
 'stage':'Candidate delivery after product verification and frozen review judgments',
 'process_id':'faac07a811fe48fc966e76dc30f70cfd','status':'failed','exit_code':1,'final_cursor':43967,
 'action':'Run finalize-source.py in the persistent worker',
 'error':"TypeError: a bytes-like object is required, not 'str'",
 'cause':'Script reused global log for binary server log; worker print wrapper wrote text to that binary handle.',
 'completed_before_error':['Standalone helper','Historical scripts preserved','Diagram source.patch','5944 moved to runtime/server-live.log','HTTP 200 and isolation headers'],
 'not_run_in_failed_command':['Keyboard check after finalize-source exec'],
 'correction':'Self-contained final-check.py completed keyboard and syntax checks with exit 0.',
 'product_changed_to_pass_probe':False,'shared_summary_or_other_worker_exposure':False,
 'additional_tool_error':'First attempted documentation write had a JavaScript template-literal syntax error; no remote write occurred. Reissued with safe literal content.'
}
(ROOT/'evidence/v08/mature-and-diagram-cold-15/delivery-worker-error.json').write_text(json.dumps(error,indent=2)+'\n')
print('DOCS_COMPLETE',now)
