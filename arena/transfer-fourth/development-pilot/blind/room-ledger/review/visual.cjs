const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),url=require('node:url');
const dims=JSON.parse(fs.readFileSync('state.json')).viewports;
const folder=process.argv[2]||'review/visual';
fs.mkdirSync(folder,{recursive:true});
(async()=>{const browser=await chromium.launch();try{
for(const name of ['P02','P06']){
 for(const [width,height] of dims){
 const mail=width<500,stage=folder+'/'+name+'-'+width+'x'+height;
 const c=await browser.newContext({viewport:{width,height},isMobile:mail,hasTouch:mail,offline:true,locale:"zh-TW"}),p=await c.newPage();p.setDefaultTimeout(2500);
 let use=t=>mail?t.tap():t.click(),button=s=>p.getByRole('button',{name:s,exact:true}),snap=async key=>{await p.waitForTimeout(300);await p.screenshot({path:stage+'-'+key+'.png'})};
 p.on('dialog',async d=>{console.log(d.message());await d.accept()});
 try{await p.goto(url.pathToFileURL(path.resolve(name,'index.html')).href);await snap('initial');
 let choose=p.waitForEvent('filechooser');await use(button('匯入'));await(await choose).setFiles('input/samples/evening-shift.json');await p.waitForTimeout(250);
 let note=p.getByRole('textbox',{name:'備註'});if(await note.inputValue()!=='茶水櫃少一個杯子\n請晚班補上'){console.log(await p.locator('body').ariaSnapshot());break}
 await use(p.getByRole(name==='P02'?'radiogroup':'group',{name:'巡檢狀態'}).getByText('待修',{exact:true}));await use(note);await p.keyboard.press('Control+a');await p.keyboard.type('補杯子，剩 3 個');await p.keyboard.press('Enter');await p.keyboard.type('窗邊 🌿');await use(button('儲存'));await snap('active');
 console.log(stage,await p.getByRole('heading',{level:2}).first().innerText(),await p.getByRole('radio',{name:'待修'}).isChecked(),await note.inputValue(),await p.evaluate(()=>scrollY));
 }catch(e){console.log(e.message,await p.locator('body').ariaSnapshot());break}finally{await c.close()}
}
}}finally{await browser.close()}})();
