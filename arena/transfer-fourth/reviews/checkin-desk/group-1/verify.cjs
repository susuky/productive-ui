const {Work,originalNote,firstNote,returnNote,serve,stable,write,now,aria,names,sizes,data,home,sample,fs,path}=require('./confirm.cjs');
if(!fs.existsSync('first-judgments.json'))throw Error('first judgments required');
const category=process.env.CHECK_SERIES||'numbers';
const runNames=names.filter(a=>process.argv.length<3||process.argv.slice(2).includes(a));
async function persisted(p,fn){const key=sample.format,raw=await p.evaluate(k=>localStorage.getItem(k),key);write(fn,raw?JSON.parse(raw):null)}
async function list(u,tag){
 const pattern=/^開啟.*C1\d\d/;
 const labels=await u.p.getByRole('button',{name:pattern}).allInnerTexts();
 const tickets=(await u.snapshot()).split('\n').filter(t=>/button "開啟.*C1\d\d/.test(t)).map(t=>t.match(/C1\d\d/)[0]);
 u.rec('list',{tag,labels,tickets});
 await persisted(u.p,u.folder+'/'+tag+'.json')
}
async function upgrade(fresh,base,a,folder){
 const p=await fresh(a,0,async q=>{
 await q.goto(base+'/original/index.html');await stable(q);
 const old=new Work(q,'original',0,folder+'/legacy');await old.openImport();await old.shot('01-legacy');
 await persisted(q,folder+'/01-before.json')
 });
 const u=new Work(p,a,0,folder+'/upgrade');
 try{
 await u.shot('01-upgrade');await persisted(p,folder+'/01-after.json');
 u.rec('read form',{notes:await u.role('textbox',/備註/).inputValue(),checked:await u.role('checkbox').isChecked()});await u.file('01-upgrade');
 }catch(e){await u.error(e)}finally{await p.context().close()}
}
async function guided(u){
 const p=u.p;
 await u.openImport();await u.file('02-immediate');
 await u.undo('03-undo');await u.file('03-undone');
 await u.menuTo(/^匯入活動/);await u.openImport();await u.shot('03-confirm');
 const confirm=p.getByRole('dialog').last().getByRole('button',{name:/^(確認匯入|匯入活動|取代目前活動)$/}).first();
 if(await confirm.isVisible())await u.activate(confirm,'確認重新匯入');
 await u.shot('03-restored');await u.file('03-restored');
 await u.choose('status',1,'04-five');await list(u,'04-five');
 await u.query('Jordan','04-jordan');await list(u,'04-jordan');
 await u.query('hARboR','04-harbor');await list(u,'04-harbor');
 await u.choose('session',0,'04-all-sessions');await list(u,'04-all-sessions');
 await u.choose('status',0,'04-all-status');await list(u,'04-all-status');
 await u.query('Jordan','04-both');await list(u,'04-both');await u.file('04-both');
 await u.query('李佳怡','05-duplicate');await list(u,'05-duplicate');await u.openRow('C111');await u.shot('05-open');await u.file('05-open');
 await u.choose('session',2,'06-pm');await u.query('','06-ready');await u.openRow('C111');
 await u.edit(firstNote,'06-save');await u.shot('06-first');await persisted(p,u.folder+'/06-first.json');
 return u.desktopFromActive({raw:true})
}
serve(async (fresh,b,base)=>{
const go=async (u,f,tag)=>{
 try{const result=await f(u);console.log(u.a,u.s,tag,'done');return result}
 catch(e){await u.error(e);console.log('failed',u.folder,e.stack)}
 finally{await u.p.context().close()}
};
const open=async(a,s,folder)=>new Work(await fresh(a,s),a,s,folder);
for(const a of runNames){
 const folder=category+'/'+a;
 if(!process.env.FROM_HANDOFF)await upgrade(fresh,base,a,folder);
 let f=process.env.FROM_HANDOFF?path.resolve(process.env.FROM_HANDOFF,a,'1440x900/native/09-handoff/checkin.json'):await go(await open(a,0,folder+'/1440x900'),guided,'desk');
 if(!f)continue;
 const legacy=go(await open('original',0,folder+'/original-9'),u=>u.originalHandoff(f),'legacy-9');
 const handoffs=await Promise.all(sizes.slice(1).map(async (v,i)=>go(await open(a,i+1,folder+'/'+v.join('x')),u=>u.receivePhone(f,true),'phone')));
 await legacy;
 for(const ver of [a,'original'])await Promise.all(handoffs.map(async (file,i)=>{
 if(!file)return;
 await go(await open(ver,0,folder+'/'+sizes[i+1].join('x')+'/back-'+ver),u=>u.returnDesk(file),'return-'+sizes[i+1].join('x'))
 }));
}
})
