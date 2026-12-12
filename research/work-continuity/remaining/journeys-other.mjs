import {continueOther} from './continue-other.mjs';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile,stat} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
const root=resolve('docs'),out=resolve('.artifacts/joint-iteration/remaining-work');
const ids=new Set(['morrow-press','manri','page-edge','borrowed']);
const requested=new Set(process.argv.slice(2));
const catalog=JSON.parse(await readFile('docs/work/catalog.json','utf8')).projects.filter(p=>ids.has(p.id)&&(!requested.size||requested.has(p.id)));
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.ttf':'font/ttf','.mp4':'video/mp4','.webm':'video/webm','.vtt':'text/vtt','.pdf':'application/pdf'};
const server=createServer(async(req,res)=>{try{
let name=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/productive-ui\//,'/');
let path=resolve(root,'.'+name);if((await stat(path)).isDirectory())path+='/index.html';const data=await readFile(path);
res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream'});res.end(data);
}catch{res.writeHead(404);res.end('Not found')}});
await mkdir(out,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port+'/productive-ui/work/';
const browser=await chromium.launch({channel:'chrome',headless:true});
const observations=[];
try{for(const p of catalog){
 const item={id:p.id,task:p.task,href:p.href,views:[]};
 for(const [width,height] of [[1440,900],[390,844],[320,568]]){
 const context=await browser.newContext({viewport:{width,height},hasTouch:width<500,reducedMotion:'reduce',permissions:['clipboard-read','clipboard-write']}),page=await context.newPage();
 page.setDefaultTimeout(8000);const errors=[],failed=[];page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>failed.push({url:r.url(),error:r.failure()?.errorText}));
 await page.goto(new URL(p.href,base).href,{waitUntil:'networkidle',timeout:30000});await page.evaluate(()=>document.fonts.ready);
 try{
const fill=async(name,value)=>page.getByLabel(name,{exact:true}).fill(value);
if(p.id==='morrow-press'){
 await page.getByRole('button',{name:'Edit',exact:true}).click();await fill('Job title','Seed swap second proof');await page.getByRole('dialog').getByRole('button',{name:'Save job',exact:true}).click();
 await fill('Copies','240');await page.getByRole('button',{name:'Save job',exact:true}).click();await page.locator('header summary:visible').click();
}else if(p.id==='manri'){
 await page.getByRole('button',{name:'選家庭',exact:true}).click();await fill('拍攝人數','4');await fill('希望月份','2027-01');await fill('照片用途','Family album');await fill('拍攝想法與需求','Natural light at home.');await fill('你的名字','Ada Lin');await fill('聯絡方式','ada@example.test');
 await page.getByRole('button',{name:'儲存草稿',exact:true}).click();await page.getByRole('button',{name:'複製詢問內容',exact:true}).click();await writeFile(out+'/manri-copied.txt',await page.evaluate(()=>navigator.clipboard.readText()));
}else if(p.id==='page-edge'){
 await page.getByRole('button',{name:'預留《沿著河，慢慢走》',exact:true}).click();await page.getByRole('button',{name:'待預留，1 本',exact:true}).click();await page.getByRole('button',{name:'增加《沿著河，慢慢走》數量',exact:true}).click();await fill('怎麼稱呼你','Ada Lin');await fill('電話或 Email','ada@example.test');await fill('哪天來取書','2026-12-20');await page.getByRole('button',{name:'確認預留',exact:true}).click();await page.getByRole('dialog',{name:'預留成功',exact:true}).waitFor();
}else if(p.id==='borrowed'){
 await page.getByRole('button',{name:'借出 雷射水平儀',exact:true}).click();await fill('借用人','Ada Lin');await fill('聯絡方式','ada@example.test');await fill('工具會放在哪裡','Room 3');await fill('約定歸還日期','2026-12-20');await page.getByRole('button',{name:'借出',exact:true}).click();await page.locator('header summary:visible').click();
}else{
 await page.getByRole('button',{name:'Edit Toasters & kettles',exact:true}).click();await page.getByRole('button',{name:'Move session to 11:30 AM–12:45 PM',exact:true}).click();await page.getByRole('button',{name:'Save',exact:true}).click();await page.locator('header summary:visible').click();
}
}catch(e){errors.push('inspection: '+e.message);}
try{item.journeys??=[];item.journeys.push(await continueOther(page,p,browser,out,width,height,base));}catch(e){errors.push('journey: '+e.message);}
const file=p.id+'-journey-'+width;await page.screenshot({path:out+'/'+file+'.jpg',quality:80});
 await writeFile(out+'/'+file+'.txt',await page.locator('body').ariaSnapshot());
 item.views.push({width,height,errors,failed,overflow:await page.evaluate(()=>Math.max(0,document.documentElement.scrollWidth-innerWidth)),snapshot:file+'.txt',screenshot:file+'.jpg'});
 await context.close();
 }
 observations.push(item);console.log(p.id,JSON.stringify(item.views.map(v=>({width:v.width,errors:v.errors,failed:v.failed.length,overflow:v.overflow}))));
}
}finally{await writeFile(out+'/other-journeys-observations.json',JSON.stringify(observations,null,2)+'\n');await browser.close();await new Promise(r=>server.close(r));}

if(observations.some(x=>x.views.some(v=>v.errors.length)))process.exitCode=1;
