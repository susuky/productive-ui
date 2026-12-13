const fs=require('fs'),p=require('path')
const rank={
  "task": "svg-palettes",
  "group": 2,
  "ease": [
    [
      "Z36"
    ],
    [
      "Z04"
    ],
    [
      "Z30"
    ],
    [
      "Z02"
    ]
  ],
  "overall": [
    [
      "Z36"
    ],
    [
      "Z30"
    ],
    [
      "Z04"
    ],
    [
      "Z02"
    ]
  ],
  "unobservedPairs": {
    "ease": [],
    "overall": []
  },
  "evidence": "下列階段名可直接對照 trials/代號/同名.png 及 observations.json 的 states。",
  "reasons": {
    "ease": {
      "Z02/Z04": "Z04 勝。S02-keyboard 直接列出現用色與三個候選色碼，09-upload 直接完成匯入。Z02 只見方格，10-duplicate 需再手動命名。",
      "Z02/Z36": "Z36 勝。12-invalid-attempt 同樣能修正，12-saved 時 Z36 同看全圖與三個色碼，Z02 仍遮住帆腳且需記色位。",
      "Z02/Z30": "Z30 勝。10-upload 已備好不衝突的名稱，按 Save 即可，Z02 的同名預覽要先試存再改名。Z30 的 12-saved 同時標出目標原色。",
      "Z04/Z36": "Z36 勝。兩份都自動避名，都有候選色碼。11-ready、12-saved 只有 Z36 仍能核對選中哪面帆，03-explicit-redo 還能繼續使用雙選。",
      "Z04/Z30": "Z04 勝。初接手時 09-upload 即完成接收。兩藍的位置不用記，S02-keyboard 顯示所有色碼。Z30 要再按 Save，焦點移到第二格才會讀到其色碼。",
      "Z36/Z30": "Z36 勝。11-ready 有兩藍與第三色的逐格文字，12-broken-received 仍見整艘船。Z30 保留原帆位置更好，但觸控下兩藍辨識較費力。"
    },
    "overall": {
      "Z02/Z04": "Z04 勝。明天從 08-new-tab 取回配色時，可直接比對兩藍、原色及匯出格式。Z02 手機短畫面在 12-retry-received 還截短接收組名稱。",
      "Z02/Z36": "Z36 勝。03-explicit-redo 保留兩形狀，斷檔後 12-broken-received 仍同看全圖、勾選色和三色碼。Z02 要重新選取並依位置找色。",
      "Z02/Z30": "Z30 勝。兩份都經預覽再儲存。Z30 在 10-upload 先避開重名，11-redo 仍保留帆，12-saved 可以同時看到帆和原填色。",
      "Z04/Z36": "Z36 勝。兩者都能精確挑選第二藍。Z36 在 03-explicit-redo、11-redo 仍保有目標，短屏 12-saved 還能同看圖和色碼，續改更快。",
      "Z04/Z30": "Z30 勝。Z04 初次接收更直接，續作時我更重視 03-explicit-redo 保留雙選、11-redo 留住主帆及 12-saved 錯誤修正前後不移動目標。Z30 的 S02-keyboard 也能在套用前逐格讀碼。",
      "Z36/Z30": "Z36 勝。兩者都保留選取。Z30 的 12-saved 帆位置穩定，Z36 帆上移約 82 像素，但兩個手機尺寸均能直接比對三色碼與全船，10-upload 已完成自動避名，下一次移機省一次儲存。"
    }
  }
}
rank.judgedAt=new Date().toISOString()
fs.writeFileSync(p.join(__dirname,'rankings.json'),JSON.stringify(rank,null,2)+'\n',{flag:'wx'})
