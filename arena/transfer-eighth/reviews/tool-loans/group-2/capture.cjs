const {runner,save,here,root,sample,all,sizes,wait,path,fs}=require('./runtime.cjs');
const adapters=require('./controls.cjs');
const settled=4800;
runner(async({open,browser})=>{
for(const alias of process.argv.slice(2)){
const a=adapters[alias];await Promise.all(sizes.map(async size=>{
let actions=[],z=await open(alias,size,actions),folder=path.join(here,'visual',alias,size.join('x')),steps=[],json=path.join(folder,'transfer.json');
fs.mkdirSync(folder,{recursive:true});
const c={alias,configuredViewport:size,...await z.view(),settleMs:settled,deviceScaleFactor:1,isMobile:z.phone,hasTouch:z.phone,browser:browser.version(),locale:'en-US',steps};
const record=()=>save(path.join(folder,'observed.json'),c);
const start=Date.now();
async function snap(action){let step=steps.length+1;await wait(settled);let screenshot='step-'+step+'.png';await z.shot(path.join(folder,screenshot));let body=await z.p.locator('body').innerText();let view=await z.view();steps.push({step,status:'observed',action,actions:actions.splice(0),screenshot,...view,at:new Date().toISOString(),elapsedMs:Date.now()-start,excerpt:step===2?body.slice(-440):body.slice(0,440)});record();console.log(alias,size[0],step,body.slice(0,72).replace(/\s+/g,' '))}
try{
await a.load(z,sample);await snap('Open sample.json');
await a.basket(z);await snap('M-001 + T-002 and T-003, due 2026-12-21, note Bench repair, before commit');
await a.commit(z);await a.ret(z,'T-002');await a.search(z,'M-001');await snap('Commit, return T-002, find M-001');
await a.out(z,json);await z.close();z=await open(alias,size,actions);await a.load(z,json);await a.ret(z,'T-003');await snap('Download JSON, open file in a new context, return T-003');
}catch(e){let reason=e.message.slice(0,740);console.error(alias,size[0],reason);await wait(500);await z.shot(path.join(folder,'first-blocked.png'));await z.dump(16,254);steps.push({step:steps.length+1,status:'blocked',reason,actions,screenshot:'first-blocked.png',...await z.view()});while(steps.length<4)steps.push({step:steps.length+1,status:'unobserved',reason:'Previous action interrupted'});record();process.exitCode=1}finally{await z.close()}
}));
}
})
