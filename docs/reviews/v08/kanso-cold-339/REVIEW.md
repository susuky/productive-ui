# Kanso 候選 335：獨立實際使用評測 339

## 結論

**84/100。每日主要工具採用：否。第一眼 wow：否，7/10。世界級 UI/UX：否。**

我願意在這個畫面裡長時間寫作：深綠導覽、暖紙色正文、清楚的標題和安靜的編輯區有自己的方向。搜尋找得到附件裡的文字，手機能接著寫，原始長文、版本與附件也能經過兩次全新安裝保留。

讓我暫時不採用的關鍵是一次實際發生的保存落差：**畫面仍顯示「已存本機・待同步」時，「匯出完整工作區」完成了，但匯出檔漏掉剛寫的離線段落。** 把這個檔案原生匯入兩個真正空白的安裝後，段落仍缺少。原本 profile 的本機資料有保留；重新開啟並完成同步後，另一次匯出才包含該段。日常記錄工具需要讓「我現在看到的內容」與「我交給匯出檔保存的內容」一致，這個候選還沒做到。

第一眼印象在操作前就獨立封存，之後未調整。最終判斷於 **2026-12-09T01:01:22.449Z** 封存，沒有指定分數或追分修正。依據：[原先判準](sandbox:/home/nvidia/ping/productive-ui/docs/reviews/v08/kanso-cold-339/criteria-sealed.json)、[第一眼記錄](sandbox:/home/nvidia/ping/productive-ui/docs/reviews/v08/kanso-cold-339/first-view-sealed.json)、[最終封存判斷](sandbox:/home/nvidia/ping/productive-ui/docs/reviews/v08/kanso-cold-339/verdict-sealed.json)。

## 評分與每一項扣分

| 面向 | 分數 | 實際理由 |
|---|---:|---|
| 寫作與閱讀 | 20/20 | 完整閱讀原始內容，寫成 1,822 字、20 段的新長文，附原圖、修訂決議、手機接寫；另完成 721 字、8 段交接稿。兩篇原始作者輸入的所有段落都能在最終 UI 讀到。 |
| 尋找與整理 | 15/15 | Ctrl+K、觸控搜尋、附件 CSV 內文搜尋、空結果提示、移動筆記到指定筆記本與再次取回都完成。 |
| 信任與延續 | 10/20 | **−8**：待同步時，完整匯出漏掉畫面可見的本機修改。**−2**：閱讀／聚焦四篇原始筆記時，產生空段落、更新修改時間並新增自動版本。 |
| 鍵盤、觸控與版面適應 | 12/15 | **−2**：兩種有效的文字 200% 條件，都讓桌面 Kanso 標誌換行並與搜尋框重疊。**−1**：1440px、coarse pointer 條件下，筆記圖示與標題重疊；同尺寸 fine pointer 對照正常。 |
| 視覺完成度 | 14/15 | 主閱讀區、配色與標題成熟。**−1**：筆記清單的次要資訊偏小、偏淡，裝入真實資料後的精緻度低於乾淨空白狀態；這是視覺判斷。 |
| 理解與操作清晰度 | 13/15 | **−2**：手機版本面板先鋪滿版本列表與重複標題，所選版本內容落在較下方，還要處理面板與內容的巢狀捲動。能完成，但閱讀比較費力。 |
| **總分** | **84/100** | 扣分共 16 分；核心保存問題決定每日採用答案。 |

清楚區分兩個觀察條件：一般 1440px 滑鼠桌面沒有筆記圖示重疊；問題發生在實際開啟 coarse pointer 的 1440px 條件。[標準桌面](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/21-normal-desktop1440-no-touch.png)、[coarse pointer 問題](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/85-desktop1440-coarse-collision.png)、[同尺寸 fine pointer 對照](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/86-desktop1440-fine-control.png)、[輸入條件與幾何](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/85-desktop1440-coarse-geometry.json)。

## 最影響每日採用的實際事件

### 1. 待同步的本機修改被完整匯出略過

完整流程是：

1. 原生下載完整工作區供離線使用，畫面完成為 15 篇、48.4 MB。
2. 關閉自有 server、controller、Chrome、Xvfb；確認全部自有程序消失，26660–26679 共 20 個埠全部關閉。
3. 用同一個關閉過的 profile 冷啟動，首次導覽前已開啟 Chrome 網路離線。實際 `navigator.onLine=false`，app 由 service worker 正常開啟。
4. 透過原生編輯器，在新長文末尾寫入完整的「離線現場決定」段落。畫面顯示「已存本機・待同步」。
5. 重開 server、恢復網路、等待約三秒、重新載入，再等待約一秒。文字仍在、`navigator.onLine=true`，**實際狀態仍是待同步**。
6. 原生設定中的「匯出工作空間」完成；2026-12-09T00:43:36.270Z 的 export1 同時在完整 JSON 內容及原生文件 bin 缺少該段。
7. 兩次真正空白安裝／原生匯入後，最終 UI 也缺少該段；手機補記與較早的更正都在。
8. 保存當時關閉的完整 main profile/runtime 副本，再重新開啟原 main profile。約 2.5 秒後顯示已同步，離線段落仍在。2026-12-09T00:57:03.422Z 的另一次原生匯出，JSON 與文件 bin 都包含它。

