const {session,sleep,save,actions,cp,path,D}=require('./helpers.cjs');
const os=(...args)=>cp.execFileSync('xdotool',args,{encoding:'utf8'}).trim();
async function native(t,name){
 await sleep(520);let v=os('search','--onlyvisible','--name','.').split('\n').map(w=>[w,os('getwindowname',w)]);
 let focus=os('getwindowfocus','getwindowname');console.log(name,JSON.stringify(v),focus);t.log(name,v,focus);cp.execFileSync('import',['-window','root',t.out+'/'+name+'.png']);return focus;
}
async function menu(t,id){
 let {p,k,show,keys,until,snap,log}=t;
 let f=await show('before-menu'),first=f[1]==='inner'&&f[0]==='BUTTON';let count=await until(f=>f[0]==='BUTTON'&&f[1]==='inner','Tab',40);
 let picked=await keys('Enter');await sleep(350);picked=await show('expanded');log('menu expanded',count,picked);
 if(picked[1]!=='tool_clear'){await snap('menuErr');throw Error('menu start: '+picked)}
 await until(f=>f[1]===id,'ArrowDown',10);
}
async function step(t,name,id,cancel,filename){
 await t.hit(47,17);await t.snap(name+'-before');await t.press('#'+id);let focus=await native(t,name+'-picker');
 const chooser=os('search','--onlyvisible','--name','.').split('\n').find(w=>!/Chrome for Testing/.test(os('getwindowname',w)));if(!chooser)throw Error('missing OS picker');os('windowfocus','--sync',chooser);await sleep(220);
 if(cancel)os('key','Escape');
 else if(id==='tool_open'){os('key','ctrl+l');await sleep(175);os('type','--delay','1',path.resolve(filename));await sleep(170);os('key','Return')}
 else{os('key','ctrl+a');os('type','--delay','1',path.resolve(filename));await sleep(230);await native(t,name+'-filename');os('key','Return')}
 await sleep(600);await native(t,name+'-after');await t.snap(name+'-page');console.log(name,(await t.data(name+'-data')).map(e=>e[2]));await t.show('after');
}

const {flow}=require('./palette-visible.cjs');
session(async({fresh,tab})=>{
 for(let i of [2,1]){
  let d=(process.argv[2]||'os-phone')+i,b=await fresh(),t=await actions(await tab(b,i,d,'native')),x=await flow(t);try{
   await x.init();await t.hit(48,17);await t.k('Escape');await t.snap('escape');await step(t,'open','tool_open',false,D+'/sapphire.svg');
   await t.press('#field');await t.press('#palette-toggle');await x.fill();await t.press('#palette-toggle');await x.cap('fill');await x.undo('initial');await x.redo('initial');
   await step(t,'cancel-open','tool_open',true);await x.undo('post-open-cancel');await x.redo('post-open-cancel');
   await step(t,'cancel-save','tool_save_as',true);await x.undo('post-save-cancel');await x.redo('post-save-cancel');
   let file=t.out+'/beacon'+i+'.svg';await step(t,'save','tool_save_as',false,file);
   await b.close();b=await fresh();t=await actions(await tab(b,i,d+'-fresh','native'));x=await flow(t);await x.init();await step(t,'reopen','tool_open',false,file);await t.press('#copper');await t.press('#palette-toggle');await x.fill(1);await t.press('#palette-toggle');await x.cap('new-color');await x.undo('new-color');await x.redo('new-color');await x.undo('restore')
  }catch(e){console.error(i,e.stack);await t.snap('stopped')}finally{await b.close()}
 }
},true)
