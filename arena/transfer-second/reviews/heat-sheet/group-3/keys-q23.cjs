const {open,snap,aliases,sizes,txt,json,read,orig,stable,fs,wait,path}=require('./base.cjs');
const {ops,aria,button,block}=require('./visual.cjs');
const {choose,dismiss,download}=require('./handoff.cjs');
async function tabTo(p,l,log,label){
 await l.waitFor({state:'visible'});for(let n=0;n<85;n++){
 if(await l.evaluate(x=>x===document.activeElement)){log.push({target:label,tabs:n});return}
 await p.keyboard.press('Tab');
 }throw Error('Tab unreachable '+label)
}
async function keys(b,url,dir='keyboard'){
 fs.mkdirSync(dir,{recursive:true});
 for(const a of ['Q23']){
 let p=await open(b,url,a),pre=dir+'/'+a,log=[];
 let key=async name=>{log.push(name);await p.keyboard.press(name)};
 let enter=async(name,root=p)=>{await tabTo(p,button(root,name).first(),log,String(name));await key('Enter');await p.waitForTimeout(100)};
 try{
 await enter(a==='Q20'?/^Ava Chen.*S001/:a==='Q23'?/^Edit heat.*S001/:/^Edit seed.*S001/);
 await tabTo(p,p.getByRole('textbox').first(),log,'Seed time');await key('Control+a');await p.keyboard.type('00:31.95');log.push('00:31.95');await enter(/^Save time/);
 if(a==='Q17'){await enter(/^Actions .*S006/);await enter(/^Scratch swimmer/)}
 else if(a==='Q23'){await enter(/^Edit heat.*S006/);await enter(/^Scratch$/)}
 else await enter(/^Scratch .*S006/);
 if(a==='Q20'){await enter(/^Move or swap Mila/);await enter(/^5 Ava.*S001/)}
 if(a==='Q24'){await enter(/^Swap or move .*S003/);await enter(/^Heat 2 lane 5 .*S001/)}
 if(a==='Q23'){await enter(/^Edit heat.*S003/);await enter(/^Move or swap/);await tabTo(p,p.getByRole('combobox'),log,'Destination');await key('End');await key('ArrowUp');await enter(/^Swap|^Move/,p.getByRole('dialog'))}
 if(a==='Q17'){await enter(/^Swap lanes/);await enter(/^Select .*S003/);await enter(/S001.*lane 5/i)}
 await snap(p,pre+'-tab');await download(p,a,'json',pre+'-tab');console.log(a,'tab reached')
 }catch(e){console.log(a,'keyboard',e.message);txt(pre+'-error.log',e.stack);await snap(p,pre+'-error')}
 finally{json(pre+'-steps.json',log);await p.context().close()}
 }
}
async function fill(b,url,dir='extra'){
 for(const a of ['Q23']){
 let p=await open(b,url,a),pre=dir+'/'+a,log=[],{go,scratch,edit}=ops(p,a,log);
 try{
 await edit();await scratch();await stable(p);
 if(a==='Q17'){await go(/^Swap lanes/);await go(/^Select .*S003/);await go(/Vacant.*Heat 1 lane 2|Heat 1 lane 2.*Vacant/i)}
 if(a==='Q23'){await go(/^Edit heat.*S003/);await go(/^Move or swap/);let s=p.getByRole('combobox');await s.press('Home');await s.press('ArrowDown');await s.press('ArrowDown');await go(/^Move swimmer$/,p.getByRole('dialog'))}
 if(a==='Q20'||a==='Q24'){await go(/^(Move or swap|Swap or move).*Mila/);txt(pre+'-moveMenu.txt',await aria(p));await go(/vacant|empty/i,p.getByRole('dialog'))}
 await snap(p,pre+'-filled');await download(p,a,'json',pre+'-filled');await dismiss(p);await go(/^Undo/);await snap(p,pre+'-fillUndo');await download(p,a,'json',pre+'-fillUndo');
 console.log(a,'fill done');
 }catch(e){console.log(a,'fill',e.message,(await aria(p)).split('\n').filter(l=>/lane 2|vacant|dialog|move here/i.test(l)).slice(-8));txt(pre+'-fillError.log',e.stack);await snap(p,pre+'-fillError')}
 finally{json(pre+'-fillStepsFixed.json',log);await p.context().close()}
 }
}
async function q17(b,url,dir='extra'){
 let a='Q17',p=await open(b,url,a),pre=dir+'/'+a;
 try{await choose(p,a,pre+'-added.json');await ops(p,a).go(/^Import meet$/,p.getByRole('dialog'));await stable(p);await download(p,a,'csv',pre+'-addedAgain');await download(p,a,'json',pre+'-addedAgain');console.log(a,'added reexport')}
 finally{await p.context().close()}
}
module.exports={keys,fill,q17};
