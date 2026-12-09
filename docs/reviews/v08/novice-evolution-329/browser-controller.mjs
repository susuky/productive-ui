
import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import http from 'node:http';
import {measureWorkspace} from './skill-package/scripts/measure-workspace.mjs';
import {enlargeText,observeEnlargedText,restoreText} from './skill-package/scripts/text-enlargement.mjs';
import {auditInterface} from './skill-package/scripts/audit-interface.mjs';
const C={browser:null,ctx:null,page:null,contexts:[],errors:[],root:'/home/nvidia/ping/productive-ui',measureWorkspace,enlargeText,observeEnlargedText,restoreText,auditInterface};
C.ev=C.root+'/evidence/v08/novice-evolution-329';C.ar=C.root+'/.artifacts/novice-evolution-329';
C.launch=async({profile='main-profile',viewport={width:1440,height:1000},offline=false,extra=[]}={})=>{
 C.ctx=await chromium.launchPersistentContext(C.ar+'/'+profile,{executablePath:'/usr/bin/google-chrome',headless:true,viewport,acceptDownloads:true,args:['--no-sandbox',...extra]});
 await C.ctx.setOffline(offline);C.page=C.ctx.pages()[0]||await C.ctx.newPage();C.page.on('pageerror',e=>C.errors.push(e.message));return {version:C.ctx.browser()?.version()||await C.page.evaluate(()=>navigator.userAgent),initialURL:C.page.url()};
};
C.shot=async(name,fullPage=false)=>C.page.screenshot({path:C.ev+'/captures/'+name+'.png',fullPage});
C.export=async(name)=>{
 const p=C.page;await p.getByRole('button',{name:'資料',exact:true}).click();const w=p.waitForEvent('download');await p.getByRole('button',{name:'匯出完整工作室'}).click();const d=await w;const to=C.ev+'/downloads/'+name+'.json';await d.saveAs(to);await p.getByRole('button',{name:'關閉',exact:true}).click();return {path:to,data:JSON.parse(await fs.readFile(to,'utf8'))};
};
C.close=async()=>{for(const cx of C.contexts)await cx.close().catch(()=>{});C.contexts=[];if(C.ctx)await C.ctx.close();C.ctx=null;C.page=null;if(C.browser)await C.browser.close();C.browser=null};
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
const server=http.createServer(async(req,res)=>{
 if(req.method!=='POST'){res.end('329 browser controller');return}
 let body='';for await(const c of req)body+=c;
 try{const {code}=JSON.parse(body);const out=await new AsyncFunction('C','page','fs','chromium',code)(C,C.page,fs,chromium);res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({ok:true,result:out}));}
 catch(e){const record={at:new Date().toISOString(),error:e.stack};await fs.appendFile(C.ev+'/controller-failures.jsonl',JSON.stringify(record)+'\n');if(C.page)await C.shot('failure-'+Date.now()).catch(()=>{});res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({ok:false,error:e.stack}));}
});
server.listen(26579,'127.0.0.1',()=>console.log('controller 26579 PID '+process.pid));
process.on('SIGTERM',async()=>{await C.close();server.close(()=>process.exit(0))});
