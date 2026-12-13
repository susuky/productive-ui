const {fs,path,root,load,products,sizes,input,settle,snapshot,open,run,save}=require('./common.cjs')
const {ui}=require('./actions.cjs')
const names=input.map(f=>load(f).title)
function plan(p,v,f=''){
 const {act,btn,read,recipes,upload,record,trace}=ui(p,v,f),mobile=p.viewportSize().width<500,a=v.alias
 const openBook=async()=>{if(a==='V04'){if(!await btn(/^加入菜單/).count())await act(/^挑選食譜$/)}else if(mobile&&['V35','V32'].includes(a)&&!await btn(/^加入備餐.*檸檬蛋/).count())await act(/^食譜庫$/)}
 const add=async i=>{await openBook();await act(new RegExp('^加入.*'+names[i]));await settle(p,140)}
 const edit=async delta=>{for(let i=0;i<Math.abs(delta);i++)await act(delta>0?/^增加一份$/:/^減少一份$/)}
 const four=async()=>{for(const [i,d] of [[0,1],[1,0],[2,-2],[3,1]]){await add(i);await edit(d)}}
 const choose=async i=>{if(mobile&&a==='V35')await openBook();const name=names[i];await act(new RegExp(({V04:'^調整.*',V32:'^查看備餐 ',V35:'^',V30:'^調整 '})[a]+name+(a==='V35'?' 已安排':'')));await settle(p)}
 return {openBook,add,edit,four,choose,act,btn,read,recipes,upload,record,trace}
}
module.exports={plan,names}
if(require.main===module)run(async b=>{for(const v of products){const p=await open(b,v,sizes[0]);const u=plan(p,v)
try{await u.recipes();await u.four()}catch(e){console.log(String(e))}
console.log(v.alias,(await u.read()).split('region "購物清單')[0]);await p.context().close()}})
