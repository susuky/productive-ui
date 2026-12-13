const fs=require('fs'),pa=require('path'),{chromium}=require('playwright');
const base=pa.resolve(process.argv[2]||pa.join(__dirname,'../blind')), out=pa.resolve(process.argv[3]||pa.join(__dirname,'trial'));
const ext={'.js':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.html':'text/html','.woff2':'font/woff2'};
const table={V23:'map-rounds'};
let d,p,ctx,b,alias,task,mob,site,log,home;
async function view(s){
 await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(350);
 const a=await p.locator('body').ariaSnapshot();fs.writeFileSync(pa.join(d,s+'.txt'),a);await p.screenshot({path:pa.join(d,s+'.png')});log('view',s);
 if(process.env.PRINT)console.log(alias,s,a);
}
async function open(m=false,path=alias){
 if(ctx)await ctx.close();mob=m;
 ctx=await b.newContext({viewport:m?{width:320,height:480}:{width:1440,height:900},hasTouch:m,isMobile:m,acceptDownloads:true});
 site=pa.join(base,task,path);
 await ctx.route('**/*',async r=>{let q=new URL(r.request().url());if(q.origin!='http://desk.test')return r.abort();let f=pa.join(site,decodeURIComponent(q.pathname));if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});await r.fulfill({path:f,contentType:ext[pa.extname(f)]})});
 p=await ctx.newPage();p.setDefaultTimeout(2300);p.on('dialog',async a=>{log('dialog',a.message());await a.accept()});p.on('pageerror',e=>log('pageerror',e.message));
 await p.goto('http://desk.test/index.html');await p.waitForTimeout(350);log('open',m?'phone':'desktop',path)
}
const role=(r,name)=>p.getByRole(r,{name,exact:typeof name=='string'}),btn=n=>role('button',n),txt=n=>p.getByText(n,{exact:typeof n=='string'});
async function action(loc){if(typeof loc=='string'||loc instanceof RegExp)loc=btn(loc);log(mob?'tap':'click',String(loc));if(mob)await loc.tap();else await loc.click();await p.waitForTimeout(130)}
async function choose(loc,f){let [c]=await Promise.all([p.waitForEvent('filechooser'),action(loc)]);await c.setFiles(f);log('import',pa.basename(f));await p.waitForTimeout(450)}
async function save(loc,n){let [a]=await Promise.all([p.waitForEvent('download'),action(loc)]);await a.saveAs(pa.join(d,n));log('save',n,a.suggestedFilename())}
async function type(loc,v){await action(loc);const focus=()=>p.evaluate(()=>[document.activeElement.tagName,document.activeElement.type,document.activeElement.value]);log('focus',await focus());await p.keyboard.press('Control+a');await p.keyboard.insertText(v);await p.waitForTimeout(100);log('input',v,await focus(),await loc.inputValue().catch(()=>null))}
const sample=n=>pa.join(home,'samples',n),file=n=>pa.join(d,n);
async function run(flow){b=await chromium.launch({headless:true,args:['--disable-gpu']});try{for(alias of process.argv.slice(4).length?process.argv.slice(4):Object.keys(table)){
 task=table[alias];home=pa.join(base,task,'original');d=pa.join(out,alias);fs.mkdirSync(d,{recursive:true});log=(...e)=>fs.appendFileSync(pa.join(d,'events.jsonl'),JSON.stringify([new Date().toISOString(),...e])+'\n');
 try{await open();await view('initial');await flow(alias);log('complete');console.log(alias,'complete')}
 catch(e){log('failure',String(e));console.log(alias,'failure',String(e));try{await view('failure')}catch{};process.exitCode=1}finally{if(ctx)await ctx.close();ctx=null}
}}finally{await b.close()}}

const trials=[];
run(async a=>{
const data=JSON.parse(fs.readFileSync(sample('round.json'),'utf8'));
for(const [delay,control] of [[0,false],[0,true],[0,false],[0,true],[0,false],[120,false],[200,false],[320,false]]){
 await open(true);await p.locator('#file').setInputFiles(sample('round.json'));await p.locator('#home').tap();
 await p.evaluate(disable=>{if(disable)venueMap.doubleClickZoom.disable();window.audit=[];for(const k of ['touchstart','touchend','click','dblclick'])document.addEventListener(k,e=>window.audit.push([performance.now(),k,e.target.closest('.point-pin')?.getAttribute('aria-label'),e.detail]),true);venueMap.on('zoomstart zoomend',e=>window.audit.push([performance.now(),e.type,venueMap.getZoom()]))},control);
 const steps=[];const read=async()=>p.evaluate(()=>{const key=Object.keys(localStorage).find(k=>k.startsWith('map-rounds/'));return JSON.parse(localStorage.getItem(key)).round});
 for(let index of [5,2,3,1,0,4]){
  const t=await p.locator('.point-pin').nth(index).boundingBox(), x=t.x+t.width/2,y=t.y+t.height/2;
  const hit=await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('.point-pin')?.getAttribute('aria-label')||null,[x,y]);
  await p.touchscreen.tap(x,y);let work=await read();if(delay)await p.waitForTimeout(delay);
  const after=await read();steps.push({x,y,hit,expected:data.points[index].id,immediate:work.selectedId,after:after.selectedId,points:after.points});
 }
 await p.waitForTimeout(500);const final=await read(); const trial=trials.length+1;const events=await p.evaluate(()=>window.audit);
 await view('settled-'+trial);await action('匯出交接檔或 CSV');await save(p.locator('#json'),'trial-'+trial+'.json');
 const out={trial,delay,control,steps,events,final};trials.push(out);fs.writeFileSync(file('rapid.json'),JSON.stringify(trials,null,2));
 console.log(trial,delay,control,steps.filter(e=>e.expected!==e.immediate).map(e=>e.expected),final.selectedId,events.filter(e=>e[1]=='zoomstart').length)
}
})