**問題是待同步時匯出完整性與使用者可見內容不一致。原 profile 可復原。** 我沒有把當時的狀態寫成「已同步」，也沒有把原本可復原的本機資料描述成永久刪除。

證據：[復線當時真實狀態](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/63-cold-resume-persistence.json)、[畫面上仍有完整離線段落](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/63-cold-resume-synced.png)、[逐階段文字核對](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/80-new-work-continuity-check.json)、[原 profile 重開狀態](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/83-main-reopened-original-profile.json)、[已同步匯出對照](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/84-synced-export-control.json)。截圖檔名中的 `synced` 是當時採集命名；JSON 與畫面真實狀態是「待同步」，判斷以實際值為準。完整 ZIP、原始 UI 全文和 profile/runtime 在私有證據中保留，位置列於 [重現步驟](sandbox:/home/nvidia/ping/productive-ui/docs/reviews/v08/kanso-cold-339/REPRO.md)。

### 2. 閱讀行為增加修改記錄

在第一次完整閱讀期間，我用滑鼠聚焦編輯器，再以 Ctrl+End 讀到末尾。四篇短筆記／以附件結尾的原始筆記新增一個空段落，`updated_at`、`list_updated_at` 改變，原有 26 個版本增加為 30 個。沒有刪掉原文字，但「最近修改」與自動歷史因此混入閱讀產生的紀錄。

後續最終閱讀改用原生捲動，完整最終匯出的內容在閱讀前後相等，差異只有匯出時間。原始 26 個版本的所有欄位與二進位檔案均保留。[初次閱讀的完整差異](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/private/prewrite-exact-differences.json)、[原始內容至最終狀態核對](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/81-original-final-preservation.json)。

## 實際完成的工作

輸入是完整原生工作區：14 篇筆記、6 本筆記本、3 個關係、26 個版本、10 個筆記附件，以及 1 份未完成草稿和其 1 個附件。沒有縮短長文、替換原始媒體或裁掉歷史。

我逐篇打開原始筆記，讀完整原生值及歷史分頁；從 UI 下載全部 10 個原始筆記附件和未完成草稿的原始檔，直接逐位元組比較。另寫了一篇 20 段長文，修正標題、決議與回訪人數，附上原始配置圖，建立修改前後快照，查看差異，在 390px 手機用觸控閱讀後接著補寫，再完成冷離線補寫。

第一次遷移後，我繼續修改原始「河岸修繕工作坊｜十二月計畫」，增加交接與人數決定，保留前後版本。再寫八段志工交接稿，移到「十二月工作坊」筆記本，從該位置取回並匯出。

最終安裝從 UI 完整讀取 **16 篇、39 個版本、64 頁版本內容**；全部 10 個原始附件再次原生下載，與原件逐位元組相等。草稿全文與 86-byte 原始草稿附件也相等。20 段長文、8 段交接稿的原始作者輸入逐段存在；另外的離線段落在那條遷移鏈缺少，已單獨列為主要失敗。

[最終 UI 操作與下載總表](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/79-final-read-aggregate.json)、[逐篇完整操作表](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/76-final-native-reading-summary.json)、[新作品完整段落核對](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/87-authored-work-preservation.json)。

## 兩輪真正空白遷移

| 階段 | 空白證據 | 原生匯入／匯出後完整結果 |
|---|---|---|
| 安裝 1：新 profile、新 runtime，26664 | 0 筆記、0 版本、0 附件、0 草稿、0 媒體檔案 | 15 篇、35 版本、11 附件、1 草稿；完整值相等 |
| 遷移後新工作 | 修訂一篇原始筆記，新增 721 字交接稿並整理到指定筆記本 | 16 篇、39 版本、11 附件、1 草稿 |
| 安裝 2：另一新 profile、新 runtime，26668 | 同樣證明全部 0 | 16 篇、39 版本、11 附件、1 草稿；完整值相等 |

比較包含全部欄位、內容、歷史、草稿、設定，以及原生文件與版本的二進位檔。第一輪 15 份文件 bin、35 份版本 bin，第二輪 16 份文件 bin、39 份版本 bin 均直接相等。兩輪各 11 個附件都按同一附件 ID 直接比較實際 bytes。

每次匯入為附件配置新的實體儲存檔名；我記錄了每個附件 ID 的原／新路徑，完整比較其 bytes，並按同一映射比較原生 Markdown 中的附件連結。除此之外，只有新安裝來源網址及匯出時間不同，沒有未解釋的資料差異。原始別名全部保留，增加的五個別名均屬我新建或改名的兩篇筆記。

這個結果也精確顯示了失敗位置：**兩輪匯入忠實搬移 export1 的內容；待同步段落在 export1 之前的匯出步驟就已被略過。**

