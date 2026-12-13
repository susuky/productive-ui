const {open,snap,aliases,sizes,txt,json,read,orig,stable,fs,wait}=require('./base.cjs');
const {execFileSync}=require("node:child_process");
const button=(p,name)=>p.getByRole('button',{name});
const aria=p=>p.locator('body').ariaSnapshot();
const block=(s)=>s.split('\n').filter(x=>/dialog|button|textbox|status|alert/.test(x)).slice(-17).join('\n');
function ops(p,a,steps=[]){
 const mobile=p.viewportSize().width<700;
 const go=async(name,root=p)=>{let l=button(root,name).first();steps.push([mobile?'touch':'Enter',String(name)]);if(mobile)await l.tap();else await l.press('Enter');await p.waitForTimeout(75)};
 const enter=async(t)=>{let q=p.getByRole('textbox',{name:/Seed time/i}).first();steps.push([mobile?'tap & input':'Control+A & type',t]);if(mobile){await q.tap();await q.fill(t)}else{await q.press('ControlOrMeta+a');await p.keyboard.type(t)}await p.waitForTimeout(70)};
 const edit=async(id='S001',t='00:31.95',save=true)=>{await go(a==='Q20'?new RegExp('^(?!Move|Scratch).*'+id):a==='Q23'?new RegExp('^Edit heat.*'+id):new RegExp('^Edit seed time.*'+id));await enter(t);if(save)await go(/^Save time/)};
 const scratch=async()=>{if(a==='Q23'){await go(/^Edit heat.*S006/);await go(/^Scratch$/)}else if(a==='Q17'){await go(/^Actions for.*S006/);await go(/^Scratch swimmer/)}else await go(/^Scratch .*S006/)};
 const swap=async()=>{
 if(a==='Q20'){await go(/^Move or swap Mila/);await go(/^5 Ava.*S001/)}
 if(a==='Q24'){await go(/^Swap or move .*S003/);await go(/^Heat 2 lane 5 .*S001/)}
 if(a==='Q23'){await go(/^Edit heat.*S003/);await go(/^Move or swap/);let sel=p.getByRole("combobox",{name:/Destination/i});let opts=await sel.getByRole('option').allInnerTexts();let ix=opts.findIndex(k=>/S001|Heat 2.*Lane 5/i.test(k));if(ix<0)throw Error(opts.join('#'));steps.push([mobile?'touch native choice':'End then ArrowUp',opts[ix]]);if(mobile){await sel.tap();await sel.selectOption({index:ix})}else{await sel.press("End");for(let k=opts.length-1;k>ix;k--)await sel.press("ArrowUp")}await go(/^Swap|^Move/,p.getByRole('dialog'))}
 if(a==='Q17'){await go(/^Swap lanes/);await go(/^Select .*S003/);await go(/S001.*lane 5/i)}
 };
 return {go,enter,edit,scratch,swap}
}
async function play(b,url,a,i,dir='visual'){
 const size=sizes[i], key=a+'-'+size.join('x'), prefix=dir+'/'+key, p=await open(b,url,a,size),steps=[],{go,edit,scratch,swap}=ops(p,a,steps);
 try{
 await snap(p,prefix+'-initial');
 await edit();await stable(p);txt(prefix+'-time.txt',await aria(p));
 await scratch();await stable(p);txt(prefix+'-scratch.txt',await aria(p));
 await swap();await snap(p,prefix+'-edited');
 const state=await aria(p);
 console.log(key,'dialog',await p.getByRole('dialog').count(),'time',/31.95/.test(state),'scratch',/scratched/i.test(state),'swap',state.indexOf('S001',state.indexOf('Heat 1'))<state.indexOf('S003',state.indexOf('Heat 1')));
 return p;
 }catch(e){await snap(p,prefix+'-error');console.log(key,'ERROR',e.message,block(await aria(p)));txt(prefix+'-error.log',e.stack);await p.context().close()}
 finally{json(prefix+'-actions.json',steps)}
}
module.exports={ops,button,aria,block,play};
