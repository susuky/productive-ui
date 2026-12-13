const {fs,path,root,load,products,sizes,input,settle,snapshot,open,run,save}=require('./common.cjs')
const {ui}=require('./actions.cjs')
const names=input.map(f=>load(f).title)
function plan(p,v,f=''){
 const {act,btn,read,recipes,upload,record,trace}=ui(p,v,f),mobile=p.viewportSize().width<500,a=v.alias
 const openBook=async()=>{if(a==='V04'){if(!await btn(/^加入菜單/).count())await act(/^挑選食譜$/)}else if(mobile&&['V35','V32'].includes(a)&&!await btn(/^加入備餐.*檸檬蛋/).count())await act(/^食譜庫$/)}
 const add=async i=>{await openBook();await act(new RegExp('^加入.*'+names[i]));await settle(p,140);if(a==='V04'&&await p.getByRole('dialog').count()){await act(/^完成/);await settle(p)}}
 const edit=async delta=>{if(!delta)return;if(!mobile){const box=p.getByRole(a==='V35'?'textbox':'spinbutton');const n=Number(await box.inputValue())+delta;await act(box,'focus');await p.keyboard.press('Control+a');await p.keyboard.type(String(n));await p.keyboard.press('Enter');record('type+enter',n);await settle(p,120);return}for(let i=0;i<Math.abs(delta);i++)await act(delta>0?/^增加一份$/:/^減少一份$/)}
 const four=async()=>{for(const [i,d] of [[0,1],[1,0],[2,-2],[3,1]]){await add(i);await edit(d)}}
 const choose=async i=>{if(mobile&&a==='V35')await openBook();const name=names[i];if(mobile&&a==='V04'){await act(/^切換菜色/);await settle(p);if(f)await snapshot(p,f+'-choose');await act(new RegExp('^(?!移除).*'+name));return}await act(new RegExp(({V04:'^切換到 ',V32:'^',V35:'^',V30:'^'})[a]+name+(a==='V35'?' 已安排':' [0-9]+ 份$')));await settle(p)}
 return {openBook,add,edit,four,choose,act,btn,read,recipes,upload,record,trace}
}
module.exports={plan,names}

