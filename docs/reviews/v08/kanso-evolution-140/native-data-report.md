# Native data and binary preservation

The exact source archive is evidence/v08/kanso-cold-135/native-export-a.zip. All native fields are compared recursively, array order is retained, and every ZIP entry is compared as raw bytes. Attachment storage filenames are recorded by native attachment ID; raw differences remain visible. No field normalization or exclusions are used.

Original native data: 10 notes, 5 notebooks including inbox, 7 links including the native child-page link, 19 aliases, 10 document binaries, 16 version binaries, and 2 original PNG attachments. All other native workspace fields are included in the recursive comparison. Final data has one additional version produced by the real online Save.

| Comparison | Raw manifest differences | Raw differing archive entries | Equal document binaries | Equal version binaries |
| --- | ---: | ---: | ---: | ---: |
| baseline-native-comparison | 4 | 6 | 10 | 16 |
| candidate-pristine-comparison | 4 | 6 | 10 | 16 |
| online-edit-comparison | 5 | 4 | 9 | 16 |
| offline-edit-comparison | 4 | 3 | 9 | 17 |
| fresh-native-roundtrip-comparison | 4 | 6 | 10 | 17 |
| final-original-native-comparison | 9 | 9 | 9 | 16 |

Import-only stages retain all document/version binaries. During the two authorized keyboard edits only the current main document changes. Final direct comparison retains all 9 other document binaries and all 16 original version binaries; the additional online version is retained through offline operation and fresh import. The offline ZIP and fresh reexport retain all 10 current documents and all 17 versions byte-for-byte. Both PNG bytes equal the full original fixtures after their native filename mappings.

The final 9 raw manifest differences are exactly: two attachment storage paths; export time; two edited paragraph text fields; main updated_at and list_updated_at; source origin; and one added native version. Other original IDs, fields, timestamps, notebook parents, note parent IDs, relation records and ordering are unchanged.

## baseline-native-comparison

Source: /home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-135/native-export-a.zip

Target: /home/nvidia/ping/productive-ui/evidence/v08/kanso-evolution-140/baseline-native-export.zip

### Complete raw manifest differences

```json
[
  {
    "path": "$.attachments[0].path",
    "kind": "changed",
    "a": "2e6d9d4e-edd7-444e-b43d-9f85e8dd19aa.png",
    "b": "fddfa052-2ead-4f04-ba88-f7cc25cfc81e.png"
  },
  {
    "path": "$.attachments[1].path",
    "kind": "changed",
    "a": "32ec4252-7108-4152-898e-493f5023af7e.png",
    "b": "e8c8b7ea-af8d-4a04-9bd7-93b7a6c06403.png"
  },
  {
    "path": "$.exported_at",
    "kind": "changed",
    "a": "2026-12-07T01:29:27.611Z",
    "b": "2026-12-07T02:18:08.071Z"
  },
  {
    "path": "$.sourceOrigins[0]",
    "kind": "changed",
    "a": "http://127.0.0.1:24272",
    "b": "http://127.0.0.1:24284"
  }
]
```

### Every raw differing archive entry

| Path | Before bytes | After bytes |
| --- | ---: | ---: |
| attachments/2e6d9d4e-edd7-444e-b43d-9f85e8dd19aa.png | 16849 | None |
| attachments/32ec4252-7108-4152-898e-493f5023af7e.png | 16646 | None |
| attachments/e8c8b7ea-af8d-4a04-9bd7-93b7a6c06403.png | None | 16646 |
| attachments/fddfa052-2ead-4f04-ba88-f7cc25cfc81e.png | None | 16849 |
| notes/港灣夜行研究/圖像索引｜市場轉角示意與兩週試辦時段圖，供會議快速對照與離線現場閱讀.md | 1329 | 1329 |
| workspace.json | 124577 | 124577 |

### Complete native attachment mapping

```json
[
  {
    "attachment_id": "2e6d9d4e-edd7-444e-b43d-9f85e8dd19aa",
    "all_raw_field_differences": [
      {
        "path": "$.path",
        "kind": "changed",
        "a": "2e6d9d4e-edd7-444e-b43d-9f85e8dd19aa.png",
        "b": "fddfa052-2ead-4f04-ba88-f7cc25cfc81e.png"
      }
    ],
    "a_archive_path": "attachments/2e6d9d4e-edd7-444e-b43d-9f85e8dd19aa.png",
    "b_archive_path": "attachments/fddfa052-2ead-4f04-ba88-f7cc25cfc81e.png",
    "a_bytes": 16849,
    "b_bytes": 16849,
    "mapped_bytes_equal": true,
    "a_equals_original_fixture_bytes": true,
    "b_equals_original_fixture_bytes": true
  },
  {
    "attachment_id": "32ec4252-7108-4152-898e-493f5023af7e",
    "all_raw_field_differences": [
      {
        "path": "$.path",
        "kind": "changed",
        "a": "32ec4252-7108-4152-898e-493f5023af7e.png",
        "b": "e8c8b7ea-af8d-4a04-9bd7-93b7a6c06403.png"
      }
    ],
    "a_archive_path": "attachments/32ec4252-7108-4152-898e-493f5023af7e.png",
    "b_archive_path": "attachments/e8c8b7ea-af8d-4a04-9bd7-93b7a6c06403.png",
    "a_bytes": 16646,
    "b_bytes": 16646,
    "mapped_bytes_equal": true,
    "a_equals_original_fixture_bytes": true,
    "b_equals_original_fixture_bytes": true
  }
]
```

The corresponding evidence JSON also includes every equal/different archive entry, every note field comparison, both full Markdown texts and their unified differences. Evidence file: evidence/v08/kanso-evolution-140/baseline-native-comparison.json

## candidate-pristine-comparison

Source: /home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-135/native-export-a.zip

