const run=require('./serve.cjs')
run(async(browser,url)=>{
 const p=await browser.newPage({viewport:{width:320,height:568}})
 await p.goto(url+'/input/')
 await p.locator('.jsoneditor-expand-all').click()
 await p.addStyleTag({content:`
 header{font-family:sans-serif} div.jsoneditor{border:none} .jsoneditor-menu{background:#225a73;border:none} .jsoneditor-values{margin-left:calc(var(--i)*8px)!important} tr.active{background:#d7f4f4;box-shadow:inset 3px 0 #057579} 
 aside{border-top:2px solid #23767b;background:#f4f8f9;padding:12px;color:#112e40;font:14px/1.4 system-ui,sans-serif}
 .line{display:flex;align-items:center;gap:8px} .line strong{font-size:17px} code{font-weight:bold;font-family:monospace;font-size:14px;color:#264761} .right{margin-left:auto} .r{font:bold 26px monospace;color:#994422} small{color:#485e6e;font:12px/1.45 monospace;overflow-wrap:anywhere}textarea{display:block;font:16px/1.5 system-ui;background:#fffef5;border:1px solid #c5bfa8;padding:7px;width:100%;box-sizing:border-box;margin:9px 0;border-radius:5px} .row{padding:6px 0;border-top:1px solid #dce6e7;} .tab{background:#1e676d;color:white;padding:5px 9px;border-radius:6px;font-weight:bold}.mark{font-size:14px;font-weight:bold;color:#006c73}.second{padding-top:6px}
 `})
 await p.evaluate(()=>{
  document.querySelectorAll('.jsoneditor-values').forEach(t=>t.style.setProperty('--i',parseInt(t.style.marginLeft)/24))
  const row=Array.from(editor.tbody.rows).find(r=>r.node?.getPath?.()?.join('.')==='branches.1.stops.1.books.1.copies')
  row.classList.add('active')
  const aside=document.createElement('aside')
  aside.innerHTML='<div class=line><span class=mark>書籤 2</span><code>copies</code><span class=r>2</span><span class="right tab">移除書籤</span></div><small>branches[1].stops[1].books[1].copies</small><textarea>明天補送兩本，和東區一起確認。</textarea><div class="line row">海邊的信 ／ 東區 活動中心 <b class=right>3</b></div><div class="line row">海邊的信 ／ 西區 活動中心 <b class=right>2</b></div>'
  document.body.append(aside)
  row.scrollIntoView({block:'center'})
 })
 await p.screenshot({path:'output/idea-a.png'})
 await p.evaluate(()=>{
  document.querySelector('aside').innerHTML='<div class="line"><span class=mark>西區 › 活動中心</span><span class="right mark">書籤 2 ▴</span></div><div class="line second"><strong>海邊的信</strong><span class=right></span><code>copies</code><span class=r>2</span></div><small>branches[1].stops[1].books[1].copies</small><textarea>明天補送兩本，和東區一起確認。</textarea><div class="line">書籤筆記<span class="right mark">移除書籤</span></div>'
 })
 await p.screenshot({path:'output/idea-b.png'})
})
