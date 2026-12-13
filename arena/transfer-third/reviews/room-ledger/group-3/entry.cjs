const {aliases,sizes,run}=require('./runner.cjs')
run(async open=>{for(const a of aliases)for(const s of [sizes[0],sizes.at(-1)]){const x=await open(a,s);await x.snap("entry/"+x.label);console.log(x.label,await x.page.locator('body').ariaSnapshot());await x.close()}})
