const fs=require('fs'),path=require('path'),http=require('http'),cp=require('child_process'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const dir=__dirname,root=path.resolve(dir,'../../app/dist/editor'),out=path.join(dir,'secure-native-v3');fs.mkdirSync(out,{recursive:true});
const fixture=path.join(dir,'replay/trio.svg'),saved=path.join(out,'keyboard-saved.svg');assert(!fs.existsSync(saved));
const events=[],errors=[],started=new Date().toISOString(),wait=ms=>new Promise(r=>setTimeout(r,ms));
const srv=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');let f=path.join(root,u.pathname);try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2'})[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)}catch{res.writeHead(404);res.end()}});
const x=(...a)=>cp.execFileSync('xdotool',a.map(String),{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
function windows(){try{return x('search','--onlyvisible','--name','.+','getwindowname','%@').split('\n')}catch{return []}}
async function native(kind,file){
 let ids=[];for(let i=0;i<100;i++){try{ids=x('search','--onlyvisible','--name','^(Select|Open|Choose|Save|File|Warning)').split('\n');if(ids.length&&ids[0])break}catch{}await wait(35)}
 assert(ids.length&&ids[0],JSON.stringify(windows()));events.push({native:kind,windows:windows()});x('windowfocus','--sync',ids.at(-1));
 cp.execFileSync('import',['-window','root',path.join(out,kind+'-dialog.png')]);
 if(kind==='open')x('key','--clearmodifiers','ctrl+l');
 x('key','--clearmodifiers','ctrl+a');x('type','--clearmodifiers','--delay','1',file);x('key','Return');
 for(let i=0;i<100&&windows().some(t=>/^(Select|Open|Choose|Save|File|Warning)/.test(t));i++)await wait(35);
}
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));let b;try{
 b=await chromium.launch({headless:false,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--lang=en-US']});const c=await b.newContext({viewport:{width:1440,height:900},locale:'en-US',deviceScaleFactor:1}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:'+srv.address().port+'/index.html');await p.waitForFunction(()=>window.svgEditor?.isReady);await p.keyboard.press('Escape');await wait(150);
 const env=await p.evaluate(()=>({secure:isSecureContext,open:typeof showOpenFilePicker,save:typeof showSaveFilePicker,css:[innerWidth,innerHeight],origin:location.origin}));assert(env.secure);assert.equal(env.open,'function');events.push(env);
 async function menu(re){let n=0;while(await p.evaluate(()=>document.activeElement.tagName)!=='SE-MENU'&&n++<32)await p.keyboard.press('Shift+Tab');assert(n<32);await p.keyboard.press('Enter');await wait(180);const loc=p.getByRole('menuitem',{name:re}),dst=await loc.boundingBox();assert(dst);let match=false;for(let i=0;i<12;i++){const y=await p.evaluate(()=>document.activeElement.getBoundingClientRect().y);if(i>0&&Math.abs(y-dst.y)<1){match=true;break}await p.keyboard.press('ArrowDown');await wait(60)}assert(match,'Menu target');events.push({keyboardTarget:String(re),focus:await p.evaluate(()=>document.activeElement.textContent.trim())});await p.keyboard.press('Enter');}
 await menu(/Open SVG/);await native('open',fixture);await p.locator('#berry').waitFor({state:'attached'});const before=await p.locator('#berry').getAttribute('x');await p.locator('#berry').click();await p.keyboard.press('ArrowRight');assert.equal(Number(await p.locator('#berry').getAttribute('x')),Number(before)+1);
 await menu(/Save as SVG/);await native('save',saved);for(let i=0;i<150;i++){if(fs.existsSync(saved)&&fs.readFileSync(saved,'utf8').includes('</svg>'))break;await wait(30)}assert(fs.existsSync(saved),'Actual file saved');
 const xml=fs.readFileSync(saved,'utf8');assert(xml.includes('id="berry"'));events.push({saved:path.basename(saved),bytes:Buffer.byteLength(xml),beforeX:before,afterX:await p.locator('#berry').getAttribute('x')});await p.screenshot({path:path.join(out,'saved.png')});await c.close();
 }catch(e){errors.push(e.stack);process.exitCode=1}finally{if(b)await b.close();await new Promise(r=>srv.close(r));fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({started,ended:new Date().toISOString(),events,errors},null,2));console.log(JSON.stringify({events,errors}));}})();
