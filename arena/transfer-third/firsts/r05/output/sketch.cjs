require('./runner.cjs')(async p=>{
 await p.setViewportSize({width:656,height:568})
 await p.setContent(`<meta charset="UTF-8">
<style>
 body{margin:0;display:flex;gap:16px;background:#ccc;font:14px/1.4 system-ui;color:#192942}article{background:white;width:320px}header{background:#142b48;color:white;padding:12px;font-weight:bold;display:flex;justify-content:space-between}small{opacity:.96}nav{background:#32598a;padding:12px;color:white}section{box-sizing:border-box;padding:12px;background:#eaf3ff;border-top:1px solid #9fbbea;border-bottom:1px solid #9fbbea}strong{font:700 18px/1.5 monospace}i{font:700 25px/1.2 monospace;color:#b34419}b{float:right;color:#1849b9}h2{margin:2px 0;font-size:15px}em{font:12px/1.5 monospace;color:#395373;font-style:normal}p{margin:7px 0 0;background:#fffae6;padding:8px;border-left:3px solid #e4ba49}pre{line-height:30px; margin:8px 0;color:#225079;padding-left:20px}pre span{display:block;background:#eaf3ff;border-left:4px solid #2e6be7}aside{float:right;text-align:right}footer{font:12px monospace;padding:10px 0;background:#f2f5f8}#b section{background:white}#b i{font-size:38px}#b p{padding:10px}
</style><article><header>▤　bookmobile.json <small>JSON ▾　 工作檔 ▾</small></header>
<section><b>書籤 2 ▾</b><strong>copies　<i>3</i></strong>　移除書籤<h2>東區　›　活動中心　›　海邊的信</h2><em>branches[0].stops[0].books[0].copies</em><p>✎　有兩本待還，明早確認。</p></section>
<nav>Tree ▾　 ⊞　 ⊟　 ↶　 ↷　　 搜尋</nav><pre>   ▾　0
       name：活動中心
    ▾　books [2]
       ▾　0
           title：海邊的信
<span>           copies：3</span>           shelf："03"
           reserved：false
       ▾　1
           title：夜班手記</pre></article>
<article id="b"><header>▤　bookmobile.json <small>JSON ▾　 工作檔 ▾</small></header>
<nav>Tree ▾　 ⊞　 ⊟　 ↶　 ↷　　 搜尋</nav><pre>   ▾　0
       name：活動中心
    ▾　books [2]
       ▾　0
           title：海邊的信
<span>           copies：3</span>           shelf："03"
           reserved：false
       ▾　1</pre>
<section><aside><strong>copies</strong>　<i>3</i></aside>東區　›　活動中心<h2>海邊的信</h2><em>branches[0].stops[0].books[0].copies</em><p>✎　有兩本待還，明早確認。</p><br><b>移除書籤</b>　▣ 書籤 2 ▴</section></article>`)
 await p.screenshot({path:'output/sketch.png'})
},'input')