Target: /home/nvidia/ping/productive-ui/evidence/v08/kanso-evolution-140/candidate-native-pristine.zip

### Complete raw manifest differences

```json
[
  {
    "path": "$.attachments[0].path",
    "kind": "changed",
    "a": "2e6d9d4e-edd7-444e-b43d-9f85e8dd19aa.png",
    "b": "8bc326e4-67ff-4aad-80cd-f999aca01ad4.png"
  },
  {
    "path": "$.attachments[1].path",
    "kind": "changed",
    "a": "32ec4252-7108-4152-898e-493f5023af7e.png",
    "b": "76e641fd-bf28-4387-bda4-1b99e603f5bf.png"
  },
  {
    "path": "$.exported_at",
    "kind": "changed",
    "a": "2026-12-07T01:29:27.611Z",
    "b": "2026-12-07T02:26:01.052Z"
  },
  {
    "path": "$.sourceOrigins[0]",
    "kind": "changed",
    "a": "http://127.0.0.1:24272",
    "b": "http://127.0.0.1:24286"
  }
]
```

### Every raw differing archive entry

| Path | Before bytes | After bytes |
| --- | ---: | ---: |
| attachments/2e6d9d4e-edd7-444e-b43d-9f85e8dd19aa.png | 16849 | None |
| attachments/32ec4252-7108-4152-898e-493f5023af7e.png | 16646 | None |
| attachments/76e641fd-bf28-4387-bda4-1b99e603f5bf.png | None | 16646 |
| attachments/8bc326e4-67ff-4aad-80cd-f999aca01ad4.png | None | 16849 |
| notes/港灣夜行研究/圖像索引｜市場轉角示意與兩週試辦時段圖，供會議快速對照與離線現場閱讀.md | 1329 | 1329 |
| workspace.json | 124577 | 124577 |

### Complete native attachment mapping

```json
[
  {
    "attachment_id": "2e6d9d4e-edd7-444e-b43d-9f85e8dd19aa",
    "all_raw_field_differences": [
      {
        "path": "$.path",
        "kind": "changed",
        "a": "2e6d9d4e-edd7-444e-b43d-9f85e8dd19aa.png",
        "b": "8bc326e4-67ff-4aad-80cd-f999aca01ad4.png"
      }
    ],
    "a_archive_path": "attachments/2e6d9d4e-edd7-444e-b43d-9f85e8dd19aa.png",
    "b_archive_path": "attachments/8bc326e4-67ff-4aad-80cd-f999aca01ad4.png",
    "a_bytes": 16849,
    "b_bytes": 16849,
    "mapped_bytes_equal": true,
    "a_equals_original_fixture_bytes": true,
    "b_equals_original_fixture_bytes": true
  },
  {
    "attachment_id": "32ec4252-7108-4152-898e-493f5023af7e",
    "all_raw_field_differences": [
      {
        "path": "$.path",
        "kind": "changed",
        "a": "32ec4252-7108-4152-898e-493f5023af7e.png",
        "b": "76e641fd-bf28-4387-bda4-1b99e603f5bf.png"
      }
    ],
    "a_archive_path": "attachments/32ec4252-7108-4152-898e-493f5023af7e.png",
    "b_archive_path": "attachments/76e641fd-bf28-4387-bda4-1b99e603f5bf.png",
    "a_bytes": 16646,
    "b_bytes": 16646,
    "mapped_bytes_equal": true,
    "a_equals_original_fixture_bytes": true,
    "b_equals_original_fixture_bytes": true
  }
]
```

The corresponding evidence JSON also includes every equal/different archive entry, every note field comparison, both full Markdown texts and their unified differences. Evidence file: evidence/v08/kanso-evolution-140/candidate-pristine-comparison.json

## online-edit-comparison

Source: /home/nvidia/ping/productive-ui/evidence/v08/kanso-evolution-140/candidate-native-pristine.zip

Target: /home/nvidia/ping/productive-ui/evidence/v08/kanso-evolution-140/candidate-before-offline.zip

### Complete raw manifest differences

