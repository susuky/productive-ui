import readline from 'node:readline';
import {pathToFileURL} from 'node:url';
export default async s=>{
 const previous=s.children.find(c=>c.p===s.diagramMcp);s.diagramMcp.stdin.end();const oldClosed=await previous.ended;
 const p=s.spawn(s.diagramPython,[s.path.join(s.diagramTools,'scripts/mcp_server.py')],{cwd:s.root,detached:true,stdio:['pipe','pipe','pipe'],env:{...process.env,DISPLAY:':459'}});
 const ended=new Promise(resolve=>p.once('close',(code,signal)=>resolve({code,signal})));s.children.push({name:'diagram-mcp-playwright',p,ended});s.diagramMcp=p;
 p.stderr.on('data',chunk=>s.fs.appendFile(s.path.join(s.evidence,'diagram-mcp-playwright-stderr.log'),chunk));
 const pending=new Map();let id=0;
 readline.createInterface({input:p.stdout}).on('line',line=>{const response=JSON.parse(line),cb=pending.get(response.id);if(cb){pending.delete(response.id);cb(response);}});
 p.on('close',()=>{for(const cb of pending.values())cb({error:{message:'MCP process closed'}});pending.clear();});
 s.mcpCall=async(method,params,name)=>{
  const request={jsonrpc:'2.0',id:++id,method,params};
  const response=await new Promise(resolve=>{pending.set(request.id,resolve);p.stdin.write(JSON.stringify(request)+'\n');});
  const safe=structuredClone(response);
  for(const [index,item]of (safe.result?.content||[]).entries())if(item.type==='image'){const filename=name+'-'+index+'.png',data=Buffer.from(item.data,'base64');await s.fs.writeFile(s.path.join(s.evidence,filename),data);delete item.data;item.savedAs=filename;item.bytes=data.length;}
  await s.record(name+'.json',{at:new Date().toISOString(),request,response:safe});return safe;
 };
 const init=await s.mcpCall('initialize',{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'source-cold-459',version:'1.0'}},'mcp-playwright-initialize');
 p.stdin.write(JSON.stringify({jsonrpc:'2.0',method:'notifications/initialized'})+'\n');
 const schemas=await s.mcpCall('tools/list',{},'mcp-playwright-tools');
 const results=[];
 for(const stem of ['swimlane','sequence-proof','sequence-outcome']){
  const filename=s.path.join(s.evidence,'refined',stem+'.html');
  const checked=await s.mcpCall('tools/call',{name:'check',arguments:{path:filename}},'refined-'+stem+'-check');
  const rendered=await s.mcpCall('tools/call',{name:'render',arguments:{path:filename,scale:1}},'refined-'+stem+'-render');
  results.push({stem,check:checked.result||checked.error,render:rendered.result||rendered.error});s.out({refined:results.at(-1)});
 }
 const selected=s.path.join(s.evidence,'refined/swimlane.html');
 const exported=await s.mcpCall('tools/call',{name:'export',arguments:{path:selected,format:'png'}},'refined-swimlane-png-export');
 const svg=await s.runChild('refined-svg-export',[s.diagramPython,s.path.join(s.diagramTools,'scripts/export_svg.py'),selected,s.path.join(s.evidence,'refined/swimlane.svg'),'--system-fonts']);
 const offlineCheck=await s.runChild('refined-offline-check',[s.diagramPython,s.path.join(s.diagramTools,'scripts/self_check.py'),'--offline',selected]);
 const browserResults=[];
 for(const width of [1280,390,320]){
  const context=await s.browser.newContext({offline:true,viewport:{width,height:900}});const page=await context.newPage();s.contexts.push({name:'refined-'+width,context,page});
  const external=[];page.on('request',r=>{if(!r.url().startsWith('file:'))external.push(r.url());});
  await page.goto(pathToFileURL(selected).href);await page.evaluate(()=>document.fonts.ready);await s.shot('refined-'+width+'-initial',page);
  const diagram=page.locator('.diagram-container').first();await diagram.focus();await page.keyboard.press('ArrowRight');await s.delay(100);
  const localScroll=await diagram.evaluate(el=>({scrollLeft:el.scrollLeft,scrollWidth:el.scrollWidth,clientWidth:el.clientWidth,minSvgWidth:getComputedStyle(el.querySelector('svg')).minWidth}));
  await page.getByRole('link',{name:'Read handoff',exact:true}).focus();await page.keyboard.press('Enter');await s.delay(100);
  const nativeLink=await page.evaluate(()=>({hash:location.hash,detailsOpen:document.querySelector('details').open,textVisible:!!document.querySelector('#text-handoff').getClientRects().length,bodyWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,note:document.querySelector('details .note').textContent}));
  await s.shot('refined-'+width+'-text',page);
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');
  await page.locator('#text-handoff').scrollIntoViewIfNeeded();await s.shot('refined-'+width+'-text200',page);
  const enlarged=await page.evaluate(()=>({rootFont:getComputedStyle(document.documentElement).fontSize,bodyWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,textFont:getComputedStyle(document.querySelector('#text-handoff li')).fontSize,note:document.querySelector('details .note').textContent}));
  browserResults.push({width,offline:true,externalRequests:external,localScroll,nativeLink,enlarged});
  if(width===1280)s.selectedPage=page;
 }
 const svgContext=await s.browser.newContext({offline:true,viewport:{width:1200,height:900}});const svgPage=await svgContext.newPage();s.contexts.push({name:'native-svg',context:svgContext,page:svgPage});
 await svgPage.goto(pathToFileURL(s.path.join(s.evidence,'refined/swimlane.svg')).href);await svgPage.evaluate(()=>document.fonts.ready);await svgPage.screenshot({path:s.path.join(s.evidence,'refined-native-svg.png'),fullPage:true});
 const nativeSvg=await svgPage.evaluate(()=>({viewBox:document.querySelector('svg').getAttribute('viewBox'),text:[...document.querySelectorAll('svg text')].map(t=>t.textContent),remoteReferences:[...document.querySelectorAll('[href],[src]')].map(e=>e.getAttribute('href')||e.getAttribute('src')).filter(v=>/^https?:/.test(v))}));
 await s.record('refined-native-svg.json',nativeSvg);
 await s.record('refined-run.json',{oldClosed,python:s.diagramPython,server:init.result?.serverInfo,tools:schemas.result?.tools.map(t=>t.name),results,exported:exported.result||exported.error,svg,offlineCheck,browserResults,nativeSvg});
 return{oldClosed,results,exported:exported.result||exported.error,svg,offlineCheck,browserResults,nativeSvg};
};