const {make,shot,write,names,ports,fs,path,mkdir}=require('./base.cjs');
const {btn,act,enterLog}=require('./operate.cjs');
const {transfer,reopen}=require('./flow.cjs');
const stage=process.argv[2]||'revisit';
const actions=async(s,d,k)=>{
 await shot(s.p,d+'/'+k);await act(s,s.p.locator('summary'));
 const [f]=await Promise.all([s.p.waitForEvent('download',{timeout:8500}),act(s,btn(s.p,'Export JSON'))]);await f.saveAs(d+'/'+k+'.json');enterLog(s,'download',[f.suggestedFilename(),d+'/'+k+'.json']);
};
make(async open=>{for(const a of names)for(const state of ['edited','original']){
 const d=stage+'/'+a+'/'+state;mkdir(d);const s=await open(a,ports[0]);s.log=d+'/route.json';
 try{
 if(state==='edited')await transfer(s,'tests2/'+a+'/front.json');
 await act(s,btn(s.p,/^Spare/));await reopen(s,d);
 if(state==='edited'){
 const p=s.p;
 const [beforeprint]=await Promise.all([p.evaluate(()=>new Promise(r=>{window.addEventListener('beforeprint',()=>r(true),{once:true});setTimeout(()=>r(false),4000)})),act(s,btn(p,'Print'))]);
 enterLog(s,'Print Spare on fresh tab',beforeprint);
 await p.pdf({path:d+'/spare.pdf',format:'A4',preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false,scale:1,margin:{top:0,bottom:0,left:0,right:0}});
 write(d+'/spare-printed.svg',await p.locator('#output svg').first().evaluate(e=>e.outerHTML));
 console.log(a,state,'beforeprint',beforeprint)
 }
 await actions(s,d,'before');await transfer(s,'tests2/new.json');await actions(s,d,'new');
 await act(s,btn(s.p,'Undo'));await actions(s,d,'restored');
 await s.p.close();s.p=await s.load();await actions(s,d,'returned');console.log(a,state,'returned')
 }catch(e){write(d+'/error.log',e.stack);await shot(s.p,d+'/failure');console.log(a,state,e.message.slice(0,200))}finally{await s.ctx.close()}
}})
