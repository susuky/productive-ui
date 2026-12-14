import {run,sql} from './browser.mjs';
await run('input/product',async page=>{
 const p=await page(320,480);await p.load('#fixtures/workshop.sqlite');
 await p.locator('#editor').fill(sql);await p.hit('#execute');await p.hit('#save-query');
 await p.fill('#query-name','Woodcut · workshop 11');await p.fill('#query-note','Check both Alex Lin bookings before emailing the list.');await p.hit('#submit-query');
 await p.evaluate(()=>{document.querySelector('.result-head').innerHTML='<button>‹ SQL</button><b>5 rows</b><span>1 ms</span><button style="margin-left:auto">Rows ⇄</button>'})
 await p.addStyleTag({content:`
 .header,#draftbar,#current-note,#editor,#commandbar{display:none}
 .result-head{align-items:center;margin:0 7px}
 #result td:first-child,#result th:first-child{position:sticky;left:0;background:var(--soft);border-right:1px solid #bdccd7}
 #result td{max-width:135px;white-space:normal!important;overflow-wrap:anywhere}
 `});
 await p.snap('sketch-grid');
 await p.evaluate(()=>{document.querySelector('.result-head button:last-child').textContent='Grid ⇄';
 const names=[...document.querySelectorAll('th')].map(e=>e.textContent);
 document.querySelectorAll('tbody tr').forEach(row=>Array.from(row.cells).forEach((cell,i)=>{cell.dataset.k=names[i];if(!cell.innerText)cell.textContent='NULL'}))});
 await p.addStyleTag({content:`
 #result table,#result tbody{display:block;border:0}
 #result thead{display:none}
 #result tr{display:block;position:relative;counter-increment:n;padding:8px 8px 8px 30px;border-top:1px solid #cbd7e0}
 #result tr::before{content:counter(n);position:absolute;left:3px;top:8px;width:21px;background:var(--active);text-align:center;color:var(--sqlime-blue);font-weight:700;font-size:14px}
 #result table td,#result td:first-child{display:grid;grid-template-columns:26% 1fr;max-width:none;position:static;border:0;background:none;padding:1px 0;font-size:14px}
 #result td::before{content:attr(data-k);color:#566875;font-family:Arial,sans-serif;font-size:13px}
 `});await p.snap('sketch-rows')
})
