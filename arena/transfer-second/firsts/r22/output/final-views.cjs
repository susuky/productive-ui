const { run }=require('./run.cjs');
run(async build=>{
 for (let [w,h] of [[1440,900],[1280,720],[1024,768],[850,650],[701,610],[390,844],[360,740],[320,568],[393,644],[667,375],[844,390],[568,320]]){
   const p=await build(w,h);
   await p.locator('#paper [data-id="studio-21"]').click();
   const bounds=await p.evaluate(()=>{
     const rect=q=>document.querySelector(q).getBoundingClientRect();
     return {height:document.body.scrollHeight,width:document.body.scrollWidth,paperWidth:rect('#paper').width,paperBottom:rect('#paper').bottom,editorBottom:rect('#right').bottom,header:rect('#project').width,inventoryHeight:rect('#inventory').height};
   });
   console.log(w,h,bounds);
   if([1440,1280,390,320,850,667,844,568].includes(w))await p.screenshot({path:'output/final-'+w+'.png'});
   if(w===390) {
     await p.locator('#show-list').tap();
     await p.screenshot({path:'output/drawer-final.png'});
     await p.locator('#list button').nth(3).tap();
     await p.locator('#right').tap();
     await p.screenshot({path:'output/flag-final.png'});
   }
   await p.close();
 }
});
