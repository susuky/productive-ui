import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import {extname} from 'node:path';
export const json=async path=>JSON.parse(await readFile(path,'utf8'));
export const write=(name,body)=>writeFile('output/'+name,JSON.stringify(body,null,2));
export async function download(p,selector,base){
  const waiting=p.waitForEvent('download');
  await p.locator(selector).click();
  const d=await waiting;
  const file='output/'+base+'-'+d.suggestedFilename();
  await d.saveAs(file);
  return {file, data:await json(file)};
}
export async function run(test,dir='site'){
  const server=createServer(async(req,res)=>{
    const path=new URL(req.url,'http://127.0.0.1').pathname;
    if(!path.startsWith('/desk/')){res.writeHead(404).end();return}
    const name=dir+'/'+path.substring(6)+(path.endsWith('/')?'index.html':'');
    try{
      const body=await readFile(name);
      res.writeHead(200,{'Content-Type':({'.css':'text/css','.html':'text/html','.js':'text/javascript','.json':'application/json'})[extname(name)]+';charset=utf-8'}).end(body);
    }catch{res.writeHead(404).end()}
  });
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const origin='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({headless:true,args:['--disable-gpu'],executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'});
  const errors=[];
  async function open(width=1440,height=width===390?640:width===320?480:900,path=''){
    const context=await browser.newContext({viewport:{width,height},isMobile:width<=390,hasTouch:width<=390,deviceScaleFactor:1,locale:'en-US',serviceWorkers:'block'});
    await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
    const p=await context.newPage();
    p.setDefaultTimeout(3200);
    p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
    await p.goto(origin+'/desk/'+path);
    console.log('CSS viewport',await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]));
    return p;
  }
  try{await test(open,origin+'/desk/'); if(errors.length)throw Error(errors.join('\n'))}
  finally{await browser.close();server.close()}
}
