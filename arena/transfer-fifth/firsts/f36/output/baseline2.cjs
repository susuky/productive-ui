const run=require('./utils.cjs')
run(async start=>{
for(const [width,height] of [[1280,760],[320,480]]){
 const {page,q,action,shot,open,state}=await start(width,height)
 await shot('blank')
 try{
 await open()
 await shot('opened')
 await action('#mainsail',{position:{x:41,y:49}})
 await shot('sel')
 console.log(width,await state())
 if(width>500){
 await action('#jib',{position:{x:12,y:46},modifiers:['Shift']})
 console.log('multi',await state())
 await action('#js-se-palette .square[data-rgb="#007fff"]')
 console.log('blue',await state())
 await action('#tool_undo')
 console.log('undo',await state())
 }
 }catch(e){console.error(e.message);await shot('failure')}
 await page.close()
}
})
