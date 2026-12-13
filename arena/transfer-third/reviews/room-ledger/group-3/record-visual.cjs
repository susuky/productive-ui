const {aliases,sizes,write}=require('./runner.cjs')
write('visual-first.json',{
 reviewer:'room-ledger / 第 3 組獨立盲審',group:3,judgedAt:new Date().toISOString(),orderSeen:aliases,
 visualOrder:[['V11'],['V23'],['V21'],['V03']],
 visualReason:'V11 的深綠選房格與編輯區標頭直接對應，按鈕另列下一間的樓層與房名。320×480 仍能並看 305、306、交誼廳與編輯區，390×844 留白較多。V23 用大房名與金色樓層把目前目標放在第一眼，桌面左右高度對齊、有備註預覽，320×480 下方只露清單第一排。V21 的藍框與底部編輯區清楚，390×844 能看摘要，但房格隨篩選從四欄變兩欄，最矮螢幕切到上排殘邊。V03 的狀態色與文字鮮明，最小尺寸的清單只剩一筆，緊接著又出現同一房名，鄰間資訊最少。',
 evidence:aliases.flatMap(a=>sizes.flatMap(([w,h])=>['empty-context','initial','active'].map(s=>'visual/'+a+'-'+w+'x'+h+'-'+s+'.png'))),
 conditions:'全新內容 / evening-shift.json 已選 3F 交誼廳 / 儲存待修與兩行備註後原位。依序查看五尺寸，手機觸控、桌面鍵盤。'
})
