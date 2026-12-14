const {add,run}=require('./base.cjs')
add('menuObserved',async({fresh,fixture,music,stat,act,settle,S,log,shot,p,same,check})=>{
 await fresh(fixture,'tile')
 for(let i=0;i<4;i++){
 const pre=await S('#tool_open').isVisible();const y=await S('#main_button #MenuButton').evaluate(e=>[e.opened,e.closed])
 log('already visible',pre,y);if(i===0)await shot('opened')
 if(!await S('#tool_open').isVisible())await act('#main_button')
 let [chooser]=await Promise.all([p().waitForEvent('filechooser'),act('#tool_open')]);let f=i%2?fixture:music;await chooser.setFiles(f);await S('#svgcontent #'+(i%2?'tile':'pad')).waitFor();await settle();let a=await stat('menu '+i);same('native action '+i,a.title,f)
 }
})
run()
