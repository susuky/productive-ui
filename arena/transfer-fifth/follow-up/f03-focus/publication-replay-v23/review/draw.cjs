const {run}=require('./run.cjs')
run('draw',async a=>{
let s=async label=>{await a.settle();return a.state(label)}
let b=await a.p.locator('#workarea').boundingBox(),x=Math.round(b.x+b.width/2)-73,y=Math.round(b.y+b.height/2)-58
await a.ui('#tools_rect');await a.drag(x,y,x+54,y+32);await s('rect');await a.ui('#tool_line');await a.drag(x+76,y+3,x+129,y+52);await s('line')
await a.ui('#tool_select');await a.point(x+20,y+19);await a.keys('ArrowRight');await s('nudge')
await a.ui('#tool_text');await a.point(x+5,y+86);await a.type('WAVE77');let t=await s('created');let id=t.sel[0];await a.keys('Home','ArrowRight');await a.type('x');await a.settle();await a.state('mid',id)
await a.keys('Control+z');await a.settle();await a.state('undo-mid',id);await a.keys('Control+y');await a.type('o');await a.settle();await a.state('redo-type',id)
await a.keys('Escape');await a.shot('new');await a.save('draw')
await a.ui('#tool_layerView');await a.settle();await a.shot('layers')
if(a.w===1440)console.log('layer',await a.p.evaluate(()=>[...document.querySelectorAll('[id]')].filter(d=>d.offsetWidth&&/layer/i.test(d.id)).map(d=>d.outerHTML.slice(0,160))))
})
