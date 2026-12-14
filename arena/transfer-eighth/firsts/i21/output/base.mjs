import run from './browser.mjs';
await run(async(newPage,url)=>{
for(const [w,ext] of [[1440,'sqlite'],[320,'sql']]){
 const p=await newPage(w);
 await p.goto(url+'#fixtures/workshop.'+ext);
 await p.waitForSelector('#result table');
 console.log(ext,await p.evaluate(()=>[innerWidth,innerHeight,app.ui.editor.value,app.ui.status.value,app.ui.result.innerText,getComputedStyle(app.ui.toolbar).display]));
 await p.screenshot({path:'output/before-'+w+'.png'});
 const k=p.keyboard;
 if(w===320)await p.locator('#editor').tap();
 await k.press('Control+a');await k.insertText('SELECT name, email FROM people ORDER BY person_id;');
 if(w===320)await p.locator('#execute').tap();else await k.press('Control+Enter');
 console.log('original query',await p.locator('#result').innerText());
 if(w===320){
 for(let i=0;i<2;i++){
 await p.evaluate(i=>{const e=document.querySelector('#editor');e.style.cssText='padding:8px; min-height:64px';document.querySelector('.header').style.padding='8px';const row=document.createElement('div');row.innerHTML=i?'<div style="display:flex;align-items:center;border-bottom:1px solid #bbb;padding:10px;color:#00589b"><strong>☰ 2</strong>　<b style="flex:1;color:#111">Alex · bookings</b>＋ New　⋯</div><div style="font:14px/20px sans-serif; margin:6px 10px;padding-left:8px;border-left:2px solid #e19d14">Use email for both Alex Lin records.</div>':'<div style="display:flex;gap:8px;padding:10px 8px;font-weight:bold"><span style="border-bottom:3px solid #0067ac">Alex · bookings</span><span>Alex · paid</span>＋</div>';row.id='frame';document.querySelector('#frame')?.remove();e.before(row)},i);
 await p.screenshot({path:'output/frame-'+i+'.png'});
 }
 }
 if(w===320)await p.locator('#show-tables').tap();else await k.press('Control+/');
 console.log('tables',await p.locator('#result').innerText());
 await p.goto(url+'settings.html');console.log(await p.locator('h1').innerText());
}
},'input/product')
