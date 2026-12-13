const {play,scene,order,viewports,input,save}=require('./base.cjs'),{audit}=require('./audit.cjs')
async function desk(o){
 const {a,p,d,w,h,log,act,shot,btn,key,txt}=o,{open,edit,change,wait,route,expand,mark,list,go,note,current,raw,search,hist,surface,controls,firstTap}=audit(o)
 await open('載入 JSON');await shot('load');await raw('01-original',4)
 await search('02');await expand()
 await change(edit(4),'7');await surface('03 changed');await shot('03-changed');await hist('03',[4,7])
 await route();await expand();await surface('04 from Code');await shot('04-tree')
 await mark(7,'西區留兩本');await mark(1,'東區只展示');await shot('05-both');log('05 both',await controls())
 await act(edit(3));await wait();await surface('06 elsewhere')
 await go('西');await surface('06 west');await shot('06-west');await go('東');await surface('06 east');await shot('06-east')
 await go('西');await note('西區留三本');await go('東');await act(current.getByRole('button',{name:'移除書籤'}));await wait(205);await shot('07-removed');log('07 removed',await controls())
 await raw('07-without-east',7);if(await current.getByRole('button',{name:'復原移除'}).isVisible()){await act(current.getByRole('button',{name:'復原移除'}));await wait();log('07 inline restore',await current.ariaSnapshot());if(!((await current.ariaSnapshot()).includes('東區只展示')))await note('東區只展示')}else await mark(1,'東區只展示');await shot('07-restored');log('07 restored',await controls())
 await raw('08-edited',7);await go('西');await surface('09 selected');await shot('09-west');await raw('09-work',7,true)
 const ok=await firstTap('desktop-first',7,8);if(ok){await hist('desktop-extra',[7,8]);await firstTap('desktop-reverse',8,7,'end')}
}
if(require.main===module)play(async b=>{for(const a of order)await scene(b,a,viewports[0],'-send',desk)})
module.exports={desk}
