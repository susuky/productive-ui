import {chromium} from 'playwright';
import fs from 'node:fs';import http from 'node:http';import path from 'node:path';
const root=path.resolve('docs'),out=path.join(root,'reviews/v08/showcase');
const server=http.createServer((req,res)=>{let p=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');try{res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png'})[path.extname(p)]||'application/octet-stream');res.end(fs.readFileSync(p));}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const routes={home:'/',margin:'/studies/margin/',festival:'/studies/festival/',demo:'/demo/?scene=inbox&mode=after&embed=1',queue:'/arena/candidates/queue-productive-ui-v08-1/'};
const names=process.argv[2]?.split(',')||Object.keys(routes),prefix=process.argv[3]||'after',observations=[];
try{for(const name of names){for(const [size,viewport]of Object.entries({desktop:{width:1440,height:900},phone:{width:390,height:844},short:{width:320,height:568}})){
 const context=await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:'reduce'}),page=await context.newPage();await page.goto('http://127.0.0.1:'+server.address().port+routes[name]);await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:out+'/'+prefix+'-'+name+'-'+size+'.jpg',quality:90,animations:'disabled'});
 observations.push({name,size,viewport,...await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,h1:document.querySelector('h1')?.textContent.trim(),firstAction:[...document.querySelectorAll('button,a')].filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&r.top>=0&&r.bottom<=innerHeight}).length,search:document.querySelector('#search-wrap')?.getBoundingClientRect().toJSON(),firstFilmSave:document.querySelector('.film-card .save-button')?.getBoundingClientRect().toJSON()}))});
 if(size==='desktop'&&name==='margin')await page.locator('.hero-art').screenshot({path:root+'/assets/margin-v08-feature.jpg',quality:94});
 if(size==='desktop'){const alt=out+'/compositions/'+name+'-route-a.css';if(fs.existsSync(alt)){await page.addStyleTag({content:fs.readFileSync(alt,'utf8')});await page.screenshot({path:out+'/'+name+'-route-a-desktop.jpg',quality:90});}}
 await context.close();
}}fs.writeFileSync(out+'/'+prefix+'.json',JSON.stringify({measured:new Date().toISOString(),observations},null,2));console.log(JSON.stringify(observations));}
finally{await browser.close();await new Promise(r=>server.close(r));}
