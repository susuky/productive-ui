const {run}=require('./host.cjs');
run(async make=>{
 for(const w of [1440,390,320]){
 const {p,tap,context,choose,record,shot,drag}=await make(w,'input/product');
 try{
 await shot('initial');
 await tap(p.getByText('File',{exact:true})); await shot('menu');
 await tap(p.getByText('Open',{exact:true}));await shot('open');
 await choose(()=>tap(p.getByText('Open File',{exact:true})), 'input/fixtures/harbor.png');await shot('art');
 console.log(await record());
 const {rect}=await record();
 if(w===1440){
 await p.keyboard.press('b');await drag(rect.left+22,rect.top+30,rect.left+218,rect.top+30);console.log(await record());await shot('paint');
 await p.keyboard.press('s'); await p.waitForTimeout(330);await shot('export');console.log(await p.locator('#popups button').allTextContents());
 }
 }catch(e){console.log(e.message);await shot('pre-failure')}
 await context.close()
 }
}).catch(console.error)
