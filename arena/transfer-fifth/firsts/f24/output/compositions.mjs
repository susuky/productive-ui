import {run} from './harness.mjs'
await run(async ({p,shot,open,point})=>{
 await open()
 await p.addStyleTag({content:'#tools_top, #tools_top>*{flex-wrap:nowrap;flex-shrink:0}#tools_top{overflow:auto;min-height:44px} .svg_editor{--top-toolbar-min-height:44px;grid-template-rows:44px 15px 1fr 44px}#history_panel{order:-1}#tools_bottom{background:#283943} #tools_bottom>*{visibility:hidden}'})
 await p.evaluate(()=>svgEditor.updateCanvas(true));await point(79,75)
 await p.evaluate(()=>{
 const mock=document.createElement('div');mock.id='sample';document.body.append(mock)
 mock.style.cssText='position:fixed;bottom:0;right:0;left:0;padding:10px 12px;color:white;border-top:2px solid #fabf00;background:#27363f;font:13px/1.5 system-ui'
 mock.innerHTML='<b>Marina ▾</b><span style="float:right">＋ New　 ×</span><div style="display:flex;margin:10px 0;gap:4px">'+['173949','40A59D','F5E9D0','F3B644','F19A58','E55D4F'].map((c,i)=>'<div style="flex:1;line-height:43px;text-align:center;background:#'+c+';color:black;border-radius:5px">'+(i===5?'✓':'')+'</div>').join('')+'</div><span>Fill · #E55D4F</span><span style="float:right">Edit　Import　Export</span>'
 })
 await shot('strip')
 await p.evaluate(()=>{let mock=document.querySelector('#sample');mock.querySelector('div').style='display:grid;grid-template-columns:1fr 1fr 1fr;gap:3px;margin:6px 0';for(const e of mock.querySelectorAll('div>div>div')){e.style.color='white'; e.style.lineHeight='33px';e.style.textShadow='0 1px 2px black';e.textContent=e.style.backgroundColor}})
 await shot('grid')
},[320])
