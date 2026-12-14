const {run,bind}=require('./support.cjs')
;(async()=>{for(const width of [1440,390,320])await run(async env=>{
 const g=await bind(env,'swap-'+width+'-mixed.svg')
 await g.snap('start',true);await g.click('#palette-toggle')
 await g.pick(()=>g.click('#palette-import'),'swap-'+width+'-sage.json')
 await g.snap('import');await g.click('#barge');await g.click('#palette-swatches button:nth-child(1)');await g.snap('paint')
 await g.click('#palette-toggle');await g.edit('#word');await g.keys('Home','ArrowRight','ArrowRight');await g.type('tu');await g.key('Control+z');await g.key('Control+Shift+z');await g.type('8')
 await g.snap('edit',true);await g.shot('continued');await g.key('Escape');await g.save('continued',false)
},{width,label:'restart-'+width})})()

