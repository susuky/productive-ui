const {run,e}=require('./run.cjs')
run('unitsui',async a=>{await a.open();await a.pick('ice');await a.ui('#main_button');await a.ui('#tool_editor_prefs');await a.settle();await a.shot('available')
if(a.w===1440)console.log(await a.p.locator('select:visible').evaluateAll(els=>els.map(d=>d.outerHTML.slice(0,660))),await a.p.getByText('OK',{exact:true}).evaluateAll(els=>els.map(el=>el.outerHTML.slice(0,170))))})
