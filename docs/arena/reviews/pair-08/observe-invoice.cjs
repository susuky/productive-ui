const {chromium}=require('playwright'), fs=require('node:fs'), http=require('node:http'), path=require('node:path');
const order=JSON.parse(fs.readFileSync('review.json','utf8'));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff':'font/woff','.woff2':'font/woff2','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
  const name=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname.slice(1));
  if(!/^[AB]\//.test(name)||name.includes('..')){res.writeHead(404).end();return}
  fs.readFile(name,(err,file)=>{if(err){res.writeHead(404).end();return}res.writeHead(200,{'Content-Type':types[path.extname(name)]||'application/octet-stream'}).end(file);});
});
const check=async (act,views,reportName)=>{
  let browser;const records=[];
  try{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    browser=await chromium.launch({headless:true});
    for(const v of views) for(const side of ['A','B']){
      const [width,height]=order.viewports[v], mobile=v!=='desktop';
      const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,acceptDownloads:true});
      const p=await ctx.newPage(),steps=[];
      const log=(label,value)=>steps.push({label,value});
      p.setDefaultTimeout(2200);
      p.on('pageerror',e=>log('browser error',e.message));
      const shot=async name=>p.screenshot({path:'observe-'+side+'-'+v+'-'+name+'.png',animations:'disabled'});
      const snap=()=>p.locator('body').ariaSnapshot();
      const words=async()=> (await p.locator('body').innerText()).replace(/[\t\n]+/g,' | ');
      const focus=()=>p.evaluate(()=>{const el=document.activeElement,r=el.getBoundingClientRect();return [el.tagName,el.getAttribute('aria-label')||el.innerText.slice(0,55)||el.placeholder,Math.round(r.y),Math.round(r.height)]});
      const csv=async button=>{const [d]=await Promise.all([p.waitForEvent('download'),button.press('Enter')]);const data=fs.readFileSync(await d.path(),'utf8');log('CSV '+d.suggestedFilename(),data);return data};
      const key=async k=>{await p.keyboard.press(k);log(k,await focus())};
      const click=async loc=>mobile?loc.tap():loc.click();
      const btn=name=>p.getByRole('button',{name}).first();
      try{
        await p.goto('http://127.0.0.1:'+server.address().port+'/'+order.sides[side].entry);
        await p.evaluate(()=>document.fonts.ready);
        log('width',await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]));
        await act({p,v,side,log,shot,snap,words,key,csv,click,btn,focus,mobile});
      }catch(e){log('probe failed',e.message.slice(0,500));log('snapshot',await snap())}
      finally{await ctx.close()}
      records.push({v,side,steps});
      console.log(v,side,steps.filter(x=>['probe failed','partial saved','undo client','undo money','recovered unpaid','one euro cent','recover euro','browser error'].includes(x.label)||x.label.startsWith('CSV')).map(x=>x.label+'='+JSON.stringify(Array.isArray(x.value)?x.value[2]:x.label.startsWith('CSV')?(v==='desktop'?x.value:x.value.trim().split('\n').length-1):x.value.slice(-205))).join('\n'));
    }
  } finally {
    try{await browser?.close()}finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve))}
    fs.writeFileSync(reportName+'.json',JSON.stringify(records,null,2));
  }
};
check(async ({p,v,side,log,shot,snap,words,key,csv,click,btn,focus,mobile})=>{
  const search=p.getByRole('searchbox'),filter=p.getByRole('combobox'),pay=btn(/Record payment INV-106/),edit=btn(/Edit client INV-106/),dialog=p.getByRole('dialog'),amount=p.getByRole('textbox',{name:/Payment amount/}),client=p.getByRole('textbox',{name:/Client name/}),undo=btn(/^Undo/);
  const state=async label=>{const w=(await p.getByRole('main').innerText()).replace(/[\t\n]+/g,' | ');log(label,[await search.inputValue(),await filter.locator('option:checked').innerText(),w.slice(Math.max(0,w.indexOf('INV-106')-35),w.indexOf('INV-106')+145),w.slice(0,145),await focus()])};
  if(side==='A')await click(btn(/overdue/i));else await filter.selectOption({label:'Overdue'});
  log('overdue', (await words()).match(/INV-\d+/g));
  await search.focus();await p.keyboard.type('Mina');await state('two Mina invoices');
  for(let i=0;i<6;i++){await key('Tab');if((await focus())[1].includes('Record payment INV-106'))break}
  if((await focus())[1].includes('Record payment INV-106'))await key('Enter');else await pay.press('Enter');
  await amount.waitFor();
  for (const invalid of ['0','950.01']){
    await amount.fill(invalid);await amount.press('Enter');log('tried '+invalid,await dialog.innerText());
  }
  await amount.fill('125.25');log('before save',await dialog.innerText());await shot('preview');
  await key('Enter');await dialog.waitFor({state:'hidden'});await state('partial saved');await shot('saved');
  await csv(btn(/CSV/));
  await search.fill('106');await click(edit);await client.fill('Cancelled draft');await click(btn(/Cancel/));await state('cancel draft');
  await edit.press('Enter');await client.fill('Mina, "New" 河岸');await key('Enter');await dialog.waitFor({state:'hidden'});await state('changed client');await p.reload();await state('reload');await search.fill('106');await state('check persisted');
  await undo.press('Enter');await state('undo client');await p.reload();await search.fill('106');await click(undo);await state('undo money');await shot('undo');
  await search.fill('');await filter.selectOption({label:'Unpaid'});await click(pay);await amount.fill('1.01');await click(btn(/Save payment/));
  await dialog.waitFor({state:'hidden'});log('moved out of Unpaid',(await words()).slice(0,445));await shot('unpaid');await undo.press('Enter');await state('recovered unpaid');
  if(side==='A'){await btn(/^Redo/).press('Enter');log('redo', (await words()).slice(0,180));await undo.press('Enter')}
  await filter.selectOption({label:'All invoices'});await search.fill('111');await click(btn(/Record payment INV-111/));await amount.fill('0.01');await amount.press('Enter');await dialog.waitFor({state:'hidden'});log('one euro cent',await words());await undo.press('Enter');log('recover euro',await words());
},['desktop','short','mobile'],'observe-invoice');