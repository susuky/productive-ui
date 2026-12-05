handoff=D/"handoff.md"
handoff.write_text(handoff.read_text().replace("—not just value equality",""))
for product,version in [("atlas",24),("kanso",23)]:
 folder=ROOT/f"docs/cases/products/{product}/v08/iteration-{version}"
 relative=Path(os.path.relpath(D,folder)).as_posix()
 meta=json.loads((folder/"release.json").read_text())
 if product=="atlas":
  matched={"longTitleDesktopCard":{"before":before["atlas_home"]["height"],"matchedCandidateAfter":after["atlas_home"]["height"]},"longTitleDesktopHeading":{"before":before["atlas_home"]["titleHeight"],"matchedCandidateAfter":after["atlas_home"]["titleHeight"]},"shortEmptyDraftCard":{"beforeApproximatePx":361,"finalAfterPx":next(x["card"]["height"] for x in home_checks if x["titleMode"]=="short" and x["viewport"]==[1440,900] and not x["font2"])}}
  summary="記完一組後，新增組留在原列；長標題首頁摘要保持比例。上次恢復讀數以原日期與「上次」呈現，今天尚未同步時仍可直接讀取已有數字。"
  table="| 同一尺寸的比較 | Before | After |\n|---|---:|---:|\n| 109 字長標題桌面卡 | 611px | 406px |\n| 同一標題區 | 299px | 94px |\n| 短空草稿卡，最後調整 | 約 361px | 287px |\n"
  feature="final-atlas-home-short-1440x900.png"
  details="原控制保留：SetLogger 收合列內的新增組、首次紀錄就緒才出現新手引導、離線回顧訊息、短同步狀態、統一動作名稱、完整標題既有編輯入口。最後首頁調整使用 previousRecovery 的日期與分數，並縮短短標題／無預覽動作的桌面卡片。"
 else:
  matched={"titleByViewport":[{"viewport":b["viewport"],"normalBefore":b["normal"]["height"],"normalAfter":n["normal"]["height"],"font2Before":b["font2"]["height"],"font2After":n["font2"]["height"]} for b,n in zip(before["kanso"],after["kanso"])]}
  summary="長標題可在原生欄位逐行讀完，正文與標題能同時工作。全文件選取、繼續入口、摘要與導覽字級、樹狀列實際點擊範圍都沿用原有位置改善。"
  table="| 原始 110 字標題，320×568 | Before | After |\n|---|---:|---:|\n| 正常字級的標題高度 | 350px | 59px |\n| 每個 HTMLElement 兩倍字級 | 1,400px | 119px |\n\n桌面展開按鈕由 18px 寬調為 24×32px；導覽與章節文字 11→12px。\n"
  feature="frozen-kanso-note-1440x900.png"
  details="完整標題保留在具原生內捲動的 textarea；短手機正文聚焦時保留標題。一次 Ctrl/Meta+A 選取目前完整文件。「繼續 →」在原特色標題旁；摘要 14px。導覽／章節 12px，整理按鈕使用正文色；展開、拖曳與更多操作的真實點擊區至少 24px，沿用原列。"
 meta["matchedMeasurements"]=matched
 meta["comparisonData"]="evidence/v08/daily-cold-23-followup/matched-before.json and matched-after.json"
 (folder/"release.json").write_text(json.dumps(meta,ensure_ascii=False,indent=2)+"\n")
 readme=f"# {'Training Atlas' if product=='atlas' else 'Kanso'} — iteration {version}\n\n{summary}\n\n{table}\n![最後候選畫面]({relative}/{feature})\n\n[Changes](changes.md) · [Release metadata](release.json) · [Isolated fixture](fixture-setup.md) · [精簡交接]({relative}/handoff.md) · [完整報告]({relative}/index.html) · [精確公開檔案清單]({relative}/public-manifest.json)\n\n長標題比較使用同一份原始資料與視窗；最後首頁與導覽調整另有定向檢查。完整原生閱讀、離線、下載／匯入、新工作階段與白板手勢證據都在報告中。\n"
 (folder/"README.md").write_text(readme)
 change=f"# Changes — iteration {version}\n\n{details}\n\n{table}\n[匹配量測資料]({relative}/files/matched-before.json) · [對照結果]({relative}/files/matched-after.json) · [完整標題可見圖序]({relative}/title-reading.html) · [Narrow patch]({relative}/files/patches/{product}.patch)\n\n## Files\n\n"+"\n".join("- "+x for x in changes[product])+f"\n\nBuild exit 0。{'Atlas npm run typecheck（根目錄 tsconfig.json）exit 0。' if product=='atlas' else 'Build 含 TypeScript 檢查。'}\n\n原始獨立評閱的 92／91 與採用判斷維持封存；本次是封存後建置追蹤。\n\n[README](README.md) · [Release metadata](release.json) · [精簡交接]({relative}/handoff.md)\n"
 (folder/"changes.md").write_text(change)
 old=folder/"implementation.md"
 if old.exists():old.unlink()
report_html=markdown.markdown((D/"report.md").read_text(),extensions=["tables","fenced_code"])
intro,separator,rest=report_html.partition("<h2>")
hero='<section class="gallery">'+''.join(f'<figure><a href="{fn}"><img src="{fn}" alt="{html.escape(label)}" loading="lazy"></a><figcaption>{html.escape(label)}</figcaption></figure>' for fn,label in [("final-atlas-home-short-1440x900.png","Atlas 24"),("frozen-kanso-note-1440x900.png","Kanso 23")])+'</section>'
(D/"index.html").write_text('<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Daily work follow-up — Atlas 24 / Kanso 23</title><style>'+style+'</style><body>'+intro+'<p><a href="handoff.md">精簡交接</a> · <a href="title-reading.html">完整標題圖序</a></p>'+hero+separator+rest+'</body></html>')
mirror_evidence();count=finalize_manifest()
print({"publicFilesBeforeCleanup":count,"handoff":str(D/"handoff.md"),"releaseMetadataReady":True})
shutdown()
print({"finalPublicFiles":len(json.loads((D/"public-manifest.json").read_text())["files"]),"cleanup":json.loads((E/"cleanup.json").read_text())})
