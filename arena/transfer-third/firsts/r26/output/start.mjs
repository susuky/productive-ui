import {chromium} from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import AxeBuilder from '@axe-core/playwright';
export const prefix=process.argv[2]||'first';
export const record=(name,v)=>fs.writeFileSync('output/'+prefix+'-'+name+'.json',JSON.stringify(v,null,2));
export const shot=async(page,name,fullPage=false)=>page.screenshot({path:'output/'+prefix+'-'+name+'.png',fullPage});
export const check=async(page,name,axe=true)=>{
  const result=await page.evaluate(auditInterface);
  const size=await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight]);
  const violations=axe?(await new AxeBuilder({page}).analyze()).violations:[];
  record(name,{result,size,violations});
  console.log(name,size,'findings',result.findings?.length,result.findings?.slice(0,3).map(x=>[x.type||x.issue,x.selector]),'axe',violations.map(v=>[v.id,v.nodes[0].target]));
};
export async function bothSizes(page,title){
  for(const [n,opts] of [['root',2],['fixed',{factor:2,includeRoot:false}]]){
    const scale=await page.evaluate(enlargeText,opts);
    record(title+'-'+n+'-scale',scale);
    await check(page,title+'-'+n,false);
    await shot(page,title+'-'+n,true);
    await page.evaluate(restoreText);
  }
}
export const click=async(page,act,opts={})=>page.locator('button[data-act="'+act+'"]:visible').first().click(opts);
export async function start(run){
  const route='/nested/food/v26/';
  const server=http.createServer((req,res)=>{
    let path=req.url.split('?')[0].slice(route.length)||'index.html';
    if(!req.url.startsWith(route)||!fs.readdirSync('site').includes(path)){res.writeHead(404).end();return}
    res.writeHead(200,{'Content-Type':({'js':'application/javascript','css':'text/css','html':'text/html'}[path.split('.').pop()])+'; charset=utf-8'});
    res.end(fs.readFileSync('site/'+path));
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  let b;
  try{
    b=await chromium.launch({headless:true});
    const url='http://127.0.0.1:'+server.address().port+route;
    const errors=[];
    const open=async(width,height,mobile=false)=>{
      const ctx=await b.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,locale:'zh-TW',acceptDownloads:true});
      const p=await ctx.newPage();p.setDefaultTimeout(3500);
      p.on('pageerror',e=>{console.error('PAGE ERROR',e.message);errors.push(e.message)});
      await p.goto(url+'index.html?board=1');
      await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
      await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
      return p;
    };
    await run(open,url,b);
    assert.deepEqual(errors,[]);
  }finally{
    await b?.close();server.close();
  }
}

