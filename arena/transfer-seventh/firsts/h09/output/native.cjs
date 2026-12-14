require('./run.cjs')(async fresh=>{
 for(let w of [1440,390,320]){
 const {page,capture,ctx,press}=await fresh(w,true);
 await capture('native');
 if(w===1440)console.log(await page.evaluate(()=>[document.querySelector('#main_menu').innerHTML.slice(0,1200),document.querySelector('#layers_base').innerHTML.slice(0,1400),Object.keys(FileOpen)]));
 if(w===390){await press(page.locator('#mobile_menu_button'));await capture('native-right');}
 if(w===320){await press(page.locator('#left_mobile_menu_button'));await capture('native-left');}
 await ctx.close();
 }
});
