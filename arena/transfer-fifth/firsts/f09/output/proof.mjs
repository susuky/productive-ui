import {start,browser} from './browser.mjs'
const p=await start(320,480,'proof')
await p.open()
await p.addStyleTag({content:`
.svg_editor {grid-template-rows:44px 15px minmax(0,1fr) 48px;--top-toolbar-min-height:40px}
#tools_top,#tools_top>* {flex-wrap:nowrap;flex-shrink:0;align-items:center}
#tools_top {overflow:auto}
#history_panel {order:-1}
#tools_bottom{grid-column:1/-1; background:#344850}
#proof {display:flex;gap:4px;color:white;font:600 13px Arial;align-items:center;padding:4px}
#proof span{display:grid;place-items:center;width:37px;height:36px;border-radius:5px}
#proof strong{padding:0 8px}
`})
await p.evaluate(()=>{svgEditor.updateCanvas(true)})
await p.hit(76,75)
await p.evaluate(()=>{svgEditor.svgCanvas.setColor('fill','#326aac');const n=document.createElement('div');n.id='proof';n.innerHTML='<strong>Harbor ⌃</strong>'+['#f8a651','#326aac','#159888','#fdefcc','#cf4265','#afebb0'].map((c,i)=>'<span style="background:'+c+'">'+(i===1?'✓':'')+'</span>').join('');document.querySelector('#tools_bottom').prepend(n)})
await p.shot('strip')
await p.addStyleTag({content:'#proof{position:fixed;right:0;top:65px;flex-direction:column;background:#344850}#proof strong{writing-mode:vertical-rl;padding:4px 0}'})
await p.shot('vertical')
await browser.close()
