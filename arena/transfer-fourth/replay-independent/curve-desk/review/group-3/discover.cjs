const {play,products,viewports,inputs,write}=require('./common.cjs');
play(async open=>{for(const {alias:a} of products){const w=await open(a,viewports[0],'inspect/'+a+'/0'),{p}=w;
let get=()=>p.locator('body').ariaSnapshot();
let answer='',importName={V18:'匯入 CSV',V36:'開啟／匯入',V07:'匯入標準品 CSV',V05:'匯入 CSV'}[a];
let button=name=>p.getByRole('button',{name,exact:true}).first();
p.on('filechooser',async c=>{answer='filechooser multi '+c.isMultiple();await c.setFiles(inputs[0])});
await button(importName).press('Enter');await w.snap('open',400);
const s=await get();console.log(a,answer,s.split('\n').filter(x=>/dialog|匯入|選擇|檔案|取代|取消|確認|開啟|CSV|套用/.test(x)).join('\n'));
if(a==='V36'){
if(!answer)await p.keyboard.press('Escape');await p.getByRole('button',{name:/編輯 s3 響應/}).press('Enter').catch(()=>{});await w.snap('field');console.log((await get()).split('\n').filter(x=>/dialog|textbox|spinbutton|保存|套用|取消|確認|修改|回復|儲存|確定/.test(x)).join('\n'))}
await w.ctx.close()}})
