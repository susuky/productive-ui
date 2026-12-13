const {recipes,titles,write}=require('./browser.cjs')
async function library(s){
 if((s.alias==='V33'&&s.mobile)||s.alias==='V06')await s.press(/^選菜/)
 if(s.alias==='V10'&&s.mobile&&!await s.button('匯入食譜').isVisible())await s.press('食譜')
}
async function select(s,n){
 const title=titles[n]
 if(s.alias==='V06'){if(!await s.role('heading',title).isVisible()){if(s.mobile)await s.press(/^其他/);await s.press(new RegExp('^'+title+' [0-9]+ 份$'))}return}
 if(s.alias==='V22')return s.press(s.role('spinbutton',title+'份數'),'Enter')
 await library(s)
 await s.press(new RegExp('^'+title+' '))
}
async function add(s,n){
 const title=titles[n]
 if(n>0)await library(s)
 if(s.mobile&&s.alias==='V33'&&n===0)await s.press(/^加入備餐 ·/)
 else await s.press({V33:'加入備餐 '+title,V06:new RegExp('^'+title+' .*加入'),V10:'加入「'+title+'」',V22:'加入'+title}[s.alias])
}
function adjuster(s,n,d){
 const verb=d>0?'增加':'減少'
 if(s.alias==='V22')return s.button(verb+titles[n]+'的份數')
 if(s.alias==='V06')return s.page.getByRole('article').filter({has:s.role('heading',titles[n])}).getByRole('button',{name:verb+'一份'})
 return s.button(verb+'一份')
}
async function change(s,n,d){
 for(let i=0;i<Math.abs(d);i++)await s.press(adjuster(s,n,d))
}
async function state(s,path){
 write(path+'.txt',(await s.text())+'\n\n--- UI ---\n'+(await s.snapshot()))
}
async function plan(s,out){
 await s.choose(/^匯入食譜/,recipes)
 await state(s,out+'-import')
 for(const [n,d] of [1,-1,-2,1].entries()){
  await add(s,n)
  await change(s,n,d)
 }
 await select(s,1)
}
module.exports={library,select,add,adjuster,change,state,plan}
