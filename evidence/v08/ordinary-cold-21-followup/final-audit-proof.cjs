(async()=>{
const p=pages.H23final;
await p.setViewportSize({width:1440,height:900});await settle(p);
const defaultAudit=await p.evaluate(audit);
const contrast=await p.evaluate(()=>{
 const parse=s=>{const n=s.match(/[\d.]+/g)?.map(Number)||[0,0,0,0];return[n[0],n[1],n[2],n[3]??1]};
 const mix=(f,b)=>f.slice(0,3).map((n,i)=>n*f[3]+b[i]*(1-f[3])).concat(1);
 const lum=c=>c.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
 return [...document.querySelectorAll('.scenes button')].map(e=>{const stack=[];for(let x=e;x;x=x.parentElement)stack.unshift(x);let bg=[255,255,255,1];for(const x of stack)bg=mix(parse(getComputedStyle(x).backgroundColor),bg);const c=getComputedStyle(e),fg=mix(parse(c.color),bg);return{text:e.innerText,color:c.color,background:bg,font:c.fontSize,ratio:(Math.max(lum(fg),lum(bg))+.05)/(Math.min(lum(fg),lum(bg))+.05)};});
});
await p.setViewportSize({width:390,height:420});await p.locator('.notes-data-menu>summary').click();const fonts=await type2(p);await settle(p);
const activeAudit=await p.evaluate(audit);await snap('H23-final-audit-document-menu-200pct',p);
fs.writeFileSync(path.join(outDir,'H23-final-audit-fonts.json'),JSON.stringify(fonts,null,2));
await p.locator('.notes-data-menu>summary').click();await undoType(p);
fs.writeFileSync(path.join(outDir,'H23-final-interface-audit.json'),JSON.stringify({defaultAudit,activeAudit,contrast},null,2));
const q=pages.H23meter;await q.goto('http://127.0.0.1:5984/demo/?scene=inbox&mode=before',{waitUntil:'networkidle'});await q.setViewportSize({width:1440,height:900});
const measures={};
for(const scene of ['inbox','editor','analytics']){
 if(scene!=='inbox'){await q.locator('.scenes [data-scene="'+scene+'"]').click();await settle(q);}
 measures[scene]={};
 for(const mode of ['before','after']){
  if(!(await q.locator('body').getAttribute('class')).includes('mode-'+mode)){await q.locator('.demo-options>summary').click();await q.locator('.demo-options [data-mode="'+mode+'"]').click();}
  if(await q.locator('.demo-options').getAttribute('open')!==null)await q.locator('.demo-options>summary').click();
  await settle(q);
  const opts=scene==='inbox'?{workspace:'#ticket-list',records:'.ticket',text:'.ticket-subject'}:scene==='editor'?{workspace:'.document-content',text:'#note-body'}:{workspace:'.analytics-workspace',records:'tbody tr',text:'.metric-value'};
  const measured=await q.evaluate(meter,opts);
  const raw=await q.evaluate(({opts})=>{const box=e=>{const r=e.getBoundingClientRect();return{rect:{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom},text:(e.innerText||e.value||'').slice(0,220),scrollTop:e.scrollTop,clientHeight:e.clientHeight,scrollHeight:e.scrollHeight}};return{viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},url:location.href,workspace:box(document.querySelector(opts.workspace)),primary:box(document.querySelector(opts.text)),rows:opts.records?[...document.querySelector(opts.workspace).querySelectorAll(opts.records)].map(box):[]};},{opts});
  measures[scene][mode]={meter:measured,raw};await snap('H23-measure-final-'+scene+'-'+mode,q);
 }
}
const final={at:new Date().toISOString(),measurements:measures};
fs.writeFileSync(path.join(outDir,'H23-homepage-final-measurements.json'),JSON.stringify(final,null,2));
const before=measures.editor.before.meter.primaryText.bounds,after=measures.editor.after.meter.primaryText.bounds;
const gain=((after.visibleWidth*after.visibleHeight)/(before.visibleWidth*before.visibleHeight)-1)*100;
const summary={inbox:[measures.inbox.before.meter.records.fullyVisible,measures.inbox.after.meter.records.fullyVisible],editorGain:gain,analytics:[measures.analytics.before.meter.records.fullyVisible,measures.analytics.after.meter.records.fullyVisible]};
if(summary.inbox.join(',')!=='3,7'||summary.analytics.join(',')!=='0,1'||gain.toFixed(1)!=='132.3')throw new Error('Final measured values differ from homepage proof');
const relative='reviews/v08/release-checks/home-23/measurement';
const initial=JSON.parse(fs.readFileSync(path.join(outDir,'H23-homepage-measurements.json'),'utf8'));
for(const folder of ['docs/reviews/v08/release-checks/home-23/source-after/docs/'+relative,path.join(outDir,'home23-preview',relative)]){
 const reportPath=path.join(folder,'index.html');let html=fs.readFileSync(reportPath,'utf8');html=html.replace(initial.at,final.at);fs.writeFileSync(reportPath,html);
 fs.writeFileSync(path.join(folder,'measurements.json'),JSON.stringify(final,null,2));
 for(const scene of ['inbox','editor','analytics'])for(const mode of ['before','after'])fs.copyFileSync(path.join(outDir,'H23-measure-final-'+scene+'-'+mode+'.jpg'),path.join(folder,scene+'-'+mode+'.jpg'));
}
return {defaultAudit,activeAudit,contrast,summary};
})()
