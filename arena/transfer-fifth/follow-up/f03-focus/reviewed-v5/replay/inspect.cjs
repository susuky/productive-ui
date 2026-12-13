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
const E=await editor(b,'../app/dist/editor',screens[idx]);const {page:p,act,open,settle,shape}=E
const state=async m=>{await settle();let {aa,sel}=await seen(p);console.log(m,JSON.stringify([aa,sel,await p.evaluate(()=>['elem_id','elem_class','selected_x','selected_y'].map(x=>{let e=document.getElementById(x);return [e.value,...['x','y','width','height'].map(k=>Math.round(e.getBoundingClientRect()[k]))]}))]))}
const tab=async k=>{await p.keyboard.press(k);await state(k)}
await open('bay.svg','teak');await act('#tool_undo');await act('#tool_redo');await shape('teak');await state('teak')
for(const k of ['Shift+Tab','Tab','Tab','Tab','Tab'])await tab(k)
await shape('estuary'); await state('path')
for(const k of ['Tab','Tab','Tab','Tab','Tab','Tab','Tab','Tab','Tab','Tab','Tab','Tab']){await tab(k);if(await p.evaluate(()=>document.activeElement.id==='elem_id'))break}
await tab('End');await tab('k');await tab('Tab');await act('#tool_undo');await state('undo');await act('#tool_redo');await state('redo')
await shape('teak');await shape('lagoon',true);await state('multi')
await act('#palette-toggle');await settle()
console.log(await p.evaluate(()=>[...document.querySelectorAll('button,[role="button"],[id*="palette-"],#tool_text')].filter(el=>el.checkVisibility()&&el.getBoundingClientRect().width).slice(0,50).map(e=>[e.id,e.title,e.getAttribute('aria-label'),e.textContent.trim().slice(0,40),e.className,Math.round(e.getBoundingClientRect().left)])))
await p.context().close()
}
;(async()=>{const b=await launch();try{for(const i of process.argv.slice(2))await run(+i,b)}finally{await b.close()}})()
