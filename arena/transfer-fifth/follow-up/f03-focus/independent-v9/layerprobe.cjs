const {main,file}=require('./base.cjs')
main(async({start,w,write})=>{
 const e=await start(),{p,act,shot,controls}=e
 await e.open('A.svg','box')
 await act('se-text#sidepanel_handle')
 await p.waitForTimeout(400); await shot('panel');write('panel',(await controls()).filter(a=>/(lay|panel|sidebar|sidepanel|tab)/i.test(a[1])))
})
