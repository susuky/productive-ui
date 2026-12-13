const {run,prepare,fs}=require('./ops.cjs')
run(async o=>{
 const {id,p,base,shot,b,wait,key,width,height}=o,{load,expand,update}=prepare(o)
 const entries=[]
 async function inspect(button){let d=await button.evaluate(el=>{let r=el.getBoundingClientRect(),hits=[],blockers=new Set()
 for(let y=Math.ceil(r.top);y<Math.floor(r.bottom);y++)for(let x=Math.ceil(r.left);x<Math.floor(r.right);x++){let at=document.elementFromPoint(x+.5,y+.5);if(el.contains(at))hits.push([x,y]);else blockers.add(at?.tagName+' '+(at?.getAttribute('aria-label')||at?.innerText||''))}
 let center=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return {button:el.title||el.innerText,rect:r.toJSON(),visiblePixels:hits.length,min:hits[0],max:hits.at(-1),centerTarget:el.contains(center)?'button':center?.tagName+' '+(center?.getAttribute('aria-label')||center?.innerText||''),blockers:[...blockers]}})
 entries.push(d);console.log(base,d.button,d.visiblePixels,d.centerTarget,d.min,d.max);fs.writeFileSync(base+'-hit.json',JSON.stringify(entries,null,2)+'\n')}
 await load()
 if(id==='V28'){
  await expand();await update(4,7)
  await shot('toolbar-diagnostic')
  await inspect(b('Tree ▾'));await inspect(b(/復原/));await inspect(b(/重做/));await inspect(b(/全部展開/))
  try{await b('Tree ▾').tap({timeout:850});await wait();await shot('toolbar-menu')}catch(e){console.log('touch',e.message.slice(0,850))}
 }else{
  await b('Tree ▾').tap();await wait();await inspect(b('Code'));await b('Code').tap({position:{x:15,y:10}});await wait(350);await shot('code-touch');await inspect(b('Code ▾'));await b('Code ▾').tap({position:{x:20,y:27}});await wait(200);await b('Tree').tap({position:{x:15,y:10}});await wait(400);await shot('return-touch')
 }
})
