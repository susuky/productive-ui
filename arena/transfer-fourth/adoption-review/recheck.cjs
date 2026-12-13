const fs=require('fs'),pa=require('path'),{chromium}=require('playwright');
const base=pa.resolve(process.argv[2]||pa.join(__dirname,'../blind')), out=pa.resolve(process.argv[3]||pa.join(__dirname,'trial'));
const ext={'.js':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.html':'text/html','.woff2':'font/woff2'};
const table={'V07':'curve-desk','V30':'map-rounds','V32':'map-rounds'};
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

const group=(n,...f)=>pa.join(base,task,'review','group-'+n,...f);
async function v07(at){
 await open(true);const dir=group(3,'fixed','V07','1440x900','out','work');
 await choose('開啟工作檔',pa.join(dir,fs.readdirSync(dir)[0]));
 const prefix=at?'extra':'control';await view(prefix+'-received-first');
 const worker=await ctx.newCDPSession(p);
 const slide=async()=>{const event=(type,y)=>worker.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:6,y}]});await event('touchStart',379);for(let i=1;i<=6;i++){await event('touchMove',Math.round(379-249*i/6));await p.waitForTimeout(14)}await p.waitForTimeout(85);await event('touchEnd');await p.waitForTimeout(130);log('scroll',await p.evaluate(()=>scrollY))}
 await slide();await slide();
 const s3=role('textbox',/^標準品 s3/),check=role('checkbox',/^納入標準品 s3/),s5=role('checkbox',/^納入標準品 s5/);
 await action(s3);log('s3-before',await s3.inputValue());await p.keyboard.insertText('0.70');log('s3-after',await s3.inputValue());await p.keyboard.press('Enter');await p.waitForTimeout(350);
 await slide();await view(prefix+'-before');log('before',prefix,await check.isChecked(),await check.boundingBox(),await p.evaluate(()=>[scrollY,document.elementFromPoint(4,182)?.tagName]));
 if(at){log('tap',4,182);await p.touchscreen.tap(4,182)}
 await p.waitForTimeout(330);log('after',prefix,await check.isChecked());await view(prefix+'-after');await slide();await action(s5);await view(prefix+'-reinclude');await action(s5);await view(prefix+'-reexclude');
 await save('匯出標準品 CSV',prefix+'-standards.csv');await save('匯出未知樣本結果 CSV',prefix+'-results.csv')
}
run(async a=>{
 if(a==='V07'){await v07(true);await v07(false);return}
 await open(true);
 if(a==='V30'){
 const event=await p.evaluateHandle(()=>({next:new Promise(r=>{map.once('click',ev=>r([ev.latlng.lng,ev.latlng.lat]));setTimeout(()=>r(null),2500)})}));
 await p.touchscreen.tap(141,178);let xy=await event.evaluate(x=>x.next);await view('coordinate-readout');
 log('map-xy',xy);for(const k of ['X 座標','Y 座標']){
 const loc=p.getByLabel(k,{exact:true});log(k,await loc.inputValue(),await loc.boundingBox())}return
 }
 await choose('匯入交接檔 JSON',group(1,'screens',a,'1440x900','downloads','handoff.json'));
 await view('received-first');const row=btn(/^開啟巡點 4 /);
 const boxes=await row.evaluate(l=>{let r=l.getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2;const t=document.createTreeWalker(l,NodeFilter.SHOW_TEXT),pieces=[];let v;while((v=t.nextNode())){if(!v.nodeValue.trim())continue;let range=document.createRange();range.selectNodeContents(v);const b=range.getBoundingClientRect();pieces.push([v.nodeValue,b.y,b.bottom])}return {pieces,bottom:r.bottom,cx,cy,hit:l.contains(document.elementFromPoint(cx,cy))}});
 log('row',boxes);await p.touchscreen.tap(boxes.cx,boxes.cy);await view('editor');log('note',await role('textbox','備註').inputValue());
})

