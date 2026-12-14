const {suite,screen,site,upstream,A}=require('./lib.cjs')
async function run(u){
 const {p,act,snap,open,save,shot,emit}=u;await open(A,'plate');await snap('opened');
 for(const [i,id] of ['#tool_save','#tool_save_as','#tool_save'].entries()){
 await shot('before'+i);await act('#main_button');const vis=await p.locator(id).isVisible();await shot('after'+i);emit('menu '+i,{vis,stillVisible:await p.locator(id).isVisible()});
 if(!await p.locator(id).isVisible())await act('#main_button');await u.transfer('case'+i+'.svg',id);await snap('downloaded '+i)
 }}
suite(async(b,s)=>{for(const [name,src] of [['frozen',site],['original',upstream]])await screen(b,s,run,name,src)})