```json
[
  {
    "path": "$.exported_at",
    "kind": "changed",
    "a": "2026-12-07T02:26:01.052Z",
    "b": "2026-12-07T02:40:08.085Z"
  },
  {
    "path": "$.notes[0].content.blocks[6].content[0].text",
    "kind": "changed",
    "a": "中段編輯基準句：我們改以兩週的轉角標示與夜間詢問點試辦，先訪問夜班工作者，再決定北側燈柱的設備預算。\n這句話刻意保留在草稿中，供下一次工作會議檢查。它代表一種容易發生的計畫順序：先買設備，再用訪談替設備找理由。我們應當讓現場證據改變投資順序，而不是讓採購清單決定能問什麼問題。研究小組明天要把這段改成兩週的臨時試辦：保留現有燈柱，先測試轉角標示、短程陪走和一個夜間詢問點，再依觀察調整設備。",
    "b": "中段編輯基準句：我們保留兩週的轉角標示與夜間詢問點試辦，並把末班車到站前後各十五分鐘列為固定觀察時段；完成夜班工作者訪談後，再決定北側燈柱的設備預算。\n這句話刻意保留在草稿中，供下一次工作會議檢查。它代表一種容易發生的計畫順序：先買設備，再用訪談替設備找理由。我們應當讓現場證據改變投資順序，而不是讓採購清單決定能問什麼問題。研究小組明天要把這段改成兩週的臨時試辦：保留現有燈柱，先測試轉角標示、短程陪走和一個夜間詢問點，再依觀察調整設備。"
  },
  {
    "path": "$.notes[0].list_updated_at",
    "kind": "changed",
    "a": "2026-12-07T01:19:43.211Z",
    "b": "2026-12-07T02:27:38.300Z"
  },
  {
    "path": "$.notes[0].updated_at",
    "kind": "changed",
    "a": "2026-12-07T01:19:43.211Z",
    "b": "2026-12-07T02:27:38.300Z"
  },
  {
    "path": "$.versions[16]",
    "kind": "added",
    "b": {
      "id": "c131da0e-e286-4ab4-ba35-8091612b2ea2",
      "note_id": "17d65877-c9e0-4349-aac4-328cd856c2e4",
      "title": "港灣夜行｜第四輪現場綜合筆記：從舊魚市場到潮汐公園的連續路徑、照顧者視線與清晨交接",
      "content": "{\"blocks\":[{\"id\":\"676890d2-f42b-400f-af80-16befdc5c782\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"# 港灣夜行：讓晚歸的人能安心停留\",\"styles\":{}}],\"children\":[]},{\"id\":\"6bb38deb-12e9-483f-8920-f0114b2fe80b\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"2027-04-18／第四輪現場筆記。研究範圍從舊魚市場南門到潮汐公園，共九百二十公尺；我們關心的不是把整條路照得更亮，而是讓人知道下一個可以停下來、問路、等人或離開的地方在哪裡。這份記錄來自虛構的海岬市研究小組，所有人物與地點都為本次評審自創。\",\"styles\":{}}],\"children\":[]},{\"id\":\"4361dda3-9e83-42a8-a7d2-4f493fbae598\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"## 一、當晚看見的事情\\n十八點四十分開始起風。市場的攤商還在收水管，地面反光像一道沒有畫好的白線。第一組參與者沿著燈柱走，卻在兩棟倉庫間的暗角停下。他們看得到遠處的公車站牌，但看不清中間是否仍有行人通道。照明問題在這裡其實是一個連續性問題：目的地存在，路徑卻突然失去可讀性。\",\"styles\":{}}],\"children\":[]},{\"id\":\"db1287aa-6109-4b40-8439-1103d3859fe0\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"我們原先安排每二十公尺一個觀察點，走到第二百公尺時決定改變做法。固定距離很好畫在簡報上，卻無法解釋人為何加快腳步。新的記錄單位是「決定」：繼續向前、靠向店家、穿過馬路、拿出手機，或者回頭找同伴。以決定作為單位後，兩段同樣昏暗的路出現完全不同的結果。一段仍能聽到咖啡店洗杯子的聲音，另一段只有貨車冷氣運轉；參與者對後者的描述是「不知道自己是不是走錯了」。\",\"styles\":{}}],\"children\":[]},{\"id\":\"2e69f0e0-d8c7-472d-91eb-8648ecae6152\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"一位推著嬰兒車的參與者在排水溝旁停了三次。她沒有抱怨坡度，而是先問哪條路能在下雨時不繞行。原本用「無障礙坡道」命名的訪談欄位，漏掉了她最在意的連續路線。回程時我們重新走了一次，記下輪子越過溝蓋的聲音，以及必須請同伴提起前輪的位置。聲音雖然不是合規量測，卻是一個很好用的現場提醒：每一次突然的碰撞，都讓談話中斷，也讓照顧者少了一點注意周圍環境的餘裕。\",\"styles\":{}}],\"children\":[]},{\"id\":\"094aa416-ba4d-4788-90e5-00b5047e0939\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"## 二、需要改寫的假設\\n最早的提案把「增加三成照度」放在第一頁。我現在把它移到附錄，因為真正的決策應該先回答：人在路上怎樣確認自己仍然被公共空間接住？如果答案是清楚的轉角、看得見的下一站、可坐下的邊界，以及不必大聲求助的詢問入口，那麼單一照度數值就只是其中一個控制量。\",\"styles\":{}}],\"children\":[]},{\"id\":\"dec10c6c-66d5-4917-b563-50a97dc34ea3\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"中段編輯基準句：我們改以兩週的轉角標示與夜間詢問點試辦，先訪問夜班工作者，再決定北側燈柱的設備預算。\\n這句話刻意保留在草稿中，供下一次工作會議檢查。它代表一種容易發生的計畫順序：先買設備，再用訪談替設備找理由。我們應當讓現場證據改變投資順序，而不是讓採購清單決定能問什麼問題。研究小組明天要把這段改成兩週的臨時試辦：保留現有燈柱，先測試轉角標示、短程陪走和一個夜間詢問點，再依觀察調整設備。\",\"styles\":{}}],\"children\":[]},{\"id\":\"5e1c4aea-a130-4bb9-8ddc-c6a65b4de66e\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"English working note: A useful night route is a sequence of credible invitations. Each invitation should answer a small question: Where am I allowed to walk? Can I pause here? Who would notice if I need help? The map must make these invitations legible before people reach the uncomfortable part of the route. “More information” is not the same design decision as “the right information at the next decision point.”\",\"styles\":{}}],\"children\":[]},{\"id\":\"f126ddf5-9215-49b7-89e0-3ee196ba759e\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"日本語メモ：夜の道では、明るさだけでなく、次に何があるかを想像できることが大切だ。ベンチの位置、店の気配、曲がり角の見通しが、歩く速度を変えていた。案内は短く、近く、進行方向に合わせる。地図を読むために立ち止まる場所も、計画の一部として考える。\",\"styles\":{}}],\"children\":[]},{\"id\":\"cc20ab7e-cede-447b-9ca3-8c3ac3a037f3\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"## 三、兩個相互牽動的決策\\n第一個決策是把臨時詢問點設在市場門口，還是公車站旁。市場有熟悉場地的人，公車站則有最直接的離開選項。若服務放在市場門口，志工能在問題發生前主動提供方向；若放在公車站旁，對不想解釋自己狀況的人更友善。我們會用兩個晚上的交替部署觀察差異，而不要求同一批參與者反覆走完全程。重複步行容易把陌生感消耗掉，第二次回報往往低估真正的初訪負擔。\",\"styles\":{}}],\"children\":[]},{\"id\":\"24793438-91ad-4c22-8f02-efa309fd3444\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"第二個決策是長椅朝向。正對港景的椅子看起來很適合宣傳照片，但坐下的人背後剛好是自行車通道。我們的暫定方案是讓一半座位斜向路口，讓照顧者同時看見水面與來路。這會破壞整齊的排列，也可能讓工程圖不那麼俐落；它卻能減少人必須持續轉頭的次數。下一輪要以停留時間、同伴分離距離和轉頭行為來判斷，不能只問「喜不喜歡」。\",\"styles\":{}}],\"children\":[]},{\"id\":\"3bce16cc-9365-4003-97ff-04f91f42dc14\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"## 四、會議前需要帶來的材料\\n- 一張能呈現轉角視線與退路的現場平面圖，比例不必精準，位置關係要清楚。\\n- 三段未剪輯的步行觀察記錄，每段保留開始與結束的情境。\\n- 雨天路線的替代方案，以及清潔車進出時間。\\n- 夜班工作者可參與的時段：22:30 至 23:15；訪談最多二十分鐘，回程交通費由研究預算支出。\\n- 一份試辦結束後仍可維護的責任清單，不把所有小事都寫成「請志工協助」。\",\"styles\":{}}],\"children\":[]},{\"id\":\"4f625799-76a1-4ce9-a1f4-e6e884948cdf\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"## 五、如何判斷兩週試辦有沒有用\\n我們不把停留越久視為越成功。有些人只想快速穿過，有些人需要等最後一班公車。兩者都應該有清楚的路徑。觀察表會區分主動停留、被迫停留與迷路停留；每天由兩位記錄者交叉看同一段十分鐘片段，先說明自己如何分類，再討論差異。不同意的案例留在資料裡，不為了圖表整齊而合併。\",\"styles\":{}}],\"children\":[]},{\"id\":\"2b7a4549-5153-45ed-a529-facc4856eaf2\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"如果詢問點在第一晚幾乎沒有人使用，我們先看它是否出現在需要協助的人自然會經過的位置。如果只有熟客願意靠近，就改變桌子的方向與招呼方式。服務的可見性應當表現在「我知道可以怎樣開始」，而不是掛了多少布條。最後的報告要保留沒被採用的方案及其理由，讓半年後接手的人理解當時的限制，而不用重新猜測。\",\"styles\":{}}],\"children\":[]},{\"id\":\"8b71119c-dee3-4b9f-9971-48db00cc5e88\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"## 六、下一個清晨\\n明天五點四十五分，清潔隊會打開市場側門。那是夜間路線與日間作業交接的時刻，也是我們最容易漏掉的使用情境。研究者會站在門外，不擋住拖板車；先記錄十分鐘，再向當班組長詢問哪些設施在清晨會變成障礙。若夜間改善讓早班工作增加負擔，就必須把代價寫進同一張決策表。\",\"styles\":{}}],\"children\":[]},{\"id\":\"285f5f64-d614-44a1-b9ce-73724b30554f\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"我們希望最後留下的，不只是漂亮的地圖或一組看起來完整的指標，而是一個能被下一班人順利接手的公共空間。每一個座位、每一個轉角、每一份值班表都要有明確理由。當參與者能說出「我知道下一步往哪裡走」，這個計畫才開始接近它真正的目標。\\n\",\"styles\":{}}],\"children\":[]}]}",
      "created_at": "2026-12-07T02:27:38.300Z",
      "label": "自動儲存"
    }
  }
]
```

