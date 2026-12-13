const run=require('./harness.cjs');
run(async make=>{
 for(const [width,height] of [[320,568],[360,640],[390,844],[412,915],[768,1024],[844,390],[667,375],[820,1180],[1024,600],[1280,720],[1440,900]]){
  const p=await make(width,height,width<801);
  await p.click('#sample');await p.waitForSelector('#item-3');await p.click('#home');
  await p.evaluate(()=>{document.getElementById('toast').hidden=true});
  const status=await p.evaluate(()=>{
   const rect=sel=>document.querySelector(sel).getBoundingClientRect();
   const hits=[...document.querySelectorAll('.point')].map((icon,i)=>{
    const {x,y,width,height}=icon.getBoundingClientRect();
    const target=document.elementFromPoint(x+width/2,y+height/2);
    return icon.contains(target)?'':(i+1)+' hidden by '+target?.parentElement.className;
   }).filter(Boolean);
   const stats={hits,overflow:document.body.scrollWidth-innerWidth,sidebarOverflow:document.getElementById('scroll').scrollWidth-document.getElementById('scroll').clientWidth};
   if(rect('#home').right>rect('.leaflet-control-layers').left)stats.layerOverlap=true;
   return stats;
  });
  console.log(width,height,status);
  require('node:assert/strict').deepEqual(status,{hits:[],overflow:0,sidebarOverflow:0});
  if([320,360,667,844,820].includes(width))await p.screenshot({path:'output/size-'+width+'.png'});
  await p.click('#place');
  const r=await p.locator('#map').boundingBox();
  await p.mouse.click(r.x+r.width/2,r.y+r.height/2);
  await p.waitForSelector('[name=pointName]');
  if([320,360,667,844].includes(width))await p.screenshot({path:'output/add-'+width+'.png'});
  await p.fill('[name=pointName]','新位置');
  await p.fill('[name=note]','備註');
  await p.click('.save');
  await p.waitForSelector('#item-6');
  await p.close();
 }
});
