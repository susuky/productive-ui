const {chromium}=require('playwright'), http=require('http'), path=require('path'), fs=require('fs');
const dimensions=[[1440,900],[390,640],[320,480]];
async function run(test,folder='site',sizes=dimensions){
 const base=path.resolve(folder);
 const server=http.createServer((req,res)=>{
  let file=path.join(base,decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/work\//,'').replace(/\/$/,'/index.html') || 'index.html');
  if (!file.startsWith(base+'/')|| !fs.statSync(file,{throwIfNoEntry:false})?.isFile()) {res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.json':'application/json','.wasm':'application/wasm'})[path.extname(file)]||'application/octet-stream'); fs.createReadStream(file).pipe(res)
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 let browser;
 try {
 browser=await chromium.launch({args:['--disable-gpu']});
 for(let [width,height] of sizes) {
 if(process.argv[3] && String(width)!==process.argv[3])continue;
 const phone=width<500;
 async function fresh(root=origin+'/work/'){
 const pg=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,locale:'en-US',isMobile:phone,hasTouch:phone});
 await pg.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
 pg.setDefaultTimeout(4500);pg.on('filechooser',()=>console.log(width,'filechooser opened'));
 pg.on('pageerror',e=>console.error(width,'ERR',e.stack));pg.on('console',e=>e.type()==='error'&&console.error(width,e.text()));
 await pg.goto(root);
 await pg.waitForTimeout(300);
 console.log(width,await pg.evaluate(()=>[innerWidth,innerHeight,document.documentElement.clientWidth,document.documentElement.scrollWidth,navigator.maxTouchPoints]));
 return pg;
 }
 const pg=await fresh();
 try {await test({pg,width,height,phone,fresh,origin})}
 catch(e){console.error(e.stack);await pg.screenshot({path:'output/'+process.argv[2]+'-fail-'+width+'.png'});process.exitCode=1}
 finally{await pg.close()}
 }
 } finally { if(browser) await browser.close();server.closeAllConnections();server.close() }
}
module.exports=run;
if(require.main===module)run(async({pg,width})=>{
 console.log(width,await pg.evaluate(()=>[Object.getOwnPropertyNames(Object.getPrototypeOf(FileOpen)),Object.getOwnPropertyNames(Object.getPrototypeOf(State)),AppConfig.WIDTH,AppConfig.HEIGHT,AppConfig.TOOL.name,document.querySelector('#main_menu').innerHTML.substring(0,950)]));
 await pg.screenshot({path:'output/baseline-'+width+'.png'})
});
