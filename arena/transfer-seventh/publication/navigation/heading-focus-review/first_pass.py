import datetime, json, pathlib, collections
folder=pathlib.Path(__file__).parent
report={'decision':'PASS','saved_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'basis':'只讀取本輪 REVIEW.md、實際瀏覽公開 UI、目的頁與公開下載。判定前未讀實作、作者紀錄或舊審查。','scope':'docs 供應 /arena/index.html，Playwright Chromium 159.0.8154.6，en-US，deviceScaleFactor 1。桌面鍵盤，手機觸控頁面並滑動，原生 select 觸控打開後用方向鍵與 Enter。','observations':[
'三尺寸首頁 → Run → Results 同為 queue-no-skill-1。重整、另起瀏覽器同網址一致。純 Results 留有 567 筆。初次與返回後畫面均呈現標題、Task brief、Full protocol、Task、Skill 及 Copy，鍵盤雙向導覽、觸控直達兩說明。',
'三個深連結版本為 Productive UI · candidate，對應 Recording regions、miniPaint comparison、SVG Palettes。原始預覽、評測 JSON、研究報告、三種尺寸的首屏與動作畫面均逐次開啟，SVG 修正版入口獨立。回到 Run，Task、Skill、Copy 與重整後回 Results 的 run 一致。',
'miniPaint comparison 和 SVG Palettes 各配 Interface Design，空結果、重整、Prepare 均保留。切換第五輪 Productive UI、No skill 再換回 Queue，選為 fifth-f03、fifth-f06、queue-no-skill-1。',
'歷史選單直接切到 seventh-h02、fifth-f09、seventh-h09、queue-productive-ui-v07-1、queue-baseline，Results 保留完整名稱與 ID。Run 的準備條件為可執行 Skill 家族，原始 fixture 轉為 Queue repair / No skill，回到 Results 仍顯示原始 fixture。',
'320 寬的結果選單文字截斷，下方同屏卡片可讀完整任務、版本和 ID。Raw observations 距首屏較遠，需垂直滑動，頂部導覽保留。手機瀏覽器開啟原生 Markdown 和 JSON 時使用 980 CSS px。'],
'prior_experiments':[
'entry.cjs 只以頭三次 Tab 觀察首頁，discover.cjs 再從入口執行完整導航。',
'320×480 以 touchscreen.tap、Input.dispatchTouchEvent、Input.synthesizeTapGesture 在原生選單點 miniPaint，三次均保留 queue。保留 native-picker.png、picker-tap、picker-cdp、picker-synth 的 PNG、JSON。主流程按原生選單規則實際觸控開啟，再用方向鍵及 Enter 確認，每次有 :open、選項和按鍵差量紀錄。',
'初次統計誤將無 file 欄位的事件當成截圖，KeyError: file，後續以含 file 事件列出畫面資料。未更改原始操作紀錄。'],
'devices':{},'outstanding_scenarios':[],'product_failures':[], 'tokens':None,'cost':None}
for w in (1440,390,320):
 files=sorted(folder.glob('*-'+str(w)+'.ndjson'))
 data=[json.loads(line) for f in files for line in f.open()]
 shots=[e for e in data if e['type']=='snapshot']
 first=next(e for e in shots if e['name']=='first-run')
 report['devices'][str(w)]={'raw':[f.name for f in files],'viewport':first['viewport'],'locale':first['locale'],'touch':first['touch'],'dpr':first['dpr'],'counts':dict(collections.Counter(e['type'] for e in data)),'failed_checks':[e for e in data if e.get('ok') is False or e['type'] in ('pageerror','interruption','hidden-focus')],'overflow':[e['file'] for e in shots if e['document'][0]>e['viewport'][0]],'first':first['file'],'first_controls':first['items'][10:16],'download':next(e for e in data if e['type']=='saved-public-data'),'resource_responses':dict(collections.Counter(e['response']['status'] for e in data if e['type']=='resource'))}
with (folder/'preliminary.json').open('x') as f: json.dump(report,f,ensure_ascii=False,indent=2);f.write('\n')
print(report['saved_utc'],report['decision'],[(w,len(v['raw']),v['resource_responses'],len(v['failed_checks']),len(v['overflow'])) for w,v in report['devices'].items()])
