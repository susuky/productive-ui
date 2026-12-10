import readline from 'node:readline';
import {pathToFileURL} from 'node:url';
export default async s=>{
 const source=s.path.join(s.docs,'print-studio');
 const first=s.path.join(s.evidence,'first');
 const generation=await s.runChild('first-generation',['node',s.path.join(source,'render.mjs'),s.path.join(source,'model.json'),first]);
 const p=s.spawn('python3',[s.path.join(s.diagramTools,'scripts/mcp_server.py')],{cwd:s.root,detached:true,stdio:['pipe','pipe','pipe'],env:{...process.env,DISPLAY:':459'}});
 const ended=new Promise(resolve=>p.once('close',(code,signal)=>resolve({code,signal})));
 s.children.push({name:'diagram-mcp',p,ended});s.diagramMcp=p;
 p.stderr.on('data',chunk=>s.fs.appendFile(s.path.join(s.evidence,'diagram-mcp-stderr.log'),chunk));
 const pending=new Map();let id=0;
 readline.createInterface({input:p.stdout}).on('line',line=>{const response=JSON.parse(line);const cb=pending.get(response.id);if(cb){pending.delete(response.id);cb(response);}});
 p.on('close',()=>{for(const cb of pending.values())cb({error:{message:'MCP process closed'}});pending.clear();});
 s.mcpCall=async(method,params,name)=>{
  const request={jsonrpc:'2.0',id:++id,method,params};
  const response=await new Promise(resolve=>{pending.set(request.id,resolve);p.stdin.write(JSON.stringify(request)+'\n');});
  const safe=structuredClone(response);
  for(const [index,item]of (safe.result?.content||[]).entries())if(item.type==='image'){const filename=name+'-'+index+'.png';const data=Buffer.from(item.data,'base64');await s.fs.writeFile(s.path.join(s.evidence,filename),data);delete item.data;item.savedAs=filename;item.bytes=data.length;}
  await s.record(name+'.json',{at:new Date().toISOString(),request,response:safe});
  return safe;
 };
 const initialized=await s.mcpCall('initialize',{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'source-cold-459',version:'1.0'}},'mcp-initialize');
 p.stdin.write(JSON.stringify({jsonrpc:'2.0',method:'notifications/initialized'})+'\n');
 const schema=await s.mcpCall('tools/list',{},'mcp-tools');
 const checks=[];
 for(const stem of ['swimlane','sequence-proof','sequence-outcome']){
  const filename=s.path.join(first,stem+'.html');
  const checked=await s.mcpCall('tools/call',{name:'check',arguments:{path:filename}},'first-'+stem+'-check');
  checks.push({stem,result:checked.result||checked.error});s.out({firstCheck:stem,result:checked.result||checked.error});
  await s.mcpCall('tools/call',{name:'render',arguments:{path:filename,scale:1}},'first-'+stem+'-render');
 }
 const browserResults=[];
 for(const stem of ['swimlane','sequence']){
  const context=await s.browser.newContext({offline:true,viewport:{width:1280,height:900}});
  const page=await context.newPage();const requests=[];page.on('request',req=>{if(!req.url().startsWith('file:'))requests.push(req.url());});
  s.contexts.push({name:'first-'+stem,context,page});await page.goto(pathToFileURL(s.path.join(first,stem+'.html')).href);await page.evaluate(()=>document.fonts.ready);
  await s.shot('first-'+stem+'-desktop',page);await page.screenshot({path:s.path.join(s.evidence,'first-'+stem+'-full.png'),fullPage:true});
  const geometry=await page.evaluate(()=>({outside:[...document.querySelectorAll('svg text')].filter(t=>{const b=t.getBBox(),vb=t.ownerSVGElement.viewBox.baseVal;return b.x<0||b.y<0||b.x+b.width>vb.width||b.y+b.height>vb.height;}).map(t=>t.textContent),nodes:[...document.querySelectorAll('g[id^="step-"]')].map(g=>{const r=g.querySelector('rect'),box=r.getBBox();return{id:g.id,text:[...g.querySelectorAll('text')].map(t=>{const b=t.getBBox();return{value:t.textContent,left:b.x,right:b.x+b.width,inside:b.x>=box.x+8&&b.x+b.width<=box.x+box.width-8}})};})}));
  await s.record('first-'+stem+'-browser.json',{offline:true,externalRequests:requests,geometry});browserResults.push({stem,externalRequests:requests,outside:geometry.outside,textOverflow:geometry.nodes.flatMap(n=>n.text.filter(t=>!t.inside).map(t=>({id:n.id,...t})))});
  s[stem+'Page']=page;
 }
 await s.record('first-run.json',{generation,server:initialized.result?.serverInfo,tools:schema.result?.tools.map(t=>t.name),checks,browserResults});
 return{generation,server:initialized.result?.serverInfo,tools:schema.result?.tools.map(t=>t.name),checks,browserResults};
};