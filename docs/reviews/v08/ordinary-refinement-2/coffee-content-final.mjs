import {chromium} from 'playwright';
import fs from 'node:fs/promises';
const out='docs/reviews/v08/ordinary-refinement-2';
const fixture='docs/reviews/v08/ordinary-final-cold-11/A-export.json';
const input=JSON.parse(await fs.readFile(fixture,'utf8'));
const browser=await chromium.launch({headless:true});
const result={observedAt:new Date().toISOString(),method:'Exact coffee export created by independent reviewer; imported through the file input in fresh contexts at 320×568.',phases:[],failures:[]};
try{
 for(const phase of [1,2]){
  const c=await browser.newContext({viewport:{width:320,height:568},serviceWorkers:'block'}),p=await c.newPage();
  await p.goto('http://127.0.0.1:5840/studies/current-input/new-product/refinement-'+phase+'/app/',{waitUntil:'networkidle'});
  await p.locator('#importFile').setInputFiles(fixture);await p.locator('[data-open="'+input.notes[0].id+'"]').click();
  const row={phase,title:await p.locator('.detail-title').textContent()};
  row.lines=await p.locator('.detail-title').evaluate(el=>{let groups={};const walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let node;while(node=walk.nextNode()){for(let i=0;i<node.length;i++){const range=document.createRange();range.setStart(node,i);range.setEnd(node,i+1);const r=range.getBoundingClientRect();if(r.width){const y=Math.round(r.y);groups[y]=(groups[y]||'')+node.data[i]}}}return groups});
  row.image='coffee-r'+phase+'-320-own-cup-final.png';await p.screenshot({path:out+'/'+row.image});
  await p.locator('[data-back]').click();await p.locator('#removeExamples').click();await p.locator('#confirmRemove').click();
  row.ownNoteCount=await p.locator('[data-open]').count();row.filterCount=await p.locator('#allCount').textContent();row.footer=await p.locator('#listFoot').textContent();row.headingCount=await p.locator('#totalCount').count();
  await p.screenshot({path:out+'/coffee-r'+phase+'-320-personal-list-final.png'});
  await p.reload();row.saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('aftertaste.notes.v1')));
  if(row.ownNoteCount!==2||row.saved.some(n=>n.sample)||!row.saved.every(n=>input.notes.some(i=>i.id===n.id&&i.recipe===n.recipe&&i.notes===n.notes)))result.failures.push({phase,reason:'Original own recipe/note preservation'});
  result.phases.push(row);await c.close();
 }
}catch(e){result.failures.push(e.stack||String(e));process.exitCode=1}
finally{await browser.close();await fs.writeFile(out+'/coffee-content-final.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));if(result.failures.length)process.exitCode=1}
