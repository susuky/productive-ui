// Run from review/group-3 with node replay.cjs. Originals and saved judgments stay in place.
const {suite,open,snap,aliases,sizes,txt,json,read,orig,stable,fs,wait,path}=require('./base.cjs');
const {execFileSync}=require('node:child_process');
const tools=require('./visual.cjs');
const transfer=require('./handoff.cjs');
const resume=require('./resume.cjs');
const py=f=>execFileSync('python3',[path.join(__dirname,f)],{stdio:'inherit'});
const replayDirectory=path.join(__dirname,'replay-'+new Date().toISOString().replaceAll(':','-'));
fs.mkdirSync(replayDirectory);process.chdir(replayDirectory);console.log(replayDirectory);
suite(async(b,url)=>{
 const pages={};
 for(const a of aliases)for(let i=0;i<sizes.length;i++){
  const p=await tools.play(b,url,a,i);
  if(!p)throw Error('短編輯失敗 '+a+' '+sizes[i]);
  if(i===0)pages[a]=p;else await p.context().close()
 }
 py('grids.py');
 for(const a of aliases){
  const old=pages[a],ctx=old.context();await old.close();const p=pages[a]=await open(b,url,a,sizes[0],ctx);
  await snap(p,'work/'+a+'-reopened');await tools.ops(p,a).go(/^Transfer|^Export/);await snap(p,'work/'+a+'-export-menu');
 }
 const stage=await transfer.dohandoff(pages,url);
 try{await resume.resume(stage,url);await resume.raw(b,url)}finally{await stage.c.close()}
 for(const a of aliases){
  const p=pages[a];
  if(await tools.button(p,/^Entries/).count()){await tools.ops(p,a).go(/^Entries/);await snap(p,'work/'+a+'-entries')}
  await p.context().close()
 }
 py('pdfgrids.py');
 await require('./flow.cjs').run(b,url);
 await require('./extra.cjs').extra(b,url);
 const keyboard=require('./keys.cjs');
 await keyboard.keys(b,url);
 await keyboard.fill(b,url);
 if(fs.existsSync('extra/Q23-fillError.log'))await require('./keys-q23.cjs').fill(b,url);
 await keyboard.q17(b,url);
 await require('./mobile.cjs').run(b,url);
 await require('./originals.cjs').originals(b,url);
 py('long-team.py');
 for(const script of ['audit.py','results.py']){
  const body=fs.readFileSync(path.join(__dirname,script),'utf8').replaceAll("'../../","'../../../");
  execFileSync('python3',['-c',body],{stdio:'inherit'});
 }
}).catch(e=>{console.error(e);process.exitCode=1});