### Every raw differing archive entry

| Path | Before bytes | After bytes |
| --- | ---: | ---: |
| documents/17d65877-c9e0-4349-aac4-328cd856c2e4.bin | 10502 | 10649 |
| notes/港灣夜行研究/港灣夜行｜第四輪現場綜合筆記：從舊魚市場到潮汐公園的連續路徑、照顧者視線與清晨交接.md | 7984 | 8059 |
| versions/c131da0e-e286-4ab4-ba35-8091612b2ea2.bin | None | 10502 |
| workspace.json | 124577 | 135751 |

### Complete native attachment mapping

```json
[
  {
    "attachment_id": "2e6d9d4e-edd7-444e-b43d-9f85e8dd19aa",
    "all_raw_field_differences": [],
    "a_archive_path": "attachments/8bc326e4-67ff-4aad-80cd-f999aca01ad4.png",
    "b_archive_path": "attachments/8bc326e4-67ff-4aad-80cd-f999aca01ad4.png",
    "a_bytes": 16849,
    "b_bytes": 16849,
    "mapped_bytes_equal": true,
    "a_equals_original_fixture_bytes": true,
    "b_equals_original_fixture_bytes": true
  },
  {
    "attachment_id": "32ec4252-7108-4152-898e-493f5023af7e",
    "all_raw_field_differences": [],
    "a_archive_path": "attachments/76e641fd-bf28-4387-bda4-1b99e603f5bf.png",
    "b_archive_path": "attachments/76e641fd-bf28-4387-bda4-1b99e603f5bf.png",
    "a_bytes": 16646,
    "b_bytes": 16646,
    "mapped_bytes_equal": true,
    "a_equals_original_fixture_bytes": true,
    "b_equals_original_fixture_bytes": true
  }
]
```

The corresponding evidence JSON also includes every equal/different archive entry, every note field comparison, both full Markdown texts and their unified differences. Evidence file: evidence/v08/kanso-evolution-140/online-edit-comparison.json

## offline-edit-comparison

Source: /home/nvidia/ping/productive-ui/evidence/v08/kanso-evolution-140/candidate-before-offline.zip

Target: /home/nvidia/ping/productive-ui/evidence/v08/kanso-evolution-140/candidate-offline-output.zip

### Complete raw manifest differences

