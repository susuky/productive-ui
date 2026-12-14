const {start,aliases,viewports,write}=require('./env.cjs'), fs=require('node:fs'), path=require('node:path');
start(async ({origin,open,errors,blocked,version})=>{
 const runs=[], dir=path.join(__dirname,'first-look');
 fs.mkdirSync(dir,{recursive:true});
 for(const alias of aliases) {
   const clients=[];
   for(const size of viewports)clients.push(await open(alias,size,'first-look'));
   await new Promise(r=>setTimeout(r,1800));
   for(const {page,context,opts,observed} of clients){
    const text=await page.locator('body').innerText();
    const file=alias+'-'+opts.viewport.width+'.png';await page.screenshot({path:path.join(dir,file)});
    runs.push({alias,opts,observed,file,text});
    console.log(alias,observed.width,observed.height,observed.scale,text.slice(0,62).replaceAll('\n',' '));
    await context.close()
   }
 }
 write(path.join(dir,'launches.json'),{at:new Date().toISOString(),version,origin,runs,errors,blocked});
}).catch(e=>{console.error(e);process.exitCode=1})
