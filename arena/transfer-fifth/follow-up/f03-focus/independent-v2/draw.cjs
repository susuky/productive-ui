'use strict'
const {table,screens}=require('./harness.cjs')
const v=process.argv[3]||'candidate'
table('draw-'+v,screens.map(s=>[s[0],v,'rect']),async ({start,act,key,state,check,save,open,note,args,shoot,fixtures,path})=>{
 const {page:p,settle}=await start()
 await open(path.join(fixtures,'tags.svg'),'tag')
 await act('#tools_rect')
 const box=await p.locator('#svgcontent #ribbon').boundingBox()
 const x=Math.round(box.x+77),y=Math.round(box.y+4)
 const dx=34,dy=23
 const at=(i)=>({x:x+Math.round(i*dx/8),y:y+Math.round(i*dy/8)})
 note('draw rectangle',{x,y,dx,dy})
 if(args[0]<600){
   const cd=await p.context().newCDPSession(p)
   for(let i=0;i<9;i++){
     await cd.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[at(i)]})
     await p.waitForTimeout(28)
   }
   await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   await cd.detach()
 }else{
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:8});await p.mouse.up()
 }
 await p.waitForTimeout(180)
 const drawn=await state('drawn',true)
 const id=Object.keys(drawn.shapes).find(x=>!['tag','seal','pin','ribbon'].includes(x))
 check('new rectangle by drag',id&&drawn.shapes[id].bbox[2]===dx&&drawn.shapes[id].bbox[3]===dy,drawn.shapes[id])
 if(id){
   await act('#tool_select')
   await act('#svgcontent #'+id)
   for(const [field,value,property,expected] of [['stroke_width','7','strokeWidth','7px'],['opacity','55','opacity','0.55']]){
     const input=p.locator('#'+field+' input').first()
     const b=await input.boundingBox({timeout:1600})
     note('field before interaction',{field,b})
     if(args[0]<600)await input.tap()
     else await input.click()
     await key('Control+a')
     await p.keyboard.type(value,{delay:95})
     await key('Enter')
     const s=await state(field,true)
     check(field+' edited',s.shapes[id][property]===expected,s.shapes[id][property])
   }
 }
 const f=await save('drawing.svg')
 await p.context().close()
 await start()
 await open(f,'tag')
 const a=await state('reopened',true)
 check('same rect, opacity and stroke after reload',id&&a.shapes[id]?.opacity==='0.55'&&a.shapes[id]?.strokeWidth==='7px',a.shapes[id])
})

