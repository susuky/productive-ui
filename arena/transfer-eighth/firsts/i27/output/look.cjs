const {run,log,measure,shot,assert,path}=require('./harness.cjs');
run(async({context,base})=>{
 for(const [w,h] of [[1440,900],[390,640],[320,480]]){
  const ctx=await context(w,h);const p=await ctx.newPage();p.on('console',m=>{if(['error','warning'].includes(m.type()))log(m.text())});
  await p.goto(base+'#fixtures/workshop.sqlite');
  await p.locator('#result td').first().waitFor();
  await measure(p,'first');log(await p.locator('#sync').innerText(),await p.locator('#editor').innerText());
  await shot(p,'check-'+w);
  if(w<500){
    await p.locator('#workspace').tap();await measure(p,'files');if(w===320)await shot(p,'check-files');
    await p.locator('#files [data-close]').tap();
    await p.locator('#save-query').tap();await measure(p,'form');if(w===320)await shot(p,'check-form');
  }
  await ctx.close();
 }
})
