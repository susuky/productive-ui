# Reproduce the sealed findings

Use the frozen URLs in inputs.json and retained native exports. Each import starts in an empty browser profile. Use product importers and native controls; keep source frozen.

## SW-01 — existing document behind actions

1. Open Stillwork at 1440x960.
2. Transfer > Import workspace; choose stillwork-workspace-complete-original.json and confirm.
3. Select the conversation beginning 夜間館藏修復.
4. Observe visible Reply and Link document actions; the existing document title is absent there.
5. Open Conversation actions (...); the existing document title 夜間館藏修復｜編集手順と記録 · archive procedure appears. Click it, then Conversation to return.

Evidence: stillwork-reply-draft-returned.png; stillwork-conversation2-actions.json; stillwork-complete-workspace-relation-return.json. Daily efficiency -2; relationships work.

## BK-01 — date/name collision

1. Open bookshop. Management (書目與資料) > choose bookshop-before-cold.json using the JSON input > 匯入並取代 > 完成.
2. Open 已預留. Resize cleanly to320x568, remove prior test stylesheet, wait for resize, then evaluate exact-text-scaling.js.
3. Scroll 林澄雨 / Claire Lin into view. Repeat from clean styling at390x480.
4. Date 2 / 20 overlaps the name. At320, date text spans x18..112; the name beginsx95. The date column is65px. The second row has the same defect.

Evidence: bookshop-clean-320-overlap-2x.png, bookshop-clean-390-overlap-2x.png, bookshop-overlap-text-bounds-320.json, matching font-baselines and metrics. Scaling checks have zero mismatches. Responsive access -4, major.

## BK-02 — customer/staff ownership

At normal text, open bookshop. Main navigation 已預留 exposes the reservation book and 已取書 actions; 管理 opens catalogue, import/export and settings. Read the main labels before opening either. Evidence: bookshop-initial-390.png; bookshop-two-reservations-reloaded.png; bookshop-management-open.json. Workflow -2, minor.

## PH-01 — opposite reference order

1. Open photography #inquiry in a blank context. 移轉 > 匯入草稿; use actual decoded EML attachment photography-eml-part-2.json.
2. Inquiry thumbnails are 手與土之間 then 巷口的日常. Raw references are [brand-hands, tainan-alley].
3. Return to portfolio, click 已收藏2. Display order is 巷口的日常 then 手與土之間.
4. Return to inquiry; save-order is unchanged.

Evidence: photography-reference-order-views.json (gallery_order, inquiry_order, exported_references), photography-favorite-visible-order.png, photography-inquiry-reference-order.png. Workflow -2; stored order survives transfer and cold offline.

The full command chronology supports replay. Use the attached exact stylesheet injector for final text checks; the initial driver bootstrap contains the retained preliminary weaker helper. No inline heights are changed.
