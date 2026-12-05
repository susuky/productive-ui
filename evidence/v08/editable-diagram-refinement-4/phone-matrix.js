globalThis.phoneBefore=await open(beforeURL,390,640,true);
globalThis.phoneAfter=await open(afterURL,390,640,true);
const results=[];
for(const [side,app] of [['before',phoneBefore],['after',phoneAfter]]){
 for(const [name,width,height] of [['390',390,640],['320',320,568],['short',390,420]]){
  const p=app.page;await p.setViewportSize({width,height});await p.reload();await p.locator('header h1').waitFor();
  if(side==='after')await p.waitForFunction(()=>Number(document.querySelector('.canvas').dataset.layoutRevision)>0);
  await capture(p,side+'-phone-'+name);
  const doubled=await doubleText(p,side+'-phone-'+name+'-double');
  await p.getByRole('button',{name:'Ask a question',exact:true}).tap();
  await p.locator('.mobile li').nth(1).scrollIntoViewIfNeeded();
  await capture(p,side+'-phone-'+name+'-ask-double');
  const body=await p.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,title:document.querySelector('.mobile h2').textContent,steps:[...document.querySelectorAll('.mobile li')].map(e=>e.textContent),textFont:getComputedStyle(document.querySelector('.mobile p')).fontSize}));
  let downloads=null;
  if(side==='after'){
   await p.locator('.native-menu summary').tap();
   const menu=await p.locator('.native-menu summary').boundingBox();
   const native=await grab(p,p.getByRole('link',{name:'Download Excalidraw',exact:true}),'phone-'+name+'.excalidraw');
   await p.keyboard.press('Escape');
   const svg=await grab(p,p.getByRole('link',{name:'SVG',exact:true}),'phone-'+name+'.svg');
   downloads={menu,native,svg,nativeCount:JSON.parse(fs.readFileSync(native.file,'utf8')).elements.length};
  }
  results.push({side,name,width,height,sampleCount:doubled.before.length,exactFonts:doubled.applied.filter((v,i)=>v.font===doubled.before[i].font*2).length,exactLineHeights:doubled.before.filter((v,i)=>v.lineHeight==='normal'||Math.abs(parseFloat(doubled.applied[i].lineHeight)-parseFloat(v.lineHeight)*2)<.02).length,body,downloads});
 }
}
fs.writeFileSync(path.join(dir,'phone-matched.json'),JSON.stringify(results,null,2));
return results;
