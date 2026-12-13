const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--disable-gpu']});try{
const p=await b.newPage();p.on('pageerror',console.error);await p.goto('http://127.0.0.1:38606/');await p.evaluate(()=>document.fonts.ready);
for(const [width,height] of [[1360,860],[390,780],[320,568]]){
await p.setViewportSize({width,height});console.log(width,await p.evaluate(()=>document.body.scrollWidth));await p.screenshot({path:'output/'+width+'.png'})}
}finally{await b.close()}})()
