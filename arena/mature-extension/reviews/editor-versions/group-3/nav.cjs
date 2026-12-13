const {write,intake,announcement}=require('./env.cjs')
const matches=(r,e)=>e&&[e[2],e[3],e[2]+' '+e[3]].some(s=>r.test(s.trim()))
async function controls(q){return (await q.visible()).filter(e=>['BUTTON','A','INPUT','SUMMARY','LABEL','SELECT'].includes(e[0])||['button','option','menuitem','tab','link'].includes(e[1]))}
async function find(q,r){return (await controls(q)).find(e=>matches(r,e)&&e[6]==='ok')}
async function tap(q,r){const e=await find(q,r);if(!e)throw new Error(r+' → '+ JSON.stringify(await controls(q)));await q.point(e[4],e[5],String(r));return e}
const versions=async q=>tap(q,/^(?:Versions(?: \(Alt\+V\))?|Save or compare versions)$/i)
async function choose(q,r,file){
 const [fc]=await Promise.all([q.page.waitForEvent('filechooser'),tap(q,r)])
 await fc.setFiles(file)
 await q.wait(230)
}
const open=q=>choose(q,/^Open from Disk$/i,announcement)
async function attempt(q,fn){try{await fn(q)}catch(e){await q.shot('first-failure');console.error(q.prefix,String(e).slice(0,440));write(q.prefix+'/failure.txt',e.stack+'\n'+await q.aria())}finally{await q.close()}}
const state=async(q,label)=>{await q.shot(label);let a=await q.aria(),u=await controls(q);write(q.prefix+'/'+label+'.txt',a+'\n'+JSON.stringify(u));console.log(q.name,label,JSON.stringify(u.filter(e=>!e[2]||e[5]>60||e[6]!=='ok')))}
module.exports={controls,find,tap,versions,choose,open,attempt,state}
