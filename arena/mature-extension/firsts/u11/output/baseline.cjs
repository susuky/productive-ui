const run = require('./run.cjs');
run(async ({page})=>{
    for(const [w,h,t] of [[1280,800,false],[320,480,true]]){
        const p = await page(w,h,t);
        await p.locator('#fileInput').setInputFiles('input/announcement.md');
        await p.waitForFunction(()=>document.title==='North Quay release');
        console.log(w, await p.evaluate(()=>({width:innerWidth,height:innerHeight})));
        await p.screenshot({path:'output/baseline-'+w+'.png'});
    }
}, 'input/app');
