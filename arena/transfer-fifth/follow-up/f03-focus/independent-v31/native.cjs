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
 await menu(t,id);await t.snap(name+'-before');await t.k('Enter');let focus=await native(t,name+'-picker');
 const chooser=os('search','--onlyvisible','--name','.').split('\n').find(w=>!/Chrome for Testing/.test(os('getwindowname',w)));if(!chooser)throw Error('missing OS picker');os('windowfocus','--sync',chooser);await sleep(220);
 if(cancel)os('key','Escape');
 else if(id==='tool_open'){os('key','ctrl+l');await sleep(175);os('type','--delay','1',path.resolve(filename));await sleep(170);os('key','Return')}
 else{os('key','ctrl+a');os('type','--delay','1',path.resolve(filename));await sleep(230);await native(t,name+'-filename');os('key','Return')}
 await sleep(600);await native(t,name+'-after');await t.snap(name+'-page');console.log(name,await t.data(name+'-data'));console.log('focus',await t.show('after'));
}
if(require.main===module)session(async({fresh,tab})=>{
 let b=await fresh(),t=await actions(await tab(b,0,process.argv[2]||'os-scout','native'));
 await t.keys('Tab','Tab','Enter');await sleep(450);await t.snap('consent');await menu(t,'tool_open');await t.k('Escape');await sleep(250);await t.snap('escape');console.log('afterEsc',await t.show('escape'));
 await step(t,'open','tool_open',false,D+'/sapphire.svg');
 let elems=await t.data('baseline');if(!elems.length)throw Error('no file');
 await t.press('#field');await t.press('#palette-toggle');await t.hit(677+24,810);await t.snap('fill');await t.press('#palette-toggle');
 await step(t,'save','tool_save_as',false,t.out+'/local-copy.svg');
},true);
module.exports={os,native,menu,step};
