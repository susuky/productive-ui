const {fs,path,chromium,order,sizes,save,dirfile}=require('./common.cjs'),{enter}=require('./ops.cjs');
;(async()=>{let b=await chromium.launch({args:['--disable-gpu']});const tag=process.argv[2]||'matched';for(let a of order){if(process.argv[3]&&!process.argv[3].includes(a))continue;
 for(let sz of sizes){let dir=path.join(tag,a,String(sz[0])), w=await enter(b,a,sz,dir),rx;
 try{
 let f=await w.layout('01-sample');await w.loadProject(dirfile('visual-inputs','label-project.json'));await w.page('Front');let loaded=await w.layout('02-project');
 await w.choose(/2027-05-10/);await w.change('x',90,'');let x=await w.layout('03-pending-x');await w.press('Tab');
 await w.choose(/Stage/);await w.change('rotation',35);await w.change('width',44.5);await w.change('height',23.25);await w.click('#save');let now=await w.layout('04-current-work');
 await w.page('Back');await w.choose(/2027-05-11/);await w.click('#save');let file=await w.get('project.json');
 rx=await enter(b,a,sz,path.join(dir,'new'));await rx.loadProject(file);let recv=await rx.layout('05-receiver');
 console.log(a,sz[0],f.paper,loaded.paper,x.fields.map(f=>f[1]),now.fields.map(f=>f[1]),recv.fields.map(f=>f[1]),recv.body.replace(/\n/g,' ').slice(0,100))
 }catch(e){let r=rx||w;r.log.failure=String(e);await r.snap('first-block');console.log(a,sz[0],String(e))}finally{await w.finish();if(rx)await rx.finish()}
 }
}await b.close()})().catch(e=>{console.error(e);process.exit(1)})
