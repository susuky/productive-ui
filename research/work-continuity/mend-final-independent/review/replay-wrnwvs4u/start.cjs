const {run}=require('./common.cjs');
run('01-start',async({context,page,shot,baseline})=>{
const ctx=await context(),p=await page(ctx);await shot(p,'opening');console.log(await p.locator('body').ariaSnapshot());
const q=await page(await context(),baseline);await shot(q,'original');console.log('ORIGINAL',await q.locator('body').ariaSnapshot());
}).catch(e=>{console.error(e);process.exitCode=1});
