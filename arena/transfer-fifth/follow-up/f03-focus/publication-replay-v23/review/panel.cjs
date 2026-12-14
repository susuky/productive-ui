const {run,e}=require('./run.cjs')
run('panel',async a=>{await a.open();await a.ui('#sidepanel_handle');await a.settle();await a.shot('expanded');console.log(await a.p.evaluate(()=>document.querySelector('#sidepanels').outerHTML.slice(0,1300)))},[e.screens[0]])
