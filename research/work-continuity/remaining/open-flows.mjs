import {createServer} from 'node:http';
import {readFile,mkdir,writeFile,stat} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
const root=resolve('docs'),out=resolve('.artifacts/joint-iteration/remaining-work');
const ids=new Set(['coffee-notes','morrow-press','frame-studio','manri','page-edge','borrowed','mend','cue-desk','shoe-bench']);
const catalog=JSON.parse(await readFile('docs/work/catalog.json','utf8')).projects.filter(p=>ids.has(p.id));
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
 for(const [width,height] of [[390,844]]){
 const context=await browser.newContext({viewport:{width,height},hasTouch:width<500,reducedMotion:'reduce'}),page=await context.newPage();
 const errors=[],failed=[];page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>failed.push({url:r.url(),error:r.failure()?.errorText}));
 await page.goto(new URL(p.href,base).href,{waitUntil:'networkidle',timeout:30000});await page.evaluate(()=>document.fonts.ready);
 const actions={
'coffee-notes':()=>page.getByRole('button',{name:'記一杯',exact:true}).click(),
'morrow-press':()=>page.getByRole('button',{name:'Edit',exact:true}).click(),
'frame-studio':()=>page.getByRole('button',{name:'新接一件',exact:true}).click(),
'manri':()=>page.getByRole('button',{name:'選家庭',exact:true}).click(),
'page-edge':async()=>{await page.getByRole('button',{name:'預留《沿著河，慢慢走》',exact:true}).click();await page.getByRole('button',{name:/待預留，1 本/}).click();},
'borrowed':()=>page.getByRole('button',{name:'借出 雷射水平儀',exact:true}).click(),
'mend':()=>page.getByRole('button',{name:'Edit Toasters & kettles',exact:true}).click(),
'cue-desk':()=>page.getByRole('button',{name:'＋ 建立場次',exact:true}).click(),
'shoe-bench':()=>page.getByRole('button',{name:'＋ 接件',exact:true}).click()
};await actions[p.id]();
const file=p.id+'-opened-'+width;await page.screenshot({path:out+'/'+file+'.jpg',quality:80});
 await writeFile(out+'/'+file+'.txt',await page.locator('body').ariaSnapshot());
 item.views.push({width,height,errors,failed,overflow:await page.evaluate(()=>Math.max(0,document.documentElement.scrollWidth-innerWidth)),snapshot:file+'.txt',screenshot:file+'.jpg'});
 await context.close();
 }
 observations.push(item);console.log(p.id,JSON.stringify(item.views.map(v=>({width:v.width,errors:v.errors,failed:v.failed.length,overflow:v.overflow}))));
}
}finally{await writeFile(out+'/opened-observations.json',JSON.stringify(observations,null,2)+'\n');await browser.close();await new Promise(r=>server.close(r));}