```json
[
  {
    "path": "$.exported_at",
    "kind": "changed",
    "a": "2026-12-07T02:40:08.085Z",
    "b": "2026-12-07T02:46:25.169Z"
  },
  {
    "path": "$.notes[0].content.blocks[15].content[0].text",
    "kind": "changed",
    "a": "我們希望最後留下的，不只是漂亮的地圖或一組看起來完整的指標，而是一個能被下一班人順利接手的公共空間。每一個座位、每一個轉角、每一份值班表都要有明確理由。當參與者能說出「我知道下一步往哪裡走」，這個計畫才開始接近它真正的目標。\n",
    "b": "我們希望最後留下的，不只是漂亮的地圖或一組看起來完整的指標，而是一個能被下一班人順利接手的公共空間。每一個座位、每一個轉角、每一份值班表都要有明確理由，並為 22:55 末班車提早到站準備一張指向替代步行路線的紙本地圖。當參與者能說出「我知道下一步往哪裡走」，這個計畫才開始接近它真正的目標。\n"
  },
  {
    "path": "$.notes[0].list_updated_at",
    "kind": "changed",
    "a": "2026-12-07T02:27:38.300Z",
    "b": "2026-12-07T02:46:20.363Z"
  },
  {
    "path": "$.notes[0].updated_at",
    "kind": "changed",
    "a": "2026-12-07T02:27:38.300Z",
    "b": "2026-12-07T02:46:20.363Z"
  }
]
```

### Every raw differing archive entry

| Path | Before bytes | After bytes |
| --- | ---: | ---: |
| documents/17d65877-c9e0-4349-aac4-328cd856c2e4.bin | 10649 | 10766 |
| notes/港灣夜行研究/港灣夜行｜第四輪現場綜合筆記：從舊魚市場到潮汐公園的連續路徑、照顧者視線與清晨交接.md | 8059 | 8147 |
| workspace.json | 135751 | 135839 |

### Complete native attachment mapping

```json
[
  {
    "attachment_id": "2e6d9d4e-edd7-444e-b43d-9f85e8dd19aa",
    "all_raw_field_differences": [],
    "a_archive_path": "attachments/8bc326e4-67ff-4aad-80cd-f999aca01ad4.png",
    "b_archive_path": "attachments/8bc326e4-67ff-4aad-80cd-f999aca01ad4.png",
    "a_bytes": 16849,
    "b_bytes": 16849,
    "mapped_bytes_equal": true,
    "a_equals_original_fixture_bytes": true,
    "b_equals_original_fixture_bytes": true
  },
  {
    "attachment_id": "32ec4252-7108-4152-898e-493f5023af7e",
    "all_raw_field_differences": [],
    "a_archive_path": "attachments/76e641fd-bf28-4387-bda4-1b99e603f5bf.png",
    "b_archive_path": "attachments/76e641fd-bf28-4387-bda4-1b99e603f5bf.png",
    "a_bytes": 16646,
    "b_bytes": 16646,
    "mapped_bytes_equal": true,
    "a_equals_original_fixture_bytes": true,
    "b_equals_original_fixture_bytes": true
  }
]
```

The corresponding evidence JSON also includes every equal/different archive entry, every note field comparison, both full Markdown texts and their unified differences. Evidence file: evidence/v08/kanso-evolution-140/offline-edit-comparison.json

## fresh-native-roundtrip-comparison

Source: /home/nvidia/ping/productive-ui/evidence/v08/kanso-evolution-140/candidate-offline-output.zip

Target: /home/nvidia/ping/productive-ui/evidence/v08/kanso-evolution-140/fresh-native-reexport.zip

### Complete raw manifest differences

```json
[
  {
    "path": "$.attachments[0].path",
    "kind": "changed",
    "a": "8bc326e4-67ff-4aad-80cd-f999aca01ad4.png",
    "b": "f6c7d577-e157-459a-8bfd-df6adb35a226.png"
  },
  {
    "path": "$.attachments[1].path",
    "kind": "changed",
    "a": "76e641fd-bf28-4387-bda4-1b99e603f5bf.png",
    "b": "388bdae8-cac8-4453-8ec7-f8ce72b11839.png"
  },
  {
    "path": "$.exported_at",
    "kind": "changed",
    "a": "2026-12-07T02:46:25.169Z",
    "b": "2026-12-07T02:48:37.054Z"
  },
  {
    "path": "$.sourceOrigins[0]",
    "kind": "changed",
    "a": "http://127.0.0.1:24286",
    "b": "http://127.0.0.1:24284"
  }
]
```

### Every raw differing archive entry

| Path | Before bytes | After bytes |
| --- | ---: | ---: |
| attachments/388bdae8-cac8-4453-8ec7-f8ce72b11839.png | None | 16646 |
| attachments/76e641fd-bf28-4387-bda4-1b99e603f5bf.png | 16646 | None |
| attachments/8bc326e4-67ff-4aad-80cd-f999aca01ad4.png | 16849 | None |
| attachments/f6c7d577-e157-459a-8bfd-df6adb35a226.png | None | 16849 |
| notes/港灣夜行研究/圖像索引｜市場轉角示意與兩週試辦時段圖，供會議快速對照與離線現場閱讀.md | 1329 | 1329 |
| workspace.json | 135839 | 135839 |

### Complete native attachment mapping

