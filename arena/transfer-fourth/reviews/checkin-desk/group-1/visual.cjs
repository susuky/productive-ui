const {Work,serve,names,sizes,write,fs}=require('./work.cjs');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
serve(async (fresh,b,base)=>{
const sessions=[];let run=process.env.SERIES||'visual';
for(const a of names){
 let pending=[];
 for(const [s,dims] of sizes.entries()){
 if(process.argv.length>2&&!process.argv.slice(2).includes(a+'-'+s))continue;
 let p=await fresh(a,s),u=new Work(p,a,s,run+'/'+a+'/'+dims.join('x'));sessions.push(u);
 pending.push(u.start().then(async()=>{u.ready=true;console.log(a,s,'OK',await u.position())}).catch(async e=>await u.error(e)))
 }
 await Promise.all(pending)
}
write(run+'/ready.json',sessions.map(u=>({alias:u.a,size:u.s,ready:!!u.ready})));
console.log('VISUAL COMPLETE',run);
if(!process.env.NO_NEXT){
 for(let i=0;i<1500&&!fs.existsSync('visual-first.json');i++)await wait(1000);
 if(!fs.existsSync('visual-first.json'))throw Error('visual-first required');
 for(let i=0;i<1200&&!fs.existsSync('next.cjs');i++)await wait(1000);
 if(fs.existsSync('next.cjs'))await require('./next.cjs')(sessions,fresh,b,base);
}
})
