const fs=require('fs'),pa=require('path'),{chromium}=require('playwright');
const base=pa.resolve(process.argv[2]||pa.join(__dirname,'../blind')), out=pa.resolve(process.argv[3]||pa.join(__dirname,'trial'));
const ext={'.js':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.html':'text/html','.woff2':'font/woff2'};
const table={'V02':'curve-desk','V14':'checkin-desk','V16':'map-rounds'};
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

async function check(){
 const query=async v=>type(role('searchbox',/搜尋/),v);
 const modify=async(v,mark=true)=>{if(mark)await action(role('checkbox','已報到'));await type(role('textbox','備註'),v);await action('儲存')};
 const download=async n=>{await action("交班");await save(n.endsWith('csv')?/^匯出目前名單/:/^下載活動/,n);if(await btn('關閉').count())await action("關閉")};
 const n='已到場，2 人\n請備字幕';
 await choose("匯入活動",sample("evening.json"));await download("imported.json");
 await modify(n);await view('active');await download("first.json");await action(/^復原 C111/);await download("undo.json");await modify(n);
 await query("C109");await action(/^開啟 C109/);await modify('已領證件');await action(/^復原 C109/);await download('undo-p009.json');
 await query('');await role('combobox','報到狀態').selectOption({label:'已報到'});await download("visible.csv");await role('combobox','報到狀態').selectOption({label:'全部狀態'});await action(/^開啟 C111/);
 await p.reload();await view('reload');await download('work.json');
 await open(true);await choose("匯入活動",file("work.json"));await view("received-first");await action(/^開啟 C111/);await view('phone-editor');await modify('已到場，3 人\n已備字幕',false);await view('continued');
 if(!await role('searchbox',/搜尋/).count())await action(/返回|名單|關閉/);
 await query('C114');await action(/^開啟 C114/);await modify("補發票卡");await action(/^復原 C114/);await download("phone.json");
 await open(false,"original/app");await choose('匯入活動',file('phone.json'));await view('returned');await save("下載活動","original.json");await save('匯出目前名單','original.csv')
}
async function curve(){
 const correct=async(id,v)=>{await action(new RegExp('修改標準品 '+id));await type(role('textbox',/量測響應/),v);await action("儲存變更")};
 const toggle=async()=>action(role('checkbox',/納入標準品 s5/));
 const exports=async n=>{for(const [rx,sf] of [[/^標準品資料/,'standards'],[/^未知樣本結果/,'results']]){if(!await btn(rx).count())await action("匯出 CSV");await save(rx,n+'-'+sf+'.csv')}};
 await action('匯入 CSV');await choose("標準品 CSV",sample('standards.csv'));await choose('未知樣本 CSV',sample('unknowns.csv'));await action('匯入資料');await view('loaded');
 await toggle();await view('excluded');await correct('s2','0.54');await view('corrected-s2');await action(/^復原/);await view('reverted');await correct('s3','0.76');await view('active');await exports('corrected');await p.reload();await view('reload');await save('儲存工作檔','work.json');
 await open(true);await action('檔案');await choose(/^開啟工作檔/,file('work.json'));if(await btn(/確認|取代/).count())await action(/確認|取代/);await view('received-first');
 await correct('s3','0.70');await view('continued');await toggle();await view('all-six');await toggle();await view('five');await exports('phone');
}
run(a=>a==="V02"?curve():a==="V14"?check():map())