```json
[
  {
    "attachment_id": "2e6d9d4e-edd7-444e-b43d-9f85e8dd19aa",
    "all_raw_field_differences": [
      {
        "path": "$.path",
        "kind": "changed",
        "a": "8bc326e4-67ff-4aad-80cd-f999aca01ad4.png",
        "b": "f6c7d577-e157-459a-8bfd-df6adb35a226.png"
      }
    ],
    "a_archive_path": "attachments/8bc326e4-67ff-4aad-80cd-f999aca01ad4.png",
    "b_archive_path": "attachments/f6c7d577-e157-459a-8bfd-df6adb35a226.png",
    "a_bytes": 16849,
    "b_bytes": 16849,
    "mapped_bytes_equal": true,
    "a_equals_original_fixture_bytes": true,
    "b_equals_original_fixture_bytes": true
  },
  {
    "attachment_id": "32ec4252-7108-4152-898e-493f5023af7e",
    "all_raw_field_differences": [
      {
        "path": "$.path",
        "kind": "changed",
        "a": "76e641fd-bf28-4387-bda4-1b99e603f5bf.png",
        "b": "388bdae8-cac8-4453-8ec7-f8ce72b11839.png"
      }
    ],
    "a_archive_path": "attachments/76e641fd-bf28-4387-bda4-1b99e603f5bf.png",
    "b_archive_path": "attachments/388bdae8-cac8-4453-8ec7-f8ce72b11839.png",
    "a_bytes": 16646,
    "b_bytes": 16646,
    "mapped_bytes_equal": true,
    "a_equals_original_fixture_bytes": true,
    "b_equals_original_fixture_bytes": true
  }
]
```

The corresponding evidence JSON also includes every equal/different archive entry, every note field comparison, both full Markdown texts and their unified differences. Evidence file: evidence/v08/kanso-evolution-140/fresh-native-roundtrip-comparison.json

## final-original-native-comparison

Source: /home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-135/native-export-a.zip

Target: /home/nvidia/ping/productive-ui/evidence/v08/kanso-evolution-140/fresh-native-reexport.zip

### Complete raw manifest differences

