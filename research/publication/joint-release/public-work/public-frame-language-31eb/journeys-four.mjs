import {continueJourney} from './continue-four.mjs';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile,stat} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
const root=resolve('docs'),out=resolve('.artifacts/joint-iteration/public-frame-language-31eb');
const ids=new Set(['coffee-notes','frame-studio','cue-desk','shoe-bench']);
const requested=new Set(process.argv.slice(2));
const catalog=JSON.parse(await readFile('docs/work/catalog.json','utf8')).projects.filter(p=>ids.has(p.id)&&(!requested.size||requested.has(p.id)));
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.ttf':'font/ttf','.mp4':'video/mp4','.webm':'video/webm','.vtt':'text/vtt','.pdf':'application/pdf'};
const server=createServer(async(req,res)=>{try{
let name=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/productive-ui\//,'/');
let path=resolve(root,'.'+name);if((await stat(path)).isDirectory())path+='/index.html';const data=await readFile(path);
res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream'});res.end(data);
}catch{res.writeHead(404);res.end('Not found')}});
await mkdir(out,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='https://susuky.github.io/productive-ui/work/';
const browser=await chromium.launch({channel:'chrome',headless:true});
const observations=[];
try{for(const p of catalog){
 const item={id:p.id,task:p.task,href:p.href,views:[]};
 for(const [width,height] of [[1440,900],[390,844],[320,568]]){
 const context=await browser.newContext({viewport:{width,height},hasTouch:width<500,reducedMotion:'reduce'}),page=await context.newPage();
 page.setDefaultTimeout(10000);const errors=[],failed=[];page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>failed.push({url:r.url(),error:r.failure()?.errorText}));
 await page.goto(new URL(p.href,base).href,{waitUntil:'networkidle',timeout:30000});await page.evaluate(()=>document.fonts.ready);
 if(p.id==='frame-studio') await page.getByRole('link',{name:'繁中',exact:true}).click();
 try {
const fill=async(name,value)=>page.getByLabel(name,{exact:true}).fill(value);
if(p.id==='coffee-notes'){
 await page.getByRole('button',{name:'記一杯',exact:true}).click();await page.getByRole('textbox',{name:'豆子名稱 必填',exact:true}).fill('Dawn roast 測試');
 await fill('咖啡豆 g','20');await fill('注水量 g','300');await fill('品飲感想','Orange, honey; one repeatable cup.');
 await page.getByRole('button',{name:'儲存筆記',exact:true}).click();
 
}else if(p.id==='frame-studio'){
 await page.getByRole('button',{name:'新接一件',exact:true}).click();await fill('作品名稱','Paper sky 測試');await fill('客人姓名','Ada Lin');
 await fill('作品寬（cm）','20');await fill('作品高（cm）','30');await fill('客戶備註，會列入報價','Keep the original paper.');
 await page.getByRole('button',{name:'儲存案件',exact:true}).click();
 if(width<700)await page.getByRole('button',{name:'回案件清單',exact:true}).click();await page.getByRole('button',{name:'資料與設定',exact:true}).click();
}else if(p.id==='cue-desk'){
 await page.getByRole('button',{name:'＋ 建立場次',exact:true}).click();await fill('場次名稱','Local rehearsal 測試');await fill('演出日期','2026-12-20');
 await fill('場務負責人','Ada');await fill('開門時間','18:30');await fill('演出時間','19:00');await fill('完整交代','Quiet sound check, then stage lights.');
 await page.getByRole('button',{name:'儲存',exact:true}).click();await page.getByRole('button',{name:'資料',exact:true}).click();
}else{
 await page.getByRole('button',{name:'＋ 接件',exact:true}).click();await fill('客人姓名','Ada Lin');await fill('電話','0900000000');
 await fill('鞋款與原始鞋況','Brown boots; worn right heel.');await fill('維修工作','Replace both heels');await fill('報價（NT$）','850');
 await fill('累計已收（NT$）','200');await fill('取件日期','2026-12-20');await fill('取件時間','14:30');
 await page.getByRole('button',{name:'儲存維修單',exact:true}).click();await page.getByRole('button',{name:'資料',exact:true}).click();
}
} catch(e) { errors.push('inspection: '+e.message); }
try{item.journeys??=[];item.journeys.push(await continueJourney(page,p,browser,out,width,height,base));}catch(e){errors.push('journey: '+e.message);}
const file=p.id+'-journey-'+width;await page.screenshot({path:out+'/'+file+'.jpg',quality:80});
 await writeFile(out+'/'+file+'.txt',await page.locator('body').ariaSnapshot());
 item.views.push({width,height,errors,failed,overflow:await page.evaluate(()=>Math.max(0,document.documentElement.scrollWidth-innerWidth)),snapshot:file+'.txt',screenshot:file+'.jpg'});
 await context.close();
 }
 observations.push(item);console.log(p.id,JSON.stringify(item.views.map(v=>({width:v.width,errors:v.errors,failed:v.failed.length,overflow:v.overflow}))));
}
}finally{await writeFile(out+'/journeys-observations.json',JSON.stringify(observations,null,2)+'\n');await browser.close();await new Promise(r=>server.close(r));}

if(observations.some(x=>x.views.some(v=>v.errors.length)))process.exitCode=1;
