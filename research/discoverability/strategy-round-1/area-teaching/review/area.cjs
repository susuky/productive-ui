const {run,snap,save,hit,getfile,pause,cp,route,fs,path}=require('./probe.cjs');
const tasks=[
 ['parallelogram',35,[4,2],[[[4,2],[4,7]]],[[1,false,7,0]]],
 ['triangle',24,[2,2],[[[2,5],[6,5]]],[[1,true,4,3]]],
 ['trapezoid',24,[4,2],[[[3,4],[3,6]],[[9,4],[9,6]]],[[1,true,1,-2],[2,true,-1,-2]]]
];
async function measure(p,phase){
 let result=await p.evaluate(()=>{let e=s=>document.querySelector(s);return {task:e('#task').selectedOptions[0].text,points:[...document.querySelectorAll('#board>g>polygon')].map(f=>[...f.points].map(x=>[x.x,x.y])),status:e('#result').textContent,guess:e('#guess').value,reply:e('#reply').textContent,note:e('#note').value,steps:e('#steps').innerText,tip:e('#help').textContent}});
 let areas=result.points.map(ps=>Math.abs(ps.reduce((acc,[x,y],i)=>{let [a,b]=ps[(i+1)%ps.length];return acc+x*b-y*a},0)/2));return {phase,...result,areas,total:areas.reduce((a,b)=>a+b,0)}
}
async function task({p,b,c,d,steps,errors,width,base,options,alias}){
 let mobile=width<500;let ui=async el=>{if(mobile)await el.tap();else await el.press('Enter');await pause(70)};
 for(let [i,[shape,expected,cursor,cuts,moves]] of tasks.entries()){
 let dir=d+'/'+shape;fs.mkdirSync(dir,{recursive:true});
 if(alias==='original'){await p.locator('#task').selectOption({index:i})}else{
 await hit(p,p.locator('a[href="#lessons"]'));await pause(240);let tries=p.locator('#lessons a').filter({hasText:/Try/});let pdfs=p.locator('#lessons a[href$=".pdf"]');
 for(let j=0;j<2;j++){let a=pdfs.nth(2*i+j),href=await a.getAttribute('href');let file=dir+'/'+href;
 if(await a.getAttribute('download')!==null)file=await getfile(p,dir,a,'direct');
 else{let [resp]=await Promise.all([p.waitForResponse(r=>r.url().endsWith(href),{timeout:4000}),a.click({noWaitAfter:true})]);let bytes=await resp.body().catch(()=>null);let fallback=!bytes||bytes.slice(0,4).toString()!=='%PDF';if(fallback)bytes=await(await c.request.get(base+route+href)).body();fs.writeFileSync(file,bytes);steps.push([shape,href,resp.status(),resp.headers()['content-type'],{saveResponseByHTTP:fallback}]);await pause(200);if(!p.url().includes('#lessons'))await p.goto(base+route+'#lessons');await pause(140)}
 steps.push(['download',shape,href,file,fs.statSync(file).size])
 }
 await hit(p,tries.nth(i));await pause(360)}
 let m=async tag=>steps.push(await measure(p,shape+'-'+tag));
 await m('start');await hit(p,p.locator('#hint'));await snap(p,dir,'hint');await hit(p,p.locator('#hint'));
 let board=p.locator('#board');
 async function arrows(dx,dy,cut=false){
 for(let [repeat,key] of [[Math.abs(dx),dx<0?'Left':'Right'],[Math.abs(dy),dy<0?'Up':'Down']])for(let i=0;i<repeat;i++){
 if(!mobile)await board.press('Arrow'+key);else await p.locator('#arrows [aria-label="Move '+key.toLowerCase()+'"]').tap();
 if(!cut)await m('arrow '+key);
 }}
 for(let [n,pair] of cuts.entries()){
 if(n>0)await ui(p.locator('#cut'));
 for(let [x,y] of pair){if(!mobile){await arrows(x-cursor[0],y-cursor[1],true);await board.press('Enter');cursor=[x,y]}
 else{await board.scrollIntoViewIfNeeded();let pos=await board.evaluate((s,[x,y])=>{const pt=new DOMPoint(x,y).matrixTransform(s.getScreenCTM());return [pt.x,pt.y]},[x,y]);await p.touchscreen.tap(...pos);await pause(75)}}
 await m('cut '+n);
 }
 await snap(p,dir,'cut');
 for(let [id,turn,dx,dy]of moves){await ui(p.locator('[data-piece="'+id+'"]'));if(turn){await ui(p.locator('#turn'));await m('turn '+id)}await arrows(dx,dy);await m('move '+id)}
 await p.locator('#guess').fill(expected+'');await p.locator('#note').fill('Same pieces. Each part of the rectangle is covered once.');await ui(p.locator('#answer button'));await m('solved');await snap(p,dir,'solved');
 for(let kind of ['question','solution','student']){
 await hit(p,p.locator('#print'));if(kind==='question')await snap(p,dir,'printmenu');
 await hit(p,p.locator('#'+kind));await pause(100);await p.pdf({path:dir+'/print-'+kind+'.pdf',format:'A4',printBackground:true,preferCSSPageSize:true});
 }
 await hit(p,p.locator('#files'));let file=await getfile(p,dir,p.locator('#transfer'),'export');await p.reload();await pause(260);await m('reload');await snap(p,dir,'reloaded');let r=await b.newContext(options);
 try{let q=await r.newPage();q.setDefaultTimeout(3000);q.on('dialog',async m=>{steps.push(['restoreDialog',m.message()]);await m.accept()});await q.goto(base+route);await hit(q,q.locator('#files'));let [fc]=await Promise.all([q.waitForEvent('filechooser'),hit(q,q.locator('#restore'))]);await fc.setFiles(file);await pause(260);steps.push(await measure(q,shape+'-transfer'));await snap(q,dir,'restored');await hit(q,q.locator('#undo'));steps.push(await measure(q,shape+'-undo'))}finally{await r.close()}
 console.log(alias,width,shape,steps.find(e=>e.phase===shape+'-solved')?.status)
 }
 await hit(p,p.locator('#files'));await hit(p,p.locator('#sample'));await pause(220);steps.push(await measure(p,'sample'));await snap(p,d,'sample');
}
module.exports={task,measure,tasks};if(require.main===module)run('trial',task)

