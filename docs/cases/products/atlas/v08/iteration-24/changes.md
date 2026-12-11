# Changes — iteration 24

原控制保留：SetLogger 收合列內的新增組、首次紀錄就緒才出現新手引導、離線回顧訊息、短同步狀態、統一動作名稱、完整標題既有編輯入口。最後首頁調整使用 previousRecovery 的日期與分數，並縮短短標題／無預覽動作的桌面卡片。

| 同一尺寸的比較 | Before | After |
|---|---:|---:|
| 109 字長標題桌面卡 | 611px | 406px |
| 同一標題區 | 299px | 94px |
| 短空草稿卡，最後調整 | 約 361px | 287px |

[匹配量測資料](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/daily-cold-23-followup/files/matched-before.json) · [對照結果](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/daily-cold-23-followup/files/matched-after.json) · [完整標題可見圖序](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/daily-cold-23-followup/title-reading.html) · [Narrow patch](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/daily-cold-23-followup/files/patches/atlas.patch)

## Files

- apps/web/src/App.tsx
- apps/web/src/components/ProactiveOverview.tsx
- apps/web/src/components/SetLogger.css
- apps/web/src/components/TodayOverview.tsx
- apps/web/src/components/TodayOverview.css
- apps/web/src/styles/shell.css

Build exit 0。Atlas npm run typecheck（根目錄 tsconfig.json）exit 0。

原始獨立評閱的 92／91 與採用判斷維持封存；本次是封存後建置追蹤。

[README](README.md) · [Release metadata](release.json) · [精簡交接](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/daily-cold-23-followup/handoff.md)