```json
[
  {
    "path": "$.attachments[0].path",
    "kind": "changed",
    "a": "2e6d9d4e-edd7-444e-b43d-9f85e8dd19aa.png",
    "b": "f6c7d577-e157-459a-8bfd-df6adb35a226.png"
  },
  {
    "path": "$.attachments[1].path",
    "kind": "changed",
    "a": "32ec4252-7108-4152-898e-493f5023af7e.png",
    "b": "388bdae8-cac8-4453-8ec7-f8ce72b11839.png"
  },
  {
    "path": "$.exported_at",
    "kind": "changed",
    "a": "2026-12-07T01:29:27.611Z",
    "b": "2026-12-07T02:48:37.054Z"
  },
  {
    "path": "$.notes[0].content.blocks[6].content[0].text",
    "kind": "changed",
    "a": "中段編輯基準句：我們改以兩週的轉角標示與夜間詢問點試辦，先訪問夜班工作者，再決定北側燈柱的設備預算。\n這句話刻意保留在草稿中，供下一次工作會議檢查。它代表一種容易發生的計畫順序：先買設備，再用訪談替設備找理由。我們應當讓現場證據改變投資順序，而不是讓採購清單決定能問什麼問題。研究小組明天要把這段改成兩週的臨時試辦：保留現有燈柱，先測試轉角標示、短程陪走和一個夜間詢問點，再依觀察調整設備。",
    "b": "中段編輯基準句：我們保留兩週的轉角標示與夜間詢問點試辦，並把末班車到站前後各十五分鐘列為固定觀察時段；完成夜班工作者訪談後，再決定北側燈柱的設備預算。\n這句話刻意保留在草稿中，供下一次工作會議檢查。它代表一種容易發生的計畫順序：先買設備，再用訪談替設備找理由。我們應當讓現場證據改變投資順序，而不是讓採購清單決定能問什麼問題。研究小組明天要把這段改成兩週的臨時試辦：保留現有燈柱，先測試轉角標示、短程陪走和一個夜間詢問點，再依觀察調整設備。"
  },
  {
    "path": "$.notes[0].content.blocks[15].content[0].text",
    "kind": "changed",
    "a": "我們希望最後留下的，不只是漂亮的地圖或一組看起來完整的指標，而是一個能被下一班人順利接手的公共空間。每一個座位、每一個轉角、每一份值班表都要有明確理由。當參與者能說出「我知道下一步往哪裡走」，這個計畫才開始接近它真正的目標。\n",
    "b": "我們希望最後留下的，不只是漂亮的地圖或一組看起來完整的指標，而是一個能被下一班人順利接手的公共空間。每一個座位、每一個轉角、每一份值班表都要有明確理由，並為 22:55 末班車提早到站準備一張指向替代步行路線的紙本地圖。當參與者能說出「我知道下一步往哪裡走」，這個計畫才開始接近它真正的目標。\n"
  },
  {
    "path": "$.notes[0].list_updated_at",
    "kind": "changed",
    "a": "2026-12-07T01:19:43.211Z",
    "b": "2026-12-07T02:46:20.363Z"
  },
  {
    "path": "$.notes[0].updated_at",
    "kind": "changed",
    "a": "2026-12-07T01:19:43.211Z",
    "b": "2026-12-07T02:46:20.363Z"
  },
  {
    "path": "$.sourceOrigins[0]",
    "kind": "changed",
    "a": "http://127.0.0.1:24272",
    "b": "http://127.0.0.1:24284"
  },
  {
    "path": "$.versions[16]",
    "kind": "added",
    "b": {
      "id": "c131da0e-e286-4ab4-ba35-8091612b2ea2",
      "note_id": "17d65877-c9e0-4349-aac4-328cd856c2e4",
      "title": "港灣夜行｜第四輪現場綜合筆記：從舊魚市場到潮汐公園的連續路徑、照顧者視線與清晨交接",
      "content": "{\"blocks\":[{\"id\":\"676890d2-f42b-400f-af80-16befdc5c782\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"# 港灣夜行：讓晚歸的人能安心停留\",\"styles\":{}}],\"children\":[]},{\"id\":\"6bb38deb-12e9-483f-8920-f0114b2fe80b\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"2027-04-18／第四輪現場筆記。研究範圍從舊魚市場南門到潮汐公園，共九百二十公尺；我們關心的不是把整條路照得更亮，而是讓人知道下一個可以停下來、問路、等人或離開的地方在哪裡。這份記錄來自虛構的海岬市研究小組，所有人物與地點都為本次評審自創。\",\"styles\":{}}],\"children\":[]},{\"id\":\"4361dda3-9e83-42a8-a7d2-4f493fbae598\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"## 一、當晚看見的事情\\n十八點四十分開始起風。市場的攤商還在收水管，地面反光像一道沒有畫好的白線。第一組參與者沿著燈柱走，卻在兩棟倉庫間的暗角停下。他們看得到遠處的公車站牌，但看不清中間是否仍有行人通道。照明問題在這裡其實是一個連續性問題：目的地存在，路徑卻突然失去可讀性。\",\"styles\":{}}],\"children\":[]},{\"id\":\"db1287aa-6109-4b40-8439-1103d3859fe0\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"我們原先安排每二十公尺一個觀察點，走到第二百公尺時決定改變做法。固定距離很好畫在簡報上，卻無法解釋人為何加快腳步。新的記錄單位是「決定」：繼續向前、靠向店家、穿過馬路、拿出手機，或者回頭找同伴。以決定作為單位後，兩段同樣昏暗的路出現完全不同的結果。一段仍能聽到咖啡店洗杯子的聲音，另一段只有貨車冷氣運轉；參與者對後者的描述是「不知道自己是不是走錯了」。\",\"styles\":{}}],\"children\":[]},{\"id\":\"2e69f0e0-d8c7-472d-91eb-8648ecae6152\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"一位推著嬰兒車的參與者在排水溝旁停了三次。她沒有抱怨坡度，而是先問哪條路能在下雨時不繞行。原本用「無障礙坡道」命名的訪談欄位，漏掉了她最在意的連續路線。回程時我們重新走了一次，記下輪子越過溝蓋的聲音，以及必須請同伴提起前輪的位置。聲音雖然不是合規量測，卻是一個很好用的現場提醒：每一次突然的碰撞，都讓談話中斷，也讓照顧者少了一點注意周圍環境的餘裕。\",\"styles\":{}}],\"children\":[]},{\"id\":\"094aa416-ba4d-4788-90e5-00b5047e0939\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"## 二、需要改寫的假設\\n最早的提案把「增加三成照度」放在第一頁。我現在把它移到附錄，因為真正的決策應該先回答：人在路上怎樣確認自己仍然被公共空間接住？如果答案是清楚的轉角、看得見的下一站、可坐下的邊界，以及不必大聲求助的詢問入口，那麼單一照度數值就只是其中一個控制量。\",\"styles\":{}}],\"children\":[]},{\"id\":\"dec10c6c-66d5-4917-b563-50a97dc34ea3\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"中段編輯基準句：我們改以兩週的轉角標示與夜間詢問點試辦，先訪問夜班工作者，再決定北側燈柱的設備預算。\\n這句話刻意保留在草稿中，供下一次工作會議檢查。它代表一種容易發生的計畫順序：先買設備，再用訪談替設備找理由。我們應當讓現場證據改變投資順序，而不是讓採購清單決定能問什麼問題。研究小組明天要把這段改成兩週的臨時試辦：保留現有燈柱，先測試轉角標示、短程陪走和一個夜間詢問點，再依觀察調整設備。\",\"styles\":{}}],\"children\":[]},{\"id\":\"5e1c4aea-a130-4bb9-8ddc-c6a65b4de66e\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"English working note: A useful night route is a sequence of credible invitations. Each invitation should answer a small question: Where am I allowed to walk? Can I pause here? Who would notice if I need help? The map must make these invitations legible before people reach the uncomfortable part of the route. “More information” is not the same design decision as “the right information at the next decision point.”\",\"styles\":{}}],\"children\":[]},{\"id\":\"f126ddf5-9215-49b7-89e0-3ee196ba759e\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"日本語メモ：夜の道では、明るさだけでなく、次に何があるかを想像できることが大切だ。ベンチの位置、店の気配、曲がり角の見通しが、歩く速度を変えていた。案内は短く、近く、進行方向に合わせる。地図を読むために立ち止まる場所も、計画の一部として考える。\",\"styles\":{}}],\"children\":[]},{\"id\":\"cc20ab7e-cede-447b-9ca3-8c3ac3a037f3\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"## 三、兩個相互牽動的決策\\n第一個決策是把臨時詢問點設在市場門口，還是公車站旁。市場有熟悉場地的人，公車站則有最直接的離開選項。若服務放在市場門口，志工能在問題發生前主動提供方向；若放在公車站旁，對不想解釋自己狀況的人更友善。我們會用兩個晚上的交替部署觀察差異，而不要求同一批參與者反覆走完全程。重複步行容易把陌生感消耗掉，第二次回報往往低估真正的初訪負擔。\",\"styles\":{}}],\"children\":[]},{\"id\":\"24793438-91ad-4c22-8f02-efa309fd3444\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"第二個決策是長椅朝向。正對港景的椅子看起來很適合宣傳照片，但坐下的人背後剛好是自行車通道。我們的暫定方案是讓一半座位斜向路口，讓照顧者同時看見水面與來路。這會破壞整齊的排列，也可能讓工程圖不那麼俐落；它卻能減少人必須持續轉頭的次數。下一輪要以停留時間、同伴分離距離和轉頭行為來判斷，不能只問「喜不喜歡」。\",\"styles\":{}}],\"children\":[]},{\"id\":\"3bce16cc-9365-4003-97ff-04f91f42dc14\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"## 四、會議前需要帶來的材料\\n- 一張能呈現轉角視線與退路的現場平面圖，比例不必精準，位置關係要清楚。\\n- 三段未剪輯的步行觀察記錄，每段保留開始與結束的情境。\\n- 雨天路線的替代方案，以及清潔車進出時間。\\n- 夜班工作者可參與的時段：22:30 至 23:15；訪談最多二十分鐘，回程交通費由研究預算支出。\\n- 一份試辦結束後仍可維護的責任清單，不把所有小事都寫成「請志工協助」。\",\"styles\":{}}],\"children\":[]},{\"id\":\"4f625799-76a1-4ce9-a1f4-e6e884948cdf\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"## 五、如何判斷兩週試辦有沒有用\\n我們不把停留越久視為越成功。有些人只想快速穿過，有些人需要等最後一班公車。兩者都應該有清楚的路徑。觀察表會區分主動停留、被迫停留與迷路停留；每天由兩位記錄者交叉看同一段十分鐘片段，先說明自己如何分類，再討論差異。不同意的案例留在資料裡，不為了圖表整齊而合併。\",\"styles\":{}}],\"children\":[]},{\"id\":\"2b7a4549-5153-45ed-a529-facc4856eaf2\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"如果詢問點在第一晚幾乎沒有人使用，我們先看它是否出現在需要協助的人自然會經過的位置。如果只有熟客願意靠近，就改變桌子的方向與招呼方式。服務的可見性應當表現在「我知道可以怎樣開始」，而不是掛了多少布條。最後的報告要保留沒被採用的方案及其理由，讓半年後接手的人理解當時的限制，而不用重新猜測。\",\"styles\":{}}],\"children\":[]},{\"id\":\"8b71119c-dee3-4b9f-9971-48db00cc5e88\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"## 六、下一個清晨\\n明天五點四十五分，清潔隊會打開市場側門。那是夜間路線與日間作業交接的時刻，也是我們最容易漏掉的使用情境。研究者會站在門外，不擋住拖板車；先記錄十分鐘，再向當班組長詢問哪些設施在清晨會變成障礙。若夜間改善讓早班工作增加負擔，就必須把代價寫進同一張決策表。\",\"styles\":{}}],\"children\":[]},{\"id\":\"285f5f64-d614-44a1-b9ce-73724b30554f\",\"type\":\"paragraph\",\"props\":{\"backgroundColor\":\"default\",\"textColor\":\"default\",\"textAlignment\":\"left\"},\"content\":[{\"type\":\"text\",\"text\":\"我們希望最後留下的，不只是漂亮的地圖或一組看起來完整的指標，而是一個能被下一班人順利接手的公共空間。每一個座位、每一個轉角、每一份值班表都要有明確理由。當參與者能說出「我知道下一步往哪裡走」，這個計畫才開始接近它真正的目標。\\n\",\"styles\":{}}],\"children\":[]}]}",
      "created_at": "2026-12-07T02:27:38.300Z",
      "label": "自動儲存"
    }
  }
]
```

