import fs from 'node:fs';
import {chromium,launch,out,urls,input,ready,nativeImport,nativeExport,equal,nativeState,enlargeText,resetScroll,metrics,traversal,screenshot,write} from './common.mjs';
const browser=await chromium.launch(launch), results=[];
try{
for(const version of ['before','after']){
 for(const [width,height,mode] of [[1440,1000,'normal'],[1440,1000,'root2'],[1440,1000,'fixed2'],[390,844,'normal'],[390,844,'root2'],[390,844,'fixed2'],[320,568,'normal'],[320,568,'root2'],[320,568,'fixed2']]){
  const name='candidate1-'+version+'-'+width+'-'+mode;
  const context=await browser.newContext({viewport:{width,height},serviceWorkers:'block'});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await ready(page,urls[version]);await nativeImport(page);
  const imported=equal(await nativeState(page),input);
  const enlarged=mode==='normal'?null:await page.evaluate(enlargeText,{factor:2,includeRoot:mode==='root2'});
  await resetScroll(page);const initial=await metrics(page);await screenshot(page,name+'-entry');
  const copies=await traversal(page,'#quantity');await screenshot(page,name+'-copies');
  const save=await traversal(page,'#save');
  const result={version,width,height,mode,imported,initial,copies,save,enlargement:enlarged?{complete:enlarged.complete,rootFontSize:enlarged.rootFontSize,fontMismatchCount:enlarged.fontMismatchCount,appearanceMismatchCount:enlarged.appearanceMismatchCount}:null,errors};
  write(name+'.json',result);results.push(result);console.log(JSON.stringify({version,width,mode,imported,quantityY:initial.controls['#quantity'].y,copiesScroll:copies.scrollMovementCSSpx,saveScroll:save.scrollMovementCSSpx,sticky:copies.stickyFootprint,usable:copies.usableEditingHeight,overflow:initial.scrollWidth>width,enlargement:result.enlargement,errors}));
  await context.close();
 }
}
write('candidate1-matrix.json',results);
}finally{await browser.close();}
