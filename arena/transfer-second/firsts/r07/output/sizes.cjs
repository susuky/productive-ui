const assert=require('assert/strict');
module.exports=async(browser,p,url,errors)=>{
  for(const width of [320,360,375,390,430,575,576,700,760,768,930,931,1024,1120,1121,1280,1440]){
    await p.setViewportSize({width,height:850});
    const over=await p.evaluate(()=>Array.from(document.querySelectorAll('body,header,.top,.card,.grid,.name,.time,.tools,nav')).filter(n=>n.scrollWidth>n.clientWidth+1).map(n=>n.className+' '+(n.scrollWidth-n.clientWidth)));
    if(over.length)console.log('overflow',width,over);
    if([320,390,931,1280].includes(width))await p.screenshot({path:'output/width'+width+'.png',fullPage:true});
  }
  await p.setViewportSize({width:320,height:645});
  await p.click('[data-entry=E50-S002] .more');await p.click('#scratch');
  await p.screenshot({path:'output/tiny.png',fullPage:true});
  await p.click('[data-entry=E50-S002] .name');
  console.log('320px dialog fit',await p.evaluate(()=>document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth));
  assert.deepEqual(errors,[]);
  console.log('Finished 16 widths with no browser errors');
};
