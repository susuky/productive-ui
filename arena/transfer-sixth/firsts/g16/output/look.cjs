const run=require('./env.cjs'),{AxeBuilder}=require('@axe-core/playwright'),fs=require('node:fs');
const root='output/'+process.argv[2]+'/';
fs.mkdirSync(root,{recursive:true});
run(async open=>{
  const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
  const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
  for(const width of [1440,390,320]){
    const {page,context,errors,press}=await open(width);
    const result={};
    async function inspect(step){
      const name=width+'-'+step;
      await page.waitForTimeout(250);
      await page.screenshot({path:root+name+'.png'});
      const geometry=await page.evaluate(()=>({viewport:[innerWidth,innerHeight],body:[document.body.scrollWidth,document.body.scrollHeight],dpr:devicePixelRatio,touch:navigator.maxTouchPoints,roster:[...document.querySelectorAll('button.row')].map(el=>[el.dataset.id,el.offsetLeft,el.offsetTop,el.offsetWidth,el.offsetHeight])}));
      const audit=await page.evaluate(auditInterface);
      const axe=await new AxeBuilder({page}).analyze();
      result[step]={geometry,audit,axe:axe.violations,errors};
      console.log(name,geometry.viewport,geometry.body,'issues',audit.findings?.length,axe.violations.map(e=>e.id));
      fs.writeFileSync(root+width+'.json',JSON.stringify(result,null,2));
    }
    await inspect('start');
    await press(page.locator('[data-id="E50-S007"]'));
    await inspect('edit');
    await press(page.locator('#move'));
    await inspect('move');
    await press(page.locator('#cancelMove'));
    await press(page.locator('#files'));
    await inspect('files');
    await press(page.locator('#close'));
    await press(page.locator('#roster'));
    await inspect('entries');
    await press(page.locator('#close'));
    for(const [name,options] of [['root',2],['fixed',{factor:2,includeRoot:false}]]){
      const enlargement=await page.evaluate(enlargeText,options);
      const audit=await page.evaluate(auditInterface);
      const geometry=await page.evaluate(()=>[innerWidth,document.body.scrollWidth,innerHeight,document.body.scrollHeight]);
      await page.screenshot({path:root+width+'-'+name+'.png'});
      console.log(name,geometry,audit.findings?.length);
      result[name]={enlargement,geometry,audit};
      await page.evaluate(restoreText);
    }
    fs.writeFileSync(root+width+'.json',JSON.stringify(result,null,2));
    await context.close();
  }
}).catch(err=>{fs.writeFileSync(root+'error.txt',err.stack);console.error(err);process.exitCode=1});
