const {fs,products,sizes,run,open,snap,save,settle}=require('./harness.cjs')
const btn=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
const field=(p,k)=>k==='Text'||k==='Printed date'?p.getByRole('textbox',{name:k,exact:true}):p.getByRole('spinbutton',{name:new RegExp('^'+k+'( mm| in degrees)?$','i')})
async function tabTo(p,loc){
  for(let i=0;i<=100;i++){
    if(await loc.and(p.locator(':focus')).count()) return i
    await p.keyboard.press('Tab')
  }
  throw Error('Tab 未到 '+loc)
}
async function act(o,loc){
 let {p,mobile}=o
 if(mobile)await loc.tap()
 else {await tabTo(p,loc);await p.keyboard.press('Enter')}
 await p.waitForTimeout(110)
}
async function edit(o,k,v){
 const {p,mobile}=o, f=field(p,k)
 if(mobile){await f.tap();await f.fill(String(v))}
 else {await tabTo(p,f);await p.keyboard.press('Control+a');await p.keyboard.insertText(String(v))}
 await p.keyboard.press('Enter')
 await p.waitForTimeout(90)
}
async function select(o,label,proof){
 const {a,p,mobile}=o
 if(mobile&&(a==='Q21'||a==='Q01'))await act(o,btn(p,a==='Q21'?/^Choose sticker/:/^Stickers/))
 if(proof)await snap(p,proof)
 const pattern=label==='studio-21'?/Studio pass.*2027-03-21/i:label==='studio-20'?/Studio pass.*2027-03-20/i:new RegExp(label,'i')
 const b=btn(p,pattern).filter({visible:true})
 if(await b.count()!==1)throw Error('選取失敗 '+label+'，符合 '+await b.count()+' 個')
 await act(o,b)
}
async function exact(o,proof){
 await select(o,'studio-21',proof)
 let {p}=o
 if(await field(p,'Printed date').inputValue()!=='2027-03-21') throw Error('未選取 3/21')
 for(let [k,v] of [['X',111],['Y',16],['Text','Studio pass · team B']]) await edit(o,k,v)
}
async function observe(o){
 let {p}=o, f={}
 for(let k of ['Text','Printed date','X','Y','Width','Height','Rotation']) f[k]=await field(p,k).inputValue()
 return f
}
module.exports={act,btn,field,tabTo,edit,select,exact,observe}

