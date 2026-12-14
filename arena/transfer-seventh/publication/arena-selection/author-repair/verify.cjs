const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const repo=path.resolve(__dirname,'../../..'),root=path.join(repo,'docs'),label=process.argv[2]||'after';
const rows=[],errors=[],server=http.createServer((req,res)=>{try{const url=new URL(req.url,'http://localhost');let f=path.join(root,url.pathname);if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(process.env.ARENA_SOURCE&&url.pathname==='/arena/arena.js')f=path.resolve(process.env.ARENA_SOURCE);res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'})[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)}catch{res.writeHead(404);res.end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=process.env.ARENA_URL||'http://127.0.0.1:'+server.address().port+'/arena/';const browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'});try{
for(const [width,height] of [[1440,900],[390,640],[320,480]]){
const settings={viewport:{width,height},isMobile:width<500,hasTouch:width<500,locale:'en-US',deviceScaleFactor:1};
const c=await browser.newContext(settings),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
const act=async l=>{await l.scrollIntoViewIfNeeded();return width<500?l.tap():l.click()};
async function state(page,kind,expected){const d=await page.evaluate(()=>{const id=document.querySelector('#run-content .meta span')?.textContent;return {url:location.href,task:document.querySelector('#prepare-task').value,arm:document.querySelector('#prepare-arm').value,command:document.querySelector('#prepare-command').textContent,id,reportArm:window.ARENA_RESULTS.find(r=>r.id===id)?.arm,empty:!!document.querySelector('#run-content .empty'),width:innerWidth,height:innerHeight}});const failures=Object.entries(expected).filter(([k,v])=>d[k]!==v).map(([k,v])=>({field:k,expected:v,actual:d[k]}));if(expected.arm&&!d.command.includes('--arm '+expected.arm+' '))failures.push({field:'command',expected:expected.arm,actual:d.command});rows.push({kind,settings,expected,...d,pass:!failures.length,failures});return d}
for(const task of ['queue','sixth-label-sheet']){
await p.goto(base+'?view=conditions&task=queue&arm=no-skill');
await p.locator('#prepare-task').selectOption(task);await p.locator('#prepare-arm').selectOption('abe-ui-ux');await act(p.locator('#runs-tab'));
await state(p,'changed-to-empty',{task,arm:'abe-ui-ux',empty:true});
const href=await p.locator('#run-content .empty a').getAttribute('href');await act(p.locator('#run-content .empty a'));await p.locator('#prepare-arm').waitFor({state:'visible'});
await state(p,'changed-empty-return',{task,arm:'abe-ui-ux'});await p.reload();await state(p,'changed-empty-reload',{task,arm:'abe-ui-ux'});
const fresh=await browser.newContext(settings),q=await fresh.newPage();await q.goto(new URL(href,base).href);await state(q,'changed-empty-fresh',{task,arm:'abe-ui-ux'});await fresh.close();
}
await p.goto(base+'?view=results&run=queue-v08-apple-design-1');await act(p.locator('#run-select'));await p.keyboard.press('Escape');await p.keyboard.press('ArrowUp');await act(p.locator('#conditions-tab'));await state(p,'native-keyboard-history-family',{task:'queue',arm:'productive-ui',id:'queue-productive-ui-v07-1'});
for(const task of ['sixth-label-sheet','graph-notes']){
await p.goto(base+'?view=results&task='+task+'&arm=abe-ui-ux');await state(p,'empty-before',{task,arm:'abe-ui-ux',empty:true});
const link=p.locator('#run-content .empty a'),href=await link.getAttribute('href');await act(link);await p.waitForURL(u=>u.searchParams.get('view')==='conditions');
await state(p,'empty-next-link',{task,arm:'abe-ui-ux'});await p.screenshot({path:path.join(__dirname,label+'-'+width+'-'+task+'.png')});await p.reload();await state(p,'empty-link-reload',{task,arm:'abe-ui-ux'});
const fresh=await browser.newContext(settings),q=await fresh.newPage();await q.goto(new URL(href,base).href);await state(q,'empty-link-new-context',{task,arm:'abe-ui-ux'});await fresh.close();
}
for(const id of ["queue-v08-current-input-refinement-2", "queue-v08-productive-ui-task-facts-1", "queue-release31-productive-ui-1-eval146", "queue-v08-productive-ui-visual-1", "queue-v08-productive-ui-converged-1", "queue-productive-ui-v07-1", "queue-v08-current-input-existing-1", "queue-v08-productive-ui-evolved-1", "queue-release31-productive-ui-1-followup"]){
await p.goto(base+'?view=results&task=queue&arm=apple-design');const index=await p.locator('#run-select option').evaluateAll((list,id)=>list.find(o=>o.textContent.startsWith(id+' ·')).value,id);await p.locator('#run-select').selectOption(index);await act(p.locator('#conditions-tab'));await state(p,'historical-family-command',{task:'queue',arm:'productive-ui',id});await p.reload();const d=await state(p,'historical-reload',{task:'queue',arm:'productive-ui',id});
const fresh=await browser.newContext(settings),q=await fresh.newPage();await q.goto(d.url);await state(q,'historical-new-context',{task:'queue',arm:'productive-ui',id});await fresh.close();
}
await p.goto(base+'?view=conditions&task=queue&arm=productive-ui');await p.locator('#prepare-arm').selectOption('no-skill');await act(p.locator('#runs-tab'));await state(p,'no-skill-actual-trial',{task:'queue',arm:'no-skill',reportArm:'no-skill'});await p.reload();await state(p,'no-skill-reload',{task:'queue',arm:'no-skill',reportArm:'no-skill'});
await p.goto(base+'?view=results&run=queue-baseline');await state(p,'explicit-original-fixture',{task:'queue',arm:'no-skill',id:'queue-baseline',reportArm:'fixture-baseline'});
await c.close();
}
}finally{await browser.close();await new Promise(r=>server.close(r))}
const result={at:new Date().toISOString(),rows,errors,passed:rows.filter(r=>r.pass).length,total:rows.length};fs.writeFileSync(path.join(__dirname,label+'.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({label,passed:result.passed,total:result.total,errors:errors.length}));if(result.passed!==result.total||errors.length)process.exitCode=1;
})().catch(e=>{fs.writeFileSync(path.join(__dirname,label+'-interrupted.json'),JSON.stringify({rows,errors,error:String(e.stack)},null,2));console.error(e);process.exitCode=1;server.close()});
