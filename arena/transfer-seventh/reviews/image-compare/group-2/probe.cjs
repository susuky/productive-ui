const {launch,client,draft,aliases}=require('./common.cjs')
launch(async(browser,origin)=>{
 for(let a of aliases){let t=await client(browser,origin,a,'320x480','probe/'+a,'sender')
 try{
 await t.open(draft);console.log(a,t.rec.actual,await t.bounds('#canvas_minipaint_background'),await t.p.evaluate(()=>document.body.innerText.slice(-500)))
 await t.press(t.ui.pin);await t.backIf()
 console.log(await t.p.evaluate(()=>[...document.querySelectorAll('[title*=rush],.active,#left_mobile_menu_button')].map(x=>x.outerHTML.slice(0,150)).slice(0,8)))
 await t.draw(.7);await t.compareIf();await t.wait(100)
 console.log('bounds',await t.bounds(t.ui.art),await t.bounds(t.ui.grip),await t.loc(t.ui.grip).evaluate(e=>e.outerHTML.slice(0,480)))
 await t.divide(.4);console.log('after',await t.p.evaluate(()=>document.body.innerText.slice(-230)))
 }catch(e){console.error(a,e.message.slice(0,430),await t.p.evaluate(()=>document.body.innerText.slice(0,550)));await t.snap('stuck')}finally{await t.close()}
 }
})
