import {run,tick,link,save,log,view,opts,openPage} from './common.mjs'
await run(async (b,base)=>{await Promise.all([1440,390,320].map(async w=>{
 const c=await b.newContext(opts(w)),p=await openPage(c,t=>log('events/probe.jsonl',{w,...t}))
 async function peek(action,data){log('events/probe.jsonl',{action,w,url:link(p),...await view(p),...data});if(w!==390)console.log(w,action,link(p),data)}
 await p.goto(base+'?view=results');await tick(180)
 await peek('results',await p.evaluate(()=>{
 const tab=[...document.querySelectorAll('a[href],summary,input,button,select')].filter(e=>e.getClientRects().length&&!e.disabled&&e.tabIndex>=0)
 let first=document.querySelector('#task-results [data-cohort*="eighth"] a')
 return {firstIndex:tab.indexOf(first),lastIndex:tab.indexOf(document.getElementById('run-select')),firstY:first.getBoundingClientRect().top,tabs:tab.length,firstTen:tab.slice(0,14).map(e=>e.id||e.textContent.slice(0,16))}
 }))
 await p.goto(base+'transfer-eighth-study.html');await tick(150)
 await peek('study',await p.evaluate(()=>({tables:[...document.querySelectorAll('div.table-scroll')].map(t=>[t.clientWidth,t.scrollWidth,t.tabIndex,t.getBoundingClientRect().top]),rows:[...document.querySelectorAll('#cue-desk tbody th')].map(e=>e.textContent.slice(0,94)),first:[...document.querySelectorAll('#cue-desk tbody a')].slice(0,3).map(e=>[e.getBoundingClientRect().x,e.getBoundingClientRect().width])})))
 await p.goto(base+'?view=conditions&task=eighth-cue-desk')
 await tick(210)
 await peek('Run',await p.evaluate(()=>({task:document.querySelector('#prepare-task').value,id:document.activeElement.id,prompt:document.querySelector('#prepare-prompt').getAttribute('href')})))
 if(w<600)await p.locator('#prepare-task').tap()
 await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await tick(200)
 await peek('choose',await p.evaluate(()=>({task:document.querySelector('#prepare-task').value,id:document.activeElement.id,prompt:document.querySelector('#prepare-prompt').getAttribute('href')})))
 await c.close()
}))})

