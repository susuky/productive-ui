from pathlib import Path
from datetime import datetime,timezone
import json,math
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/novice-builder-201';E=R/'evidence/v08/novice-builder-201';P=R/'docs/studies/frame-studio'
assets=P/'assets';assets.mkdir(exist_ok=True)
art={
'mountain':'''<rect x="50" y="52" width="620" height="796" fill="#b9c5be"/><circle cx="516" cy="220" r="59" fill="#e8d0a4"/><path d="M50 510 190 331 279 398 395 252 565 450 670 378V848H50" fill="#667e78"/><path d="M50 613 183 490 279 543 370 448 460 545 567 466 670 569V848H50" fill="#3a5b56"/><path d="M50 739Q180 612 309 673T670 643V848H50" fill="#213e3b"/><path d="M50 761Q220 712 340 759T670 713V848H50" fill="#799185"/><path d="M356 540Q403 627 345 690T400 848H478Q366 740 404 691T406 540" fill="#c5cfc0"/><g fill="#d8dec9" opacity=".45"><path d="M50 470Q240 416 390 455T670 415V433Q500 495 340 474T50 489Z"/><path d="M50 577Q230 541 382 584T670 550V565Q520 612 336 590T50 592Z"/></g>''',
'botanical':'''<g fill="none" stroke="#3f5640" stroke-width="5"><path d="M330 782Q313 526 377 183"/><path d="M343 659Q196 498 178 352M344 600Q496 472 531 302M360 407Q249 286 272 155"/></g><g fill="#566b4c"><path d="M324 710Q180 718 200 604Q294 622 324 710M332 614Q215 577 237 484Q325 528 332 614M345 528Q389 430 460 433Q448 521 345 528M363 381Q419 278 482 295Q464 376 363 381M371 288Q324 230 354 163Q405 211 371 288M285 312Q192 269 205 209Q273 227 285 312M239 433Q147 449 138 376Q206 378 239 433M410 543Q494 570 531 491Q450 471 410 543"/></g>''',
'city':'''<g fill="none" stroke="#514b44" stroke-width="3" transform="translate(-80 80)"><path d="M64 607H846M103 608V309L239 252V608M239 327L383 366V608M383 236L542 183V608M542 256L678 312V608M678 374L815 343V608M97 306L246 245M371 235L550 177"/><path d="M127 346L209 315V371L127 398ZM127 440L209 420V475L127 493ZM127 537L209 524V582H127ZM268 376L350 395V441L268 426ZM268 481L350 492V537L268 532ZM410 276L510 244V298L410 328ZM410 375L510 354V407L410 426ZM410 474L510 463V519L410 526ZM569 303L650 333V385L569 365ZM569 416L650 434V489L569 475ZM705 403L786 387V441L705 454ZM705 499L786 489V544L705 550Z"/><path d="M92 638Q337 601 831 634M128 654Q418 623 780 652M80 201Q268 168 365 191M555 127Q687 91 832 132" opacity=".5"/></g><rect x="353" y="631" width="62" height="56" fill="#a68d70"/>''',
'abstract':'''<path d="M110 140H490V520H110Z" fill="#a64f38"/><path d="M226 286H610V738H226Z" fill="#d49a67"/><circle cx="360" cy="446" r="179" fill="#263c44"/><path d="M360 267a179 179 0 0 1 179 179H360Z" fill="#e5cc9e"/><path d="M94 772H621" stroke="#263c44" stroke-width="12"/><path d="M94 807H399" stroke="#a64f38" stroke-width="5"/>'''
}
for x,y in [(278,147),(530,288),(178,340),(378,169)]:
 art['botanical']+=f'<g fill="#b58a49" transform="translate({x} {y})">'+''.join(f'<ellipse rx="17" ry="41" transform="rotate({a})"/>' for a in [0,60,120])+'<circle r="13" fill="#504a31"/></g>'
for name,content in art.items():
 (assets/(name+'.svg')).write_text('<svg xmlns="http://www.w3.org/2000/svg" width="720" height="900" viewBox="0 0 720 900"><rect width="720" height="900" fill="#eee5d4"/>'+content+'</svg>')
