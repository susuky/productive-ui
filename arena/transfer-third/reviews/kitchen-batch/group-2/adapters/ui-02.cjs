const {fs,path,root,out,read,entries,sizes,inputs,titles,write,session,settle,aria,shot}=require('./browser.cjs')
const B=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
const phone=p=>p.viewportSize().width<600
async function press(p,x){
 const b=typeof x==='string'||x instanceof RegExp?B(p,x):x
 if(phone(p)){
   const pos=await b.boundingBox()
   if(pos&&pos.y>=-1&&pos.y+pos.height<=p.viewportSize().height&&pos.x>=0&&pos.x+pos.width<=p.viewportSize().width){
     await p.touchscreen.tap(pos.x+pos.width/2,pos.y+pos.height/2)
   } else await b.tap()
 }
 else {await b.scrollIntoViewIfNeeded();await b.press('Enter')}
 await p.waitForTimeout(130)
}
async function upload(p,files=inputs,work=false){
 const [picker]=await Promise.all([p.waitForEvent('filechooser'),press(p,work?/開啟工作檔/:/匯入食譜/)])
 if(files.length>1&&!picker.isMultiple())throw new Error('single picker')
 await picker.setFiles(files)
 await settle(p)
}

const spin=(p,i)=>p.getByRole('spinbutton',{name:new RegExp(titles[i])})
async function add(p,a,ids){
 if(a==='V27'){
   if(await B(p,'挑選食譜').isVisible())await press(p,'挑選食譜')
   for(const i of ids){
    if(phone(p))await p.getByText(titles[i]).first().tap()
    else await p.getByRole('checkbox',{name:new RegExp(titles[i])}).press('Space')
   }
   await press(p,/加入備餐/)
 } else for(const i of ids){
   const title=titles[i]
   const entry={V18:'加入'+title,V09:'加入「'+title+'」',V05:'加入備餐 '+title}[a]
   if(phone(p)&&!(await B(p,entry).isVisible()))await press(p,{V09:/食譜庫與匯入/,V05:/^食譜庫/,V18:'選菜'}[a])
   await press(p,entry)
   if(phone(p))await p.waitForTimeout(250)
 }
}
async function select(p,a,i){
 const t=titles[i]
 if(phone(p)&&['V27','V09'].includes(a)){
   if(await spin(p,i).isVisible())return
   await press(p,/^切換菜色/)
   if(a==='V27')await press(p,new RegExp('^'+t+' .*份'))
   else await press(p,'切換至「'+t+'」')
 } else if(a==='V18'){
   if(await spin(p,i).isVisible())return
   await press(p,new RegExp('^'+t+' .*份'))
 } else await press(p,{V27:'選取'+t,V09:'調整「'+t+'」',V05:'調整 '+t}[a])
}
async function adjust(p,a,i,to){
 if(!(await spin(p,i).isVisible()))await select(p,a,i)
 const before=Number(await spin(p,i).inputValue())
 const d=to-before,dir=d>0?'增加':'減少'
 for(let j=0;j<Math.abs(d);j++)await press(p,a==='V18'?dir+'一份':new RegExp('^'+dir+'.*'+titles[i]+'.*份數'))
 const after=Number(await spin(p,i).inputValue())
 if(after!==to)throw Error(titles[i]+' wanted '+to+' got '+after)
}
async function prepare(p,a,name){
 await upload(p)
 write(name+'-import.txt',await aria(p))
 if(a==='V27')await add(p,a,[0,1,2,3])
 for(let i=0;i<4;i++){
   if(a!=='V27')await add(p,a,[i])
   await adjust(p,a,i,[3,1,2,2][i])
 }
 await select(p,a,1)
 await p.waitForTimeout(700)
}
module.exports={fs,path,root,out,read,entries,sizes,inputs,titles,write,session,settle,aria,shot,B,phone,press,upload,add,adjust,select,prepare,spin}
