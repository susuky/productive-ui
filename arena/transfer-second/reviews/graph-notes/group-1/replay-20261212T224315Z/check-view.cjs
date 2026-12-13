const {fs,path,dump,design,access,dot,labeled,source,wait,boot,ui,snap,sizes,aliases,expectedEdges,expectedNodes,detail,parse,describe,journal,batch}=require('./audit-tools.cjs');
batch(async(open,alias)=>{
 const f=require('./workflow/'+alias+'/results.json').outbound.file;
 let x=await open(alias,sizes[0]), dir=(process.env.GDIR||'touch')+'/'+alias,j=journal(dir,x);
 try{
 const pres=await open(alias,sizes[0],null,x.url+'?presentation#'+encodeURIComponent(source));
 await pres.photo(dir+'/bare');
 let color=async p=>p.evaluate(()=>[...document.querySelectorAll('g.edge path')].map(q=>getComputedStyle(q).stroke));
 j.record('bareStrokes',await color(pres.p));await pres.ctx.close();await x.ctx.close();
 for(let size of [sizes[1],sizes[4]]){
  x=await open(alias,size);j.move(x);let u=ui(x);
  await u.receive(f);await wait(1900);
  const id='at-'+size.join('x');let d=await j.step(id);
  let cover=await x.p.evaluate(()=>{const selected=document.querySelector('g.node[aria-pressed=true]'),label=selected?.querySelector('text'),b=label?.getBoundingClientRect();
   if(!b)return {visible:false};const top=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);
   return {visible:selected.contains(top),cover:top?.getAttribute('aria-label')||top?.textContent?.slice(0,80),label:b.toJSON()}
  });j.record(id+'-label',cover);
  console.log(alias,id,cover.visible,cover.cover,d.exactAccess);
  if(alias==='Q32'||alias==='Q22'){await x.act(u.btn(alias==='Q32'?/^Review review_access/:'Center selected node'));await wait(460);await j.step(id+'-centered')}
  await x.ctx.close()
 }
 }catch(e){await j.fail(e)}
 finally{await x.ctx.close()}
})
