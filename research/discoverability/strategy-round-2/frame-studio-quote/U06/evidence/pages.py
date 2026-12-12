from pathlib import Path
import json,re
s=Path('site/productive-ui/studies/frame-studio')
original=(s/'index.html').read_text()
base="https://susuky.github.io/productive-ui/studies/frame-studio/"
repo="https://github.com/susuky/productive-ui/tree/main/docs/studies/frame-studio"
words="""留白 裱框工作台，返回案件|Frame Studio jobs
裱框工作台|Frame Studio
本機工作台|Local workspace
資料與設定|Data and settings
新接一件|New job
案件清單|Jobs
未取件作品|Open jobs
搜尋作品、客人或編號|Search title, customer or job ID
案件狀態|Status
案件內容|Job details
原始作品完整圖片|Full original artwork
原始作品|Original artwork
適合畫面|Fit
下載原圖|Download original
關閉原圖|Close original
關閉資料與設定|Close settings
報價上的工作室名稱|Studio name on quotes
儲存名稱|Save name
匯出全部案件與草稿|Back up all jobs and drafts
匯入案件檔案|Import job file
移除未修改的示範案件|Remove untouched samples
資料保存在此瀏覽器；匯出檔案可帶到另一台裝置。|Jobs stay in this browser. Use Job JSON on an artwork to transfer just that job.
取消|Cancel
確認|Confirm
請啟用 JavaScript 以使用裱框工作台。|Enable JavaScript to edit jobs."""
dic=dict(w.split('|') for w in words.splitlines())
for en,file in [(True,'index.html'),(False,'zh.html')]:
 lang='en' if en else 'zh-Hant'
 head,body=original.split('<body>')
 if en:body=re.sub('|'.join(map(re.escape,sorted(dic,key=len,reverse=True))),lambda m:dic[m[0]],body)
 title='留白 Frame Studio — Picture framing calculator & client quotes' if en else '留白 Frame Studio — 裱框報價試算與案件交接'
 desc='Compare wood and aluminum frames with standard or low-reflection glass in NT$. Download a client quote with artwork or transfer one editable job to another framer.' if en else '輸入作品公分尺寸，試算木框、鋁框與一般、低反光玻璃四種含稅價格。下載附原圖的客戶報價或交接單一可編輯案件。'
 url=base+('' if en else file)
 head=head.replace('lang="zh-Hant"','lang="'+lang+'"').replace('v=214','v=215').replace('留白 · 裱框工作台',title).replace('留白 Frame Studio — 裱框工作台',title).replace('為裝裱工作室管理案件、原始作品、尺寸、材料與報價，支援完整匯入、匯出與離線續作。',desc).replace(base+'"',url+'"')
 ld=json.loads(head.split('<script type="application/ld+json">')[1].split('</script>')[0])
 ld.update(name='留白 Frame Studio',author={'@type':'Person','name':'susuky','url':'https://github.com/susuky'},inLanguage=['en','zh-Hant'],featureList=['NT$ framing calculator','Printable HTML quote','Editable single-job JSON','Offline workspace'])
 head=head.split('<script type="application/ld+json">')[0]+f'<link rel="alternate" hreflang="en" href="{base}"><link rel="alternate" hreflang="zh-Hant" href="{base}zh.html">\n<script type="application/ld+json">'+json.dumps(ld,ensure_ascii=False)+'</script>\n</head>\n'
 actions='<a href="zh.html" lang="zh-Hant">繁中</a>' if en else '<a href="./" lang="en">EN</a>'
 body=body.replace('<button id="data-open"',actions+'<button id="data-open"')
 intro=('<h2>Picture framing calculator</h2><p>Quote a print for a customer. Compare four frame and glass combinations in NT$ using artwork dimensions in cm.</p><a class="test" href="quote/">Try a 30 × 40 cm print · NT$1,134 →</a><p><a href="#import" id="bring">Import a job</a> · <a href="'+repo+'">Source by susuky</a></p>') if en else ('<h2>裱框報價試算</h2><p>輸入作品公分尺寸，替客人比較木框、鋁框與兩種玻璃的四組含稅價格。</p><a class="test" href="quote/">試算 30 × 40 cm · NT$1,134 →</a><p><a href="#import" id="bring">匯入案件</a> · <a href="'+repo+'">susuky 原始碼</a></p>')
 body=body.replace('<div class="list-heading">','<section class="intro">'+intro+'</section><div class="list-heading">')
 body=body.replace('<span class="brand-sub">裱框工作台','<span class="brand-sub">Frame Studio · 裱框工作台')
 body=body.replace('<noscript>', '<noscript><a href="quote/pine-ridge.html">Pine Ridge · HTML</a> · <a href="quote/pine-ridge.json" download>Job JSON</a> · ')
 (s/file).write_text(head+'<body>'+body)
a=(s/'app.js').read_text()
a=a.replace("  $('.brand').inert=false;", """  $('#bring').onclick=e=>{e.preventDefault();$('#data-open').click()};
  $('.brand').inert=false;""")
(s/'app.js').write_text(a)
manifest=json.loads((s/'manifest.webmanifest').read_text())
manifest.update(name='留白 Frame Studio',lang='en')
(s/'manifest.webmanifest').write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+'\n')
