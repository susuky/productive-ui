import {run} from './tools.mjs';
await run(async(open)=>{
 for(const [width,height] of [[1440,900],[390,640],[320,480]]){
   const page=await open(width,height);
   await page.waitForSelector('.stripe');
   await page.screenshot({path:'output/first'+width+'.png'});
   if(width===320){
     await page.locator('#stripe-2 .pick').tap();
     await page.screenshot({path:'output/firstChange.png'});
     await page.locator('[data-code=I09]').tap();
     await page.locator('#stockTab').tap();
     await page.screenshot({path:'output/firstStock.png'});
   }
   if(width===1440){
    await page.locator('#sheet').click();
    await page.pdf({path:'output/firstSheet.pdf',format:'A4'});
   }
 }
});
