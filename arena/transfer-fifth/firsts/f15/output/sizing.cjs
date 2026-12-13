require('./base.cjs')(async ({p,hit,width,shot})=>{
await hit('.palette_expand_btn')
await shot('exam')
console.log(width,await p.evaluate(()=>{
const root=document.querySelector('#palette').shadowRoot
const find=s=>root.querySelector(s)
const sizes=e=>[e.id,e.clientWidth,e.clientHeight,e.scrollWidth,e.scrollHeight,e.getBoundingClientRect().x,e.getBoundingClientRect().y]
const d=find('dialog')
const style=[...find('style').sheet.cssRules].filter(e=>e.selectorText==='#palette_popup').map(r=>r.cssText)
return [style,sizes(document.body),sizes(document.querySelector('.svg_editor')),sizes(d),sizes(find('#swatches .square')),sizes(document.querySelector('#paint_tools')),sizes(document.querySelector('#tools_top')),sizes(document.querySelector('#tools_bottom')),sizes(find('#js-se-palette')),find('style').textContent.match(/width:.{1,16}370px.{1,40}/g),[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().bottom>window.innerHeight && !e.closest('#workarea,#tools_left')).map(e=>e.id).slice(0,30)]
}))
})
