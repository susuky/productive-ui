const {main,path}=require('./base.cjs')
main(async({alias,r,log,fresh,root,mobile})=>{
 const u=await fresh()
 await u.choose(path.join(root,'fixtures/harbor-draft.json'),5700)
 let msg=u.p.getByText('You can also drag and drop items into browser.',{exact:true})
 if(await msg.isVisible())await msg.waitFor({state:'hidden',timeout:2500})
 log('open-notice',{visible:await msg.isVisible()})
 await u.shot('step-1',150)
})