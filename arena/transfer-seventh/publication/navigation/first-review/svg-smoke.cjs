const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),child=require('node:child_process'),http=require('node:http'),url=require('node:url'),assert=require('node:assert/strict');
const out=__dirname, file=(name)=>path.join(out,name), write=(name,contents)=>fs.writeFileSync(file(name),typeof contents=='string'?contents:JSON.stringify(contents,null,2));
const root=path.resolve(out,'../../..'),docs=path.join(root,'docs'), mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.mp3':'audio/mpeg','.webp':'image/webp','.wav':'audio/wav','.woff2':'font/woff2','.mjs':'text/javascript','.ico':'image/x-icon'};
let S,B,home,base;
async function serve(fn){
try{if(process.env.ARENA_REVIEW_HTTPS){home=process.env.ARENA_REVIEW_HTTPS;base=new URL('../',home).href.replace(/\/$/,'')}
else{S=http.createServer((req,res)=>{let loc=path.resolve(docs,'.'+decodeURIComponent(new URL(req.url,"http://local").pathname));if(!loc.startsWith(docs+'/'))return res.writeHead(403).end();if(fs.statSync(loc,{throwIfNoEntry:false})?.isDirectory())loc+='/index.html';if(!fs.statSync(loc,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end();res.writeHead(200,{'Content-Type':(mime[path.extname(loc)]||'text/plain')+'; charset=utf-8'});fs.createReadStream(loc).pipe(res)});
await new Promise(r=>S.listen(0,'127.0.0.1',r));base='http://arena.test:'+S.address().port;home=base+'/arena/index.html'}
B=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--disable-gpu','--host-resolver-rules=MAP arena.test 127.0.0.1','--no-proxy-server']});await fn();
}finally{await B?.close();S?.closeAllConnections();if(S)await new Promise(r=>S.close(r))}}
const ctx=async(w=1440,h=w===1440?900:w===390?640:480)=>{const c=await B.newContext({viewport:{width:w,height:h},hasTouch:w<800,isMobile:w<800,ignoreHTTPSErrors:false,acceptDownloads:true});c.setDefaultTimeout(4000);return c};
const wait=p=>p.waitForTimeout(90);
const goto=async(p,query='')=>{await p.goto(home+query,{waitUntil:'load',timeout:15000});await wait(p)};
const body=p=>p.locator('body').innerText();
const visible=p=>p.locator('button:visible,a:visible,select:visible,input:visible,textarea:visible,img:visible,summary:visible,[role=tab]:visible').evaluateAll(es=>es.map(e=>[e.tagName,e.id,e.getAttribute('aria-label')||e.alt||'',e.value||'',e.tagName==='SELECT'?[e.options.length,e.selectedOptions[0]?.textContent]:e.innerText?.trim()?.slice(0,95),e.getAttribute('href')||e.getAttribute('src')||''].filter(Boolean).join(' ')));
const log=console.log;
const hit=async(p,element,keystroke=false)=>{if(p.viewportSize().width<800)await element.tap();else if(keystroke)await element.press('Enter');else await element.click();await wait(p)};
const role=(p,r,name)=>p.getByRole(r,{name,exact:typeof name==='string'});
const button=(p,n)=>role(p,'button',n);const link=(p,n)=>role(p,'link',n);
const shot=(p,n)=>p.screenshot({path:file(n+'.jpg'),type:'jpeg',quality:83});

async function svgSmoke(){
const c=await ctx(),p=await c.newPage(),review={source:'Unmodified local docs on HTTP through arena.test mapped to loopback in Chrome. Native browser file-input and download via editor menus, separate Python XML inspection.',firstAttempts:['Loopback secure context chose File System Access, which does not emit the Playwright filechooser event. Native Xvfb file selection returned to untitled workspace.', 'A first unready local menu timed out. Wait for the browser storage prompt before opening the menu.'],when:new Date().toISOString(),actions:[]};
await goto(p,'?view=results&run=fifth-f03');await hit(p,link(p,'Open corrected preview'));await button(p,'OK').last().waitFor({state:'visible',timeout:9000});await button(p,'OK').last().click();await p.waitForTimeout(700);await p.mouse.click(60,17);await p.waitForTimeout(300);log(p.url(),await p.evaluate(()=>[isSecureContext,typeof showOpenFilePicker]));
const svg='<svg xmlns="http://www.w3.org/2000/svg" width="320" height="220"><rect id="keep" x="35" y="30" width="96" height="105" fill="#228866"/><circle id="edit" cx="242" cy="100" r="40" fill="#d44932"/></svg>';
write('two-shapes.svg',svg);
const [fc]=await Promise.all([p.waitForEvent('filechooser',{timeout:4500}),p.mouse.click(62,89)]);await fc.setFiles(file('two-shapes.svg'));await p.waitForTimeout(500);log('after',await body(p),await p.locator('circle#edit').count(),await p.locator('button:visible').evaluateAll(es=>es.map(e=>e.innerText)));if(await button(p,'OK').count())await button(p,'OK').last().click();await p.waitForTimeout(300);log('after ok',await p.locator('circle#edit').count(),await p.locator('circle#edit').first().boundingBox());await p.locator('circle#edit').first().click();await p.mouse.click(978,877);await p.keyboard.press('ArrowRight');await wait(p);await p.mouse.click(60,17);await wait(p);const [dl]=await Promise.all([p.waitForEvent('download',{timeout:4500}),p.mouse.click(68,153)]);await dl.saveAs(file('two-shapes-edited.svg'));
review.preview=p.url();review.suggested=dl.suggestedFilename();review.readBack=JSON.parse(child.execFileSync('python3',['-c',`from xml.etree import ElementTree as ET
import json,sys
rows=[]
for fn in sys.argv[1:]:
 tree=ET.parse(fn)
 rows.append({e.get('id'):dict(e.attrib) for e in tree.iter() if e.get('id')})
a,b=rows
assert a['keep']==b['keep']
assert float(b['edit']['cx'])==float(a['edit']['cx'])+1
assert b['edit']['fill'].lower()=='#007fff'
assert all(a['edit'][f]==b['edit'][f] for f in ['cy','r'])
print(json.dumps(rows))`,file('two-shapes.svg'),file('two-shapes-edited.svg')],{encoding:'utf8'}));write('svg.json',review);await c.close();log('xml',review.readBack);
for (const [w,act] of [[320,'OK'],[320,'Cancel'],[390,'OK']]){const mc=await ctx(w),q=await mc.newPage();try{
await goto(q,'?view=results&run=fifth-f03');await hit(q,link(q,'Open corrected preview'));await button(q,'OK').last().waitFor({state:'visible',timeout:9000});await q.waitForTimeout(500);
const opts=await q.locator('select#se-storage-pref:visible,#storage_ok:visible,#storage_cancel:visible').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {field:e.id,text:e.innerText,x:r.x,y:r.y,width:r.width,height:r.height,clippedRight:r.right-innerWidth}}));const st={w,act,opts};review.actions.push(st);
if(act==='OK')await shot(q,'svg'+w+'-first');
await hit(q,button(q,act).last());await q.waitForTimeout(300);st.dismissed=!await button(q,'OK').last().isVisible();log('modal',w,act,st.dismissed,opts[0]?.clippedRight);
if(w===320&&act==='OK'){await q.touchscreen.tap(39,16);await q.locator('#tool_save_as').waitFor({state:'visible'});const [fileSaved]=await Promise.all([q.waitForEvent('download',{timeout:4000}),q.locator('#tool_save_as').tap()]);st.firstSave=fileSaved.suggestedFilename();log('first save',st.firstSave)}
}finally{await mc.close();write('svg.json',review)}
}
}serve(svgSmoke).catch(e=>{console.error(e);process.exitCode=1});
