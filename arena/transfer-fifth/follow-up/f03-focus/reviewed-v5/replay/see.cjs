const { launch, screens, editor, snapshot } = require('../../../private/svg/editor.cjs')
async function seen(page){
return page.evaluate(()=>{
  let a=document.activeElement;let aa=[];while(a){aa.push(a.tagName+'#'+a.id+'['+(a.value??'')+']');a=a.shadowRoot?.activeElement}
  const rect=e=>{const {x,y,width,height}=e.getBoundingClientRect();return [x,y,width,height].map(Math.round)}
  const fields=[...document.querySelectorAll('input,[tabindex],textarea,button,select,svg-edit-palette,[id*="palette"],[id*="color"]')].filter(x=>x.checkVisibility()&&x.getBoundingClientRect().width>0).map(e=>[e.tagName,e.id,e.value,e.tabIndex,rect(e)])
  let sel=window.svgEditor.svgCanvas.getSelectedElements().filter(Boolean).map(el=>el.id)
  return {aa,sel,fields}
})}
async function run(idx,b){
 const errors=[];let E=await editor(b,'../app/dist/editor',screens[idx],errors)
 const {page:p,open,save,shape,act,settle}=E
 const key=async k=>{await p.keyboard.press(k);await settle();let {aa,sel}=await seen(p);console.log(k,JSON.stringify([aa,sel]))}
 await open('bay.svg','teak');console.log('OPEN',JSON.stringify(await snapshot(p)));let s=await seen(p);console.log(JSON.stringify(s))
 await act('#tool_undo'); await settle();console.log('Undo',await snapshot(p).then(x=>x.selected))
 await act('#tool_redo');await settle();console.log('Redo',await snapshot(p).then(x=>x.selected))
 await shape('lagoon');console.log(JSON.stringify(await seen(p)))
 for(let k of ['Tab','Shift+Tab','Tab','Tab','Tab','Tab','Tab','Tab','Tab','Tab','Tab','Tab','Tab','Tab'])await key(k)
 console.log('errors',errors);await p.context().close()
}
;(async()=>{const b=await launch();try{for(const i of process.argv.slice(2))await run(+i,b)}finally{await b.close()}})()
