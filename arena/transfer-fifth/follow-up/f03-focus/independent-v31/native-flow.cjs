const {session,sleep,save,actions,cp,path,D,fs}=require('./helpers.cjs');
const {os,native,menu,step}=require('./native.cjs');
const d=process.argv[2]||'os-flow';
session(async({fresh,tab})=>{
 const start=async(b,dir)=>{let t=await actions(await tab(b,0,dir,'native'));await t.keys('Tab','Tab','Enter');await sleep(450);await t.snap('consent');return t};
 let b=await fresh(),t=await start(b,d);
 await menu(t,'tool_open');await t.k('Escape');await sleep(250);await t.snap('escape');await t.show('escape');
 await step(t,'open','tool_open',false,D+'/sapphire.svg');
 const capture=async(t,name)=>{await t.snap(name);let v=await t.data(name);console.log(name,v.map(e=>e[2]))};
 await t.press('#field');await t.press('#palette-toggle');await t.hit(797,810);await t.press('#palette-toggle');await capture(t,'red');
 await t.press('#tool_undo');await capture(t,'undo');await t.press('#tool_redo');await capture(t,'redo');
 await step(t,'cancel-open','tool_open',true);
 await t.press('#tool_undo');await capture(t,'undo-post-open-cancel');await t.press('#tool_redo');await capture(t,'redo-post-open-cancel');
 await step(t,'cancel-save','tool_save_as',true);
 await t.press('#tool_undo');await capture(t,'undo-post-save-cancel');await t.press('#tool_redo');await capture(t,'redo-post-save-cancel');
 let filename=t.out+'/channel.svg';await step(t,'save','tool_save_as',false,filename);console.log('saved',fs.readFileSync(filename,'utf8'));await b.close();
 b=await fresh();t=await start(b,d+'-fresh');
 await step(t,'reopen','tool_open',false,filename);await t.press('#copper');await t.press('#palette-toggle');await t.hit(1170,810);await t.press('#palette-toggle');
 await capture(t,'edit');await t.press('#tool_undo');await capture(t,'undo');await t.press('#tool_redo');await capture(t,'redo');await t.press('#tool_undo');await capture(t,'restored');await b.close();
},true)
