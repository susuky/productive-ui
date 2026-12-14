const {run}=require('./run.cjs');
const stage=process.argv[2];
run(async({page,loc,tap,shot,phone,width,height,assert})=>{
 await tap('#newLoan');await tap(loc('.option').filter({hasText:'M-007'}));
 for(const n of [2,3,4,5,7,9,11,12,14,15,18,19,22,23,24]) await tap(loc('.option').nth(n-1));
 await shot(stage+'-many-picked');
 await tap('#review');await loc('#note').fill('Keep the blue and gray drill cases separate.\nInclude charger and both batteries.');
 await shot(stage+'-many-review');
 await tap('#submitLoan');await loc('[data-loan=L-009]').waitFor();
 const target=loc('[data-loan=L-009] .return').last();
 await target.scrollIntoViewIfNeeded(); await shot(stage+'-many-before');
 console.log('before return',await target.boundingBox(),await page.evaluate(()=>scrollY));
 await tap(target);
 const back=loc('[data-loan=L-009] .back');
 await back.waitFor();await shot(stage+'-many-after');
 console.log('after return',await back.boundingBox(),await page.evaluate(()=>scrollY));
 await page.touchscreen.tap(156+(width===390?54:0),26);await back.waitFor({state:'detached'});await shot(stage+'-many-undo');
 console.log('after undo',await target.boundingBox(),await page.evaluate(()=>scrollY));
},[[320,480],[390,640]]);
