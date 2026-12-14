const run=require('./run.cjs');
const fs=require('node:fs');
const {AxeBuilder}=require('@axe-core/playwright');
const {auditInterface}=require('../guide/scripts/audit-interface.mjs');
const {enlargeText,restoreText}=require('../guide/scripts/text-enlargement.mjs');
const dest=process.argv[2]||'initial';
run(async({create,sizes})=>{
  for (const size of sizes) {
    const p=await create(size),w=size[0],method=w<500?'tap':'click';
    async function audit(stage) {
      const name='output/'+dest+'-'+w+'-'+stage;
      const results=await p.evaluate(auditInterface);
      const ax=(await new AxeBuilder({page:p}).analyze()).violations;
      fs.writeFileSync(name+'.json',JSON.stringify({results,ax},null,2));
      console.log(w,stage,'audit',results.findings.length,results.findings.slice(0,2),'axe',ax.map(v=>[v.id,v.nodes.length,v.nodes[0].target]));
      await p.screenshot({path:name+'.png'});
      for(const includeRoot of [true,false]){
        await p.evaluate(enlargeText,{factor:2,includeRoot});
        const enlarged=await p.evaluate(auditInterface);
        const x=name+'-large-'+includeRoot;
        fs.writeFileSync(x+'.json',JSON.stringify(enlarged,null,2));
        console.log(w,stage,includeRoot,'200%',enlarged.findings.map(v=>v.rule),await p.evaluate(()=>document.documentElement.scrollWidth));
        await p.screenshot({path:x+'.png'});
        await p.evaluate(restoreText);
      }
    }
    await audit('start');
    await p.locator('.record[data-entry="E50-S007"]')[method]();
    await audit('editor');
    await p.getByRole('button',{name:'Swap lanes'})[method]();
    await audit('swap');
    await p.context().close();
  }
});
