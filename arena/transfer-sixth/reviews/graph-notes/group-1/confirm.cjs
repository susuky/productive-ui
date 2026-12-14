const fs = require('node:fs'), path = require('node:path');
const base=path.resolve(__dirname,'../..'), study=path.resolve(base,'../..');
const {launch,product,sizes}=require(path.join(base,'judging/browser.cjs'));
const aliases=['Y30','Y35','Y13','Y08'];
async function main() {
 const browser=await launch();
 const run=path.join(__dirname,process.argv[2] || 'confirm');
 fs.mkdirSync(run);
 try {
 for(const alias of aliases){
 const script=fs.readFileSync(path.join(study,'capture','graph-'+alias+'.cjs'),'utf8');
 // Use the given public UI controls; all output goes under this group.
 let adapter;
 new Function('require',script)(spec=>spec==='./harness.cjs'?{capture:x=>adapter=x[alias]}:require(spec));
 for(const size of sizes){
  const out=path.join(run,alias,size.join('x')),states=[],events=[];
  fs.mkdirSync(out,{recursive:true});
  const shot=async(env,out,name,states)=>{
    let p=env.page;await p.evaluate(()=>document.fonts.ready);
    await p.screenshot({path:path.join(out,name+'.png')});
    const dom=await p.evaluate(()=>{
      const rect=e=>{if(!e)return null;let {x,y,width,height}=e.getBoundingClientRect();return [x,y,width,height].map(Math.round)};
      const visible=el=>!!el.getClientRects().length;
      return {first:document.body.innerText.slice(0,1300),nodes:[...document.querySelectorAll('#review g.node')].map(g=>({id:g.querySelector('title')?.textContent,box:rect(g),text:[...g.querySelectorAll('text')].map(t=>[t.textContent,rect(t)])})),note:rect(document.querySelector('#note')),noteValue:document.querySelector('#note')?.value,visibleControls:[...document.querySelectorAll('button,select,a')].filter(visible).map(b=>[b.id||b.innerText||b.title,rect(b)]),overflow:[document.body.scrollWidth,document.body.scrollHeight]};
    });
    states.push({name,viewport:await env.viewport(),dom});
  };
  let error;
  async function session(...args){
    let env=await product(...args);
    if(!states.length){await env.page.locator('#review g.node').first().waitFor();await shot(env,out,'00-first',states);}
    return env;
  }
  try{await adapter.run({browser,alias,size,out,states,events,product:session,shot,study})}
  catch(e){error=e.stack;for(let c of browser.contexts())for(let p of c.pages())await p.screenshot({path:path.join(out,'blocked.png')}).catch(()=>{})}
  finally{for(let c of browser.contexts())await c.close()}
  fs.writeFileSync(path.join(out,'layout.json'),JSON.stringify({alias,size,states,events,error},null,2));
  console.log(alias,size,states.length,error||'ok');
 }
 }
 } finally { await browser.close() }
}
main().catch(e=>{console.error(e);process.exitCode=1})