### Every raw differing archive entry

| Path | Before bytes | After bytes |
| --- | ---: | ---: |
| attachments/2e6d9d4e-edd7-444e-b43d-9f85e8dd19aa.png | 16849 | None |
| attachments/32ec4252-7108-4152-898e-493f5023af7e.png | 16646 | None |
| attachments/388bdae8-cac8-4453-8ec7-f8ce72b11839.png | None | 16646 |
| attachments/f6c7d577-e157-459a-8bfd-df6adb35a226.png | None | 16849 |
| documents/17d65877-c9e0-4349-aac4-328cd856c2e4.bin | 10502 | 10766 |
| notes/港灣夜行研究/圖像索引｜市場轉角示意與兩週試辦時段圖，供會議快速對照與離線現場閱讀.md | 1329 | 1329 |
| notes/港灣夜行研究/港灣夜行｜第四輪現場綜合筆記：從舊魚市場到潮汐公園的連續路徑、照顧者視線與清晨交接.md | 7984 | 8147 |
| versions/c131da0e-e286-4ab4-ba35-8091612b2ea2.bin | None | 10502 |
| workspace.json | 124577 | 135839 |

### Complete native attachment mapping

```json
[
  {
    "attachment_id": "2e6d9d4e-edd7-444e-b43d-9f85e8dd19aa",
    "all_raw_field_differences": [
      {
        "path": "$.path",
        "kind": "changed",
        "a": "2e6d9d4e-edd7-444e-b43d-9f85e8dd19aa.png",
        "b": "f6c7d577-e157-459a-8bfd-df6adb35a226.png"
      }
    ],
    "a_archive_path": "attachments/2e6d9d4e-edd7-444e-b43d-9f85e8dd19aa.png",
    "b_archive_path": "attachments/f6c7d577-e157-459a-8bfd-df6adb35a226.png",
    "a_bytes": 16849,
    "b_bytes": 16849,
    "mapped_bytes_equal": true,
    "a_equals_original_fixture_bytes": true,
    "b_equals_original_fixture_bytes": true
  },
  {
    "attachment_id": "32ec4252-7108-4152-898e-493f5023af7e",
    "all_raw_field_differences": [
      {
        "path": "$.path",
        "kind": "changed",
        "a": "32ec4252-7108-4152-898e-493f5023af7e.png",
        "b": "388bdae8-cac8-4453-8ec7-f8ce72b11839.png"
      }
    ],
    "a_archive_path": "attachments/32ec4252-7108-4152-898e-493f5023af7e.png",
    "b_archive_path": "attachments/388bdae8-cac8-4453-8ec7-f8ce72b11839.png",
    "a_bytes": 16646,
    "b_bytes": 16646,
    "mapped_bytes_equal": true,
    "a_equals_original_fixture_bytes": true,
    "b_equals_original_fixture_bytes": true
  }
]
```

The corresponding evidence JSON also includes every equal/different archive entry, every note field comparison, both full Markdown texts and their unified differences. Evidence file: evidence/v08/kanso-evolution-140/final-original-native-comparison.json
