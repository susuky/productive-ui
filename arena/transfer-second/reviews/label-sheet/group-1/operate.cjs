const {shot,write}=require('./base.cjs');
const label='Studio pass · team B';
const role=(p,r,name)=>p.getByRole(r,{name,exact:typeof name==='string'});
const btn=(p,name)=>role(p,'button',name);
const field=(p,k)=>['Text','Printed date'].includes(k)?role(p,'textbox',k):role(p,'spinbutton',new RegExp('^'+k+'( mm)?$'));
const enterLog=(s,what,desc)=>{(s.events ||= []).push([what,desc]);if(s.log)write(s.log,s.events)};
async function tabTo(s,loc,rev=false){
 const {p}=s;
 if(!await loc.count())throw Error('未顯示 '+loc);
 for(let i=0;i<85;i++){
  if(await loc.and(p.locator(':focus')).count()){enterLog(s,'tab',[(rev?'-':'+')+i,loc.toString()]);return}
  await p.keyboard.press(rev?'Shift+Tab':'Tab')
 }
 throw Error('Tab未到達 '+loc)
}
async function act(s,loc,rev=false){
 if(s.touch)await loc.tap();else{await tabTo(s,loc,rev);await s.p.keyboard.press('Enter')}
 enterLog(s,s.touch?'tap':'Enter',loc.toString());await s.p.waitForTimeout(100)
}
async function choose(s,label,screen){
 const p=s.p;
 if(s.touch&&s.name==='Q04'){
 await act(s,btn(p,/^Stickers( [0-9]+)?$/));if(screen)await shot(p,screen)
 }
 await act(s,btn(p,label));
}
async function set(s,k,v,rev=false){
 const {p}=s,l=field(p,k);
 if(s.touch){await l.tap();await l.selectText();await p.keyboard.insertText(String(v))}else{
 await tabTo(s,l,rev);await p.keyboard.press('Control+a');await p.keyboard.insertText(String(v))
 }
 await p.keyboard.press('Enter');await p.waitForTimeout(120);
 enterLog(s,'input',[k,v,await l.inputValue()]);
}
async function shortEdit(s,prefix){
 await choose(s,/Studio pass.*03-21/,prefix+'/stickers');
 await shot(s.p,prefix+'/selected');
 await set(s,'X',111);await set(s,'Y',16);await set(s,'Text',label,true);
}
module.exports={label,role,btn,field,enterLog,tabTo,act,choose,set,shortEdit}
