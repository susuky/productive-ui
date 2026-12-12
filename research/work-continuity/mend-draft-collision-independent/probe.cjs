const {fs,path,server,chromium,start}=require('./server.cjs');
(async()=>{let browser;try{
const url=await start();browser=await chromium.launch({headless:true});let ctx=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true}),p=await ctx.newPage();
p.on('response',r=>{if(r.status()>=400||/font/.test(r.url()))console.log(r.status(),r.url())});
p.on('dialog',d=>{console.log(d.message());d.accept()});
await p.goto(url);await p.waitForTimeout(120);
const snap=async(name)=>{console.log(await p.locator('body').ariaSnapshot());await p.screenshot({path:'probe-'+name+'.png'})};
const btn=name=>p.getByRole('button',{name,exact:true});
p.setDefaultTimeout(2000)
await (eval('(async()=>{'+process.argv[2]+'})()'))
}finally{await browser?.close();server.close()}
})()
