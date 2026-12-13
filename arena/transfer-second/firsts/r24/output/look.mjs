
const {chromium}=await import('playwright');
const {default:AxeBuilder}=await import('@axe-core/playwright');
const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
const {createServer}=await import('node:http');
const {readFile}=await import('node:fs/promises');
const server=createServer(async(req,res)=>{
 const file=req.url.split('/').pop()||'index.html';
 try{
 const body=await readFile('site/'+file);
 res.setHeader('Content-Type',({'js':'text/javascript','css':'text/css','svg':'image/svg+xml'})[file.split('.').pop()]||'text/html');
 res.end(body)
 }catch{res.writeHead(404).end()}
}).listen(0,'127.0.0.1');
const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox','--disable-gpu']});
try{
 const url=`http://127.0.0.1:${server.address().port}/at/path/`;
 const page=await (await browser.newContext()).newPage();
 page.on('pageerror',err=>console.log('page error',err.message));
 page.setDefaultTimeout(2500);
 await page.goto(url);
 const suffix=process.argv[2]||'';
 for(const [width,height] of [[1366,840],[390,740],[320,568]]){
   await page.setViewportSize({width,height});
   await page.screenshot({path:`output/ui${width}${suffix}.png`});
   const audit=await page.evaluate(auditInterface);console.log(width,JSON.stringify(audit).slice(0,450));
   if(width!==390){
    const axe=await new AxeBuilder({page}).analyze();
    console.log('axe',axe.violations.map(v=>[v.id,v.nodes[0].target]));
   }
   for(let arg of [2,{factor:2,includeRoot:false}]){
    await page.evaluate(enlargeText,arg);
    console.log('2x',await page.evaluate(()=>[document.body.scrollWidth,document.documentElement.scrollWidth,Array.from(document.querySelectorAll('button')).filter(b=>b.scrollWidth>b.clientWidth+4).map(b=>b.className).slice(0,5)]));
    await page.evaluate(restoreText);
   }
 }
 await page.click('[data-edit=E50-S007]');
 await page.screenshot({path:`output/edit${suffix}.png`});
 console.log('axe edit',(await new AxeBuilder({page}).analyze()).violations.map(v=>v.id));
 await page.click('#change');
 await page.screenshot({path:`output/swap${suffix}.png`});
 console.log('axe swap',(await new AxeBuilder({page}).analyze()).violations.map(v=>v.id));
}finally{await browser.close();server.close()}

