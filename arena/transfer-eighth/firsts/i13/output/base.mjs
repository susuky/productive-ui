import {createServer} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
export const viewports=[[1440,900],[390,640],[320,480]];
export const show=JSON.parse(await readFile('input/show.json','utf8'));
export async function test(fn){
  const server=createServer(async (req,res)=>{
    const path=req.url.split('/stage/')[1]||'index.html';
    if(!/^[\w.-]+$/.test(path)){res.writeHead(404).end();return}
    try{
      const data=await readFile('site/'+path);
      res.writeHead(200,{'Content-Type':({'js':'text/javascript','css':'text/css','html':'text/html','svg':'image/svg+xml','json':'application/json'})[path.split('.').at(-1)]});
      res.end(data);
    }catch{res.writeHead(404).end()}
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({args:['--disable-gpu']});
  const errors=[];
  const make=async([width,height],ctx)=>{
    ctx=ctx||await browser.newContext({viewport:{width,height},deviceScaleFactor:1,locale:'en-US',hasTouch:width<500,isMobile:width<500});
    const p=await ctx.newPage();
    p.on('pageerror',e=>errors.push(e.stack));
    p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
    await p.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():(errors.push('outside request'),route.abort()));
    p.setDefaultTimeout(4500);
    await p.goto(origin+'/stage/');
    await p.locator('#board .current,#board .finish').first().waitFor();
    console.log('Viewport',await p.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,navigator.maxTouchPoints]));
    return p;
  };
  try{await fn(make);if(errors.length)throw Error(errors.join('\n'))}
  finally{if(errors.length)console.log(errors);await browser.close();server.close()}
}
export const shot=(p,name)=>p.screenshot({path:'output/'+name+'.png'});