[安裝 1 空白證明](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/65-import1-empty-proof.json)、[安裝 2 空白證明](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/72-import2-empty-proof.json)、[第一輪全值比較](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/74-migration1-summary.json)、[第二輪全值比較](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/74-migration2-summary.json)。

## 跨尺寸與放大條件

一般尺寸實際操作為 1440×960、390×844、320×740。手機使用 touch tap、touch scroll 及原生文字輸入，完成閱讀、搜尋、附件下載、寫作和版本選擇；320px 的長標題與空結果也實際打開。

文字放大分為兩個明確不同條件：

| 條件 | 實際 root | body | 原正文 17px | 做法與結果 |
|---|---:|---:|---:|---|
| root 與所有後代有效文字各加倍 | 16→32px | 14→28px | 34px | 改變前先取每個元素的 computed size，再各指定兩倍 px |
| root 保持 16px，後代有效文字各加倍 | 16px | 14→28px | 34px | 每個後代都用改變前的 computed size；沒有巢狀倍乘 |

有效採集保存原始 root/body/text 大小、line-height、幾何、viewport，所有可見文字 size mismatch 都是 0。兩條件均操作 1440 閱讀、390 搜尋、320 版本面板。正文可讀，Kanso 標誌卻都與搜尋框重疊。[root 32 的有效證據](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/45-valid-root32-alltext200-reader1440-fonts.json)、[root 16 的有效證據](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/46-valid-root16-alltext200-reader1440-fonts.json)、[手機搜尋](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/47-valid-root32-alltext200-search390.png)、[320 版本面板](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/50-valid-root16-alltext200-history320.png)。

真正 Chrome 頁面縮放另以 Chrome 視窗原生 Ctrl+加號操作到 200%。CSS viewport 從 1440×960 變為 **720×480**，DPR 從 **1 變為 2**，visual viewport scale 為 1；在此狀態操作搜尋與版本，之後 Ctrl+0 還原。[原生 200% 縮放記錄](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/41-native-browser-zoom200.json)、[200% 搜尋](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/42-native-zoom200-search.png)。

## 冷離線證據與採集器首次失敗

第一次冷離線啟動，Playwright 的 context offline 在 about:blank 讓 navigator 為 false，導覽後變成 true。該次 server 確實停止、真實 no-store 網路請求失敗，但我保留這個差異，沒有把它列成完整的 navigator=false 通過證據。

第二次再次完整關閉自有程式及所有專用埠，啟動相同 profile，在首次導航前使用實際 Chrome CDP 網路離線設定。導航後 navigator=false，service worker controller=true；另將 service worker bypass、browser cache disabled，做真實 `fetch(...,{cache:'no-store'})`，得到 TypeError / Failed to fetch。還原一般 service worker 路徑後，完整原始筆記與附件正常操作。[完整關閉證明](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/55b-cold2-all-closed-proof.json)、[首次導航前](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/56-cold2-before-first-navigation.json)、[原生離線 app 狀態](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/56b-cold2-native-state.json)、[獨立真實網路失敗](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/57-cold2-network-proof.json)、[10 個冷離線原始下載](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/59-cold2-all-original-media.json)。

首次採集失敗也保留：版本列表尚未載入就計數、圖片上傳器選錯被覆蓋的 input、上傳後自動關閉而等待超時、首次 controller 崩潰後復開、Chrome 視窗 class 採集修正、過大的工具輸入被拒絕、工具程序容量拒絕，以及第一版 inline 字體覆寫被編輯器重新渲染抹去。後者的 31–40 號早期採集不作為完整 200% 通過證據；正式依據是 45–50 號 stylesheet 方法與原始有效尺寸。沒有為修正採集器修改產品或偽造 app 資料。[首次失敗紀錄](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/collector-first-failures.jsonl)。

## 精確版本與交付物

- 候選：`.artifacts/actual-refinement-335/frozen/kanso335-source-dist.tar.gz`，複製／解壓到本次獨立目錄，使用提供的 dist，產品 source/dist 無修改。package version 1.0.0。
- 原始完整輸入：`evidence/v08/actual-refinement-335/frozen-input/kanso-original-workspace.zip`；原始獨立檔案位於同 input 的 `originals/`。
- 實際環境：Node 24.15.0、Playwright 1.65.2、Chrome 159.0.8154.6、Xvfb。只讀使用已安裝依賴。
- 獨立 task：`34f019afc855407a8d496cc18f990488`；獨立目錄 `.artifacts/kanso-cold-339`；專用埠 26660–26679。
- 原生 ZIP、全量 UI 文字、所有實際原始下載、首次失敗 profile/runtime 保持私有。沒有新增 hash/checksum/fingerprint 機制。
- [中立重現步驟與完整必要輸入](sandbox:/home/nvidia/ping/productive-ui/docs/reviews/v08/kanso-cold-339/REPRO.md)、[證據索引](sandbox:/home/nvidia/ping/productive-ui/docs/reviews/v08/kanso-cold-339/EVIDENCE.md)、[收尾證明](sandbox:/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-339/cleanup.json)。