data=[['山霧之間','林以安','12/09','等待確認','1,134','mountain'],['野花與午後','陳婉庭','12/07','製作中','1,701','botanical'],['城市散步','黃啟文','12/06','可取件','1,874','city'],['光的練習','許書維','12/12','等待確認','1,506','abstract'],['海岸遠行','洪佩珊','12/15','製作中','2,082','mountain'],['給春天的信','葉淑芬','12/02','已取件','1,134','botanical']]
(E/'direction-input.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
css='''*{box-sizing:border-box}body{margin:0;background:#f5f2eb;color:#233b32;font:16px/1.5 system-ui,"Noto Sans CJK TC",sans-serif}header{height:82px;border-bottom:1px solid #d6d4c8;padding:0 42px;display:flex;align-items:center;gap:14px}header b{font-size:20px}header span{color:#637168}button{font:inherit;cursor:pointer;border:1px solid #9ba59b;background:transparent;color:inherit;padding:10px 17px;border-radius:5px}button.primary{background:#243e32;color:#fff;border-color:#243e32}.spacer{flex:1}.logo{width:32px;height:38px;border:3px solid #243e32;box-shadow:inset 0 0 0 4px #f5f2eb,inset 0 0 0 5px #243e32}.title{font-family:"Noto Serif CJK TC",Georgia,serif}.muted{color:#647168}nav{display:flex;gap:8px;margin:24px 0}nav button{border-color:transparent}nav button:first-child{background:#e2e9df}.panel{background:#fffdf7;border:1px solid #d5d6c9}img{object-fit:contain}aside h2{margin:0;font-size:26px}aside input,aside select{font:inherit;padding:10px;border:1px solid #a4ada2;background:#fffdf7;border-radius:3px;width:100%}label{display:block;font-size:14px;margin:0 0 14px}.fields{display:grid;grid-template-columns:1fr 1fr;gap:14px}.cost{font-size:32px;display:block;margin:20px 0}.notice{font-size:13px}.card button{all:unset;display:block;width:100%;cursor:pointer}small{font-size:13px}.tag{font-size:13px;background:#ece7d3;border-radius:3px;padding:3px 6px}main{padding:24px 42px;max-width:1600px;margin:auto}h1{font-size:30px;margin:0}'''
header='''<header><i class="logo"></i><b>留白</b><span>裱框工作室</span><span class="spacer"></span><span class="notice">✓ 已儲存在本機</span><button class="primary">＋ 新接一件</button></header>'''
filters='<nav>'+''.join('<button>'+s+'</button>' for s in ['全部 6','等待確認 2','製作中 2','可取件 1','已取件 1'])+'</nav>'
aside='''<aside class="panel" id="detail"><small class="muted">F-026 · 林以安</small><h2 class="title">山霧之間</h2><p><span class="tag">等待確認</span>　12/09 交件</p><img src="/studies/frame-studio/assets/mountain.svg" width="100%" height="310"><div class="fields"><label>寬 cm<input value="30"></label><label>高 cm<input value="40"></label><label>框材<select><option>木框</option><option>鋁框</option></select></label><label>玻璃<select><option>一般玻璃</option><option>低反光玻璃</option></select></label></div><b class="cost">NT$ 1,134</b><button class="primary">儲存案件</button> <button>下載報價</button></aside>'''
styles={
'a':'.workspace{display:grid;grid-template-columns:1fr 1fr 1fr;gap:26px}.card{background:#fffdf7;padding:16px;border:1px solid #d6d4c8}.card img{width:100%;height:235px;background:#eae6da}.card h2{font-size:22px;margin:14px 0 4px}.card .line{display:flex;justify-content:space-between;font-size:14px}.card.selected{outline:2px solid #243e32}aside{display:none;padding:28px}body.active .workspace{grid-template-columns:1fr 1fr 380px}body.active aside{display:block;grid-column:3;grid-row:1/4}body.active .card img{height:160px}',
'b':'.workspace{display:grid;grid-template-columns:minmax(380px,1fr) minmax(520px,1.5fr);gap:32px}.card{border-top:1px solid #c8cfc2}.card:last-child{border-bottom:1px solid #c8cfc2}.card button{display:grid;grid-template-columns:70px 1fr auto;gap:16px;padding:18px 16px}.card img{width:70px;height:84px;background:#eae6da}.card h2{font-size:19px;margin:0 0 4px}.card p{margin:0 0 8px;font-size:14px}.card .end{font-size:14px;text-align:right;display:grid;align-content:space-between}.card.selected{background:#e3eadf;box-shadow:inset 4px 0 #243e32}aside{padding:28px;display:grid;grid-template-columns:1fr 1.1fr;gap:20px;align-content:start}aside>small,aside>h2,aside>p{grid-column:1/-1;margin:0}.fields{align-content:center}aside>.cost{margin:0}aside>button{align-self:center}aside>img{border:12px solid #ddd9c9;height:340px}.head{display:flex;justify-content:space-between;align-items:center}.head input{font:inherit;padding:10px;border:1px solid #9aa599;background:transparent;border-radius:5px}'
}
for route in ['a','b']:
 cards=''
 for i,r in enumerate(data):
  select=' selected' if route=='b' and i==0 else ''
  action="document.body.classList.add('active');document.querySelectorAll('.selected').forEach(x=>x.classList.remove('selected'));this.closest('.card').classList.add('selected')"
  body=f'<img src="/studies/frame-studio/assets/{r[5]}.svg"><div><h2 class="title">{r[0]}</h2><p class="muted">{r[1]}</p><span class="tag">{r[3]}</span></div><div class="end"><span>{r[2]} 交件</span><b>NT$ {r[4]}</b></div>'
  cards+=f'<article class="card{select}"><button onclick="{action}">{body}</button></article>'
 if route=='b':cards='<section>'+cards+'</section>'
 html='<!doctype html><html lang="zh-Hant"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Route '+route+'</title><style>'+css+styles[route]+'</style>'+header+'<main><h1 class="title">工作台</h1>'+filters+'<div class="workspace">'+cards+aside+'</div></main></html>'
 (D/('route-'+route+'.html')).write_text(html)
(D/'input.md').write_text('''# Original user request
我開一間小型裱框工作室，需要每天使用的網頁。接到客人的作品後，能留下原始作品照片、作品尺寸、框材與玻璃選擇、報價、交件日期，清楚知道哪些等待客人確認、哪些正在製作、哪些可以取件。手機看圖要方便，改估價和追蹤案子要快。店內網路不穩，關掉重開還要保留工作；給客人確認的報價要能存成檔案。我沒有設計背景，你幫我決定樣子與操作，做好到可以拿來用。演示店採台幣：依作品尺寸周長算框料，每公尺木框420、鋁框360；玻璃依作品面積每平方公尺一般800、低反光1600；裝裱工資每件450，稅已含，總價四捨五入到元。

# Working brief
Person: a small framing studio owner.
Goal: intake, quote, track and hand over artwork with one durable record.
Next decision: which artwork needs attention; which material to quote.
First action: select a job or create intake and inspect the original beside its measurements.
Completed result: saved original media, full record, standalone customer quote.
Devices: desktop workbench; 390 px and 320 px single-pane touch workflow.
Must survive: original bytes, dimensions, names, notes, dates, stage, unfinished edits and selection across offline browser restart.

# Visual thesis
Original artwork dominates a warm paper workbench. Dark-green selection, serif artwork titles and aligned pricing lend character. Compact stage filters and an adjacent live estimate start the work.

# Boundaries
New WebCodex task d2daf16e3f224fa28b207ffd74db8e24; managed driver 36cdc468fe26458f9de2010ca098955e.
Writable paths: docs/reviews/v08/novice-builder-201; evidence/v08/novice-builder-201; .artifacts/novice-builder-201; docs/studies/frame-studio.
No git changes, no previous showcase implementations/reviews, no real training-atlas/kanso files. Shared19544/PID3307356 untouched.
df / observed 69%. Port 24440 observed free before start. Private browser profile and runtime cache, shared dependencies, cwd '.'.
''')
(E/'failure-input-too-long.txt').write_text('First direction-source submission rejected by write_stdin input validation: chars too long. No execution occurred. The same authored source was shortened into create-directions.py and sent in bounded chunks through the same managed driver; no replacement task/process.')
print('DIRECTIONS_WRITTEN')
