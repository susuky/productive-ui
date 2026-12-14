import {serve,prepare,query} from './host.mjs'
await serve('input/product',async open=>{
 const p=await open(320,'app/#fixtures/workshop.sqlite')
 await p.shot('original-first')
 await prepare(p)
 await p.shot('original-run')
 console.log(new Date(),await p.locator('body').innerText())
 console.log(await p.evaluate(()=>['editor','result','current-note','execute'].map(id=>[id,document.getElementById(id).getBoundingClientRect()])))
 for(const [i,css] of [
  '#current-note{white-space:nowrap;text-overflow:ellipsis;overflow:hidden;display:block} #editor{max-height:20dvh} #result td,#result th{padding:5px!important}',
  '#current-note{display:none} #editor{max-height:28dvh} #result td,#result th{padding:4px!important} #result th:first-child,#result td:first-child{position:sticky;left:0;background:var(--active)}'
 ].entries()){
  const tag=await p.addStyleTag({content:css})
  await p.act('#execute'); await p.shot('sketch-'+i)
  await p.locator('#result').evaluate(el=>el.scrollLeft=146);await p.shot('sketch-'+i+'-continue')
  await p.locator('#result').evaluate(el=>el.scrollLeft=0); await p.act('#execute')
  await p.act('#editor');await p.fill('#editor',query.replace('= 11','= 12'));await p.act('#execute');await p.shot('sketch-'+i+'-change')
  await p.fill('#editor',query);await p.act('#execute');await tag.evaluate(el=>el.remove())
 }
 await p.act('#browse');await p.act('#new-query');await p.fill('#query-name','Bookings · clay');await p.act('#submit-query');await p.fill('#editor',query.replace('= 11','= 12'));await p.act('#execute')
 await p.act('#browse');await p.shot('original-browse');await p.act('.draft:first-child');await p.act('#execute');await p.shot('original-return')
})
