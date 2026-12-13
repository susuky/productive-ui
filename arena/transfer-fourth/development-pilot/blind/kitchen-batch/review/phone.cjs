const {start,dirs,run,inputs,viewports,prepare,names}=require('./common.cjs')
run(async b=>{
 for(const a of ['P05','P01'])for(const [w,h] of viewports.slice(1)){
 const s=await start(b,a,w,h)
 const {page,button,state,shot,adjust,move,hit,csv,five,portable,receive,mode}=s
 try{
 await receive(dirs(a)+'/work.json')
 await state('received')
 await adjust('forward',3)
 await state('at-three')
 await csv('at-three')
 await adjust('reverse',1)
 await state('at-one')
 await csv('at-one')
 await mode()
 await adjust('after-mode',3)
 await state('after-mode-three')
 await move('recipe list',button(five?'食譜':'挑選食譜'))
 await shot('choose-lime')
 await move('add lime',page.getByRole('button',{name:/^加入.*檸檬蛋/}))
 if(!five)await move('finish',button('完成 · 5 道'))
 await state('lime-two',names[4])
 await move('lime minus',button('減少一份'))
 await state('receiving',names[4])
 await csv('receiving')
 const backFile=await portable('return-work')
 await page.reload()
 await state('reopened',names[4])
 await csv('reopened')
 const back=await start(b,a,...viewports[0],'return-'+w+'x'+h)
 await back.receive(backFile)
 await back.state('desktop-received',names[4])
 await back.csv('desktop-received')
 await back.portable('desktop-return')
 await back.context.close()
 console.log(a,w,h,'phone complete')
 }catch(e){console.log(a,w,h,e.message.slice(0,600));s.note('script-error',e.stack);await shot('runner-error')}
 finally{await s.context.close()}
 }
})

