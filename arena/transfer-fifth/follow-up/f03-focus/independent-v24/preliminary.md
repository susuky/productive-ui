# 第 24 版黑箱初判

凍結時間 2026-12-14T03:58:25.956960+00:00。首次判定時尚未檢視來源，先固定可重現阻擋、目前已實測結果與原始證據。

**阻擋**　原上游以開啟 Pine-海灣.svg 後原生 Save，建議檔名 untitled.svg，實際保存 upstream-round.svg。其第二行 x=25、dy=1.42em「Moss Glow」。在本版文字工具進入第三行，隔開各組雙擊，再於第二行 Moss 首個 s 內 26% 位置雙擊。1440×900 下文字欄 [18,22] 選到「ss G」，正確範圍 [16,20] 為「Moss」。輸入 Fern 變成「MoFernlow」。390×640、320×480 雙觸保留 [18,18]，輸入變成「MoFernss Glow」。本版原生 direct.svg 的緊湊文字桌面雙擊選出「QuietMoss」。word-legacy-*.jsonl、word-native-*.jsonl、word-upstream-*.jsonl 與 PNG 保存每次範圍、反白、復原及對照，word.log 為實測輸出。最初連續操作見 glyphs.log、glyph-*-native.svg、glyph-*-fresh-more.svg 與 double.log。

三尺寸 6 個字形左右側點擊、同一行正向拖曳與跨行逆向拖曳、純導覽及輸入後復原原始三行 tspan 均按預期。直接修改時將多行展成一行，Undo 可回原排版。上游同一份檔在文字輸入時發生 getStartPositionOfChar 越界，新版未出現相同錯誤。

色票建立、填色、改名、位置、改色、排序、填色、刪色、同名匯入、刪色票的十步 Undo/Redo 見 pal-*.jsonl。數值隔離操作三尺寸各 33 組及 mm 顯示單位各 6 組通過，見 isolated.log。最初連續序列零高度後滑鼠無法再次選取不可見矩形，改用每例 Undo 回到原幾何，保留 quantities.log。第一次讀取剪貼簿時 editor.test 非安全來源，改在同一 Chromium 空白頁 Ctrl+C 後回到編輯器 Ctrl+V。最初匯入未標明 layer 的外層群組會整組選取，保留 Pine-灣.svg 與 probe-*-err.png。

後續依原驗收繼續補齊其他流程與原生讀回。
