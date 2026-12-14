require('./run.cjs')(async({p,shot,touch,fit,width,phone})=>{
 await shot('second');
 await fit('Initial');
 console.log((await p.locator('body').innerText()).slice(0,800));
 await touch('[data-add]:visible');
 await fit('Add');
 if(width===320)await shot('editor');
 await touch('#close');
 await touch('#setup');
 await fit('Settings');
 if(width===390) await shot('settings');
 await touch('#close');
 if(phone){await touch('[data-view=stock]');await fit('Stock');if(width===320)await shot('stock');}
});
