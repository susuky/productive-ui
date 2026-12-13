const {run,sizes}=require('./runner.cjs')
run(async open=>{const x=await open('original',sizes[0]);await x.snap('entry/original');console.log(await x.page.locator('body').ariaSnapshot());await x.close()})
