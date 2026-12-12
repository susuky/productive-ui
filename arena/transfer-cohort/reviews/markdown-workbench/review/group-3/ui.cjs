const {input,root}=require('./common.cjs');
const path=require('node:path');
const button=(p,name)=>p.getByRole('button',{name}).first();
const mobile=p=>p.viewportSize().width<500;
const press=async(p,l)=>{
 if(mobile(p))await l.tap();else{await l.focus();await p.keyboard.press('Enter')}
 await p.waitForTimeout(155)
};
const hit=(p,n)=>press(p,button(p,n));
async function load(p,source=path.join(root,'original/handout.md')){
 if(!(await button(p,/^Open\b/i).isVisible()))await hit(p,/More options/);
 const open=p.getByRole('button',{name:/^Open\b/i}).or(p.getByRole('menuitem',{name:/^Open\b/i})).first();
 const [fc]=await Promise.all([p.waitForEvent('filechooser'),press(p,open)]);await fc.setFiles(source);await p.waitForTimeout(350);
}
async function nav(p){
 if(!await button(p,/Notes/).isVisible())await hit(p,/^Chapters/);
 await p.waitForTimeout(200)
}
const note=(p,i)=>p.getByRole('button',{name:/\bNotes\b/}).filter({hasNotText:/Field notes/i}).nth(i);
const add=(p)=>hit(p,/^Add bookmark$|^Bookmark current position$/i);
module.exports={button,mobile,press,hit,load,nav,note,add};
