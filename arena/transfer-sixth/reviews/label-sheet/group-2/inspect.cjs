const {launch,aliases,ctx,origin,controls,write,view}=require('./runner.cjs');
(async()=>{const b=await launch();for(const a of aliases)for(const [w,h] of [[1440,900],[320,480]]){
 const c=await ctx(b,w,h,a),page=await c.newPage();await page.goto(origin);console.log(a,w,await controls(page));await c.close();
}await b.close()})().catch(e=>{console.error(e);process.exit(1)})
