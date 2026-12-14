const {run,e}=require('./run.cjs')
run('prefsb',async a=>{await a.open();await a.ui('#main_button');await a.settle();console.log(await a.p.locator('#main_button').innerHTML());await a.shot('menu');await a.ui('#tool_editor_prefs');await a.settle();await a.shot('prefs')
console.log(await a.p.evaluate(()=>[...document.querySelectorAll('[id]')].filter(d=>d.offsetWidth>0&&/pref|unit|dialog|setting/i.test(d.id)).map(d=>[d.outerHTML.slice(0,350),d.shadowRoot?.innerHTML.match(/.{0,120}unit.{0,140}/ig)?.slice(-6)])))
},[e.screens[0]])
