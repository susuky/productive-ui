const {run,e,upstream}=require('./run.cjs')
const suite=async a=>{await a.open();await a.ui('#main_button');await a.settle();a.record('immediate',{visible:await a.p.locator('#tool_open').isVisible()});await a.shot('first')
if(!(await a.p.locator('#tool_open').isVisible())){await a.ui('#main_button');await a.settle()}
a.record('second',{visible:await a.p.locator('#tool_open').isVisible()})
if(await a.p.locator('#tool_open').isVisible()){await a.ui('#tool_editor_prefs');await a.settle();await a.shot('preferences')
if(a.tag==='menu-1440')console.log(await a.p.evaluate(()=>[...document.querySelectorAll('[id]')].filter(d=>d.offsetWidth>0&&/pref|unit|dialog|setting/i.test(d.id)).map(d=>[d.outerHTML.slice(0,350),d.shadowRoot?.innerHTML.match(/.{0,120}unit.{0,140}/ig)?.slice(-6)])))}
}
Promise.all([run('menu',suite,[e.screens[0]]),run('beforemenu',suite,[e.screens[0]],upstream)])
