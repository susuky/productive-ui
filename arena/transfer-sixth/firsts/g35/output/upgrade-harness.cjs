'use strict';
const {chromium}=require('playwright');
const fs=require('node:fs'), http=require('node:http'), path=require('node:path');
const sizes=[[1440,900],[390,640],[320,480]];
let assets='input/product';
const route='/work/paperform/';
const types={'html':'text/html; charset=utf-8','js':'application/javascript; charset=utf-8','css':'text/css','json':'application/json'};
const server=http.createServer((req,res)=>{
  const name=req.url.slice(route.length)||'index.html';
  if(!req.url.startsWith(route) || !['index.html','style.css','app.js','sample.json'].includes(name)) {
    res.writeHead(404);res.end();return;
  }
  res.writeHead(200,{'Content-Type':types[name.split('.')[1]],'Cache-Control':'no-cache'});
  fs.createReadStream(path.join(assets,name)).pipe(res);
});
module.exports=async function run(folder,scenario){
  const dir=path.join('output',folder);
  fs.mkdirSync(dir,{recursive:true});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({args:['--disable-gpu']});
  const results={start:new Date(),browser:browser.version(),origin,route,runs:[]};
  try{
    for (const [width,height] of sizes){
      const touch=width<800;
      const config={viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1,locale:'en-US'};
      const log={config,views:[],errors:[],blocked:[],files:[],checks:[]};results.runs.push(log);
      async function open(){
        const context=await browser.newContext(config);
        await context.route('**/*',r=>{
          const address=r.request().url();
          if(new URL(address).origin===origin)return r.continue();
          log.blocked.push(address);return r.abort();
        });
        const page=await context.newPage();
        page.setDefaultTimeout(3500);
        page.on('pageerror',e=>log.errors.push(e.message));
        page.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())});
        await page.goto(origin+route);
        await page.locator('#paper [data-id]').first().waitFor();
        return page;
      }
      assets='input/product';
      const p=await open();
      const click=async locator=>touch?await locator.tap():await locator.click();
      const act=async (sel,page=p)=>click(page.locator(sel));
      const file=name=>path.join(dir,width+'-'+name);
      const capture=async (name,page=p)=>{
        await page.screenshot({path:file(name+'.png')});
        const view=await page.locator('html').evaluate(root=>{
          const pos=sel=>{
            const node=root.querySelector(sel);
            if (!node || !node.getClientRects().length)return null;
            const {x,y,width,height}=node.getBoundingClientRect();
            return {x,y,width,height,scrollWidth:node.scrollWidth,clientWidth:node.clientWidth};
          };
          const content=sel=>root.querySelector(sel)?.innerText;
          return {
            innerWidth,innerHeight,devicePixelRatio,touchPoints:navigator.maxTouchPoints,language:navigator.language,
            viewport:[visualViewport.width,visualViewport.height],scroll:[root.scrollWidth,root.scrollHeight,scrollX,scrollY],
            paper:pos('#paper'),status:content('#status'),warning:content('#warning'),gap:content('#gap'),
            page:content('#pages [aria-pressed=true]'),selected:content('#selected'),
            geometry:[...root.querySelectorAll('#edit input')].filter(n=>n.getClientRects().length).map(n=>[n.name,n.value,pos('[name="'+n.name+'"]')]),
            buttons:[...root.querySelectorAll('button,summary')].filter(n=>n.getClientRects().length).map(n=>{
              let b=n.getBoundingClientRect();return [n.id||n.innerText,b.x,b.y,b.width,b.height]
            })
          }
        });
        log.views.push({name,...view});
        console.log(width,name,view.viewport,view.scroll,Math.round(view.paper.width)+'×'+Math.round(view.paper.height),view.page,(view.selected||'').replaceAll('\n',' — '),view.warning||view.gap,view.status);
        return view;
      }
      const check=(ok,name,actual)=>{
        log.checks.push({name,passed:!!ok,actual});
        if(!ok)console.log(width,'FAIL',name,actual);
      };
      try{
        await scenario({upgrade:()=>{assets='site'},width,height,touch,p,open,click,act,capture,file,log,check});
        console.log(width,log.checks.length,'checks',log.checks.filter(c=>!c.passed).length,'failed',log.errors,log.blocked);
      } catch(e){
        log.errors.push(e.stack); console.log(width,e.message);
        await p.screenshot({path:file('interrupted.png')}).catch(()=>{});
      }finally{
        for(const c of browser.contexts()) await c.close();
        fs.writeFileSync(path.join(dir,'observations.json'),JSON.stringify(results,null,2));
      }
    }
  }finally{
    await browser.close();server.close();
    results.end=new Date();
    fs.writeFileSync(path.join(dir,'observations.json'),JSON.stringify(results,null,2));
  }
};
