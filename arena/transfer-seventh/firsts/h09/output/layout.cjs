require('./run.cjs')(async fresh=>{
 for(let w of [1440,390,320]){
 const {page,capture,ctx,press}=await fresh(w);
 await capture('layout');
 if(w===1440)console.log(await page.evaluate(()=>[document.querySelector('#main_menu').innerHTML.slice(0,1200),document.querySelector('#layers_base').innerHTML.slice(0,1400),Object.keys(FileOpen)]));
 if(w===390){await press(page.locator('#mobile_menu_button'));await capture('layout-right');}
 if(w===320){await press(page.locator('#left_mobile_menu_button'));await capture('layout-left');}
 await ctx.close();
 }
});
