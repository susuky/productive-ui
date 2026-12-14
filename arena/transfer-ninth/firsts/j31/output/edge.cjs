const check=require('./browser.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
check(async({page,shot,touch,width})=>{
 const l=s=>page.locator(s), act=async s=>touch?l(s).tap():l(s).click();
 await l('[data-row="5"]').waitFor();
 if(!touch){
   const first=l('[data-row="0"] input');await first.focus();await page.keyboard.press('Control+a');
   await page.keyboard.type('7.5');await page.keyboard.press('Tab');
   assert.equal(await first.inputValue(),'14');
   await first.focus();await page.keyboard.press('Control+a');await page.keyboard.type('12');await page.keyboard.press('Escape');
   assert.equal(await first.inputValue(),'14');
   await first.focus();await page.keyboard.press('Control+a');await page.keyboard.type('123');await page.keyboard.press('Tab');
   await page.keyboard.press('Control+z');assert.equal(await first.inputValue(),'14');
   console.log('Keyboard invalid edit, Escape and grouped undo passed');
 }
 const draft={schema:'reed-warp/1',name:'Lot check',endsPerCm:4,clothCm:100,pieces:1,gapCm:9.7,loomCm:0,takeUpPct:7,repeat:3,
 stripes:[{yarn:'I07',ends:5},{yarn:'I07',ends:4},{yarn:'I09',ends:12},{yarn:'S08',ends:11}]};
 const load=async card=>{
   const file=Buffer.from(JSON.stringify(card));
   await l('#file').setInputFiles({name:'lot.json',mimeType:'application/json',buffer:file});
   await page.getByText(card.name,{exact:true}).first().waitFor();
 };
 await load(draft);
 assert.equal(await l('#length').innerText(),'107 cm');
 if(touch)await act('[data-tab="stock"]');
 const stock=await l('#stockList').innerText();assert.match(stock,/28.89/);assert.match(stock,/38.52/);assert.match(stock,/0.81\s+short/);
 if(touch)await act('[data-tab="stripes"]');
 await act('#sheet');assert.equal(await l('#printContent table:first-of-type tbody tr').count(),4);
 assert.equal(await l('#printContent table:last-of-type tbody tr').count(),3);
 await act('#back');
 console.log('Two lots, adjacent counts, zero loom, exact length, gap exclusion, shortage passed.');
 const long={...draft,name:'Long winding',stripes:Array.from({length:60},(_,i)=>({yarn:i%2?'C01':'T11',ends:i+1}))};
 await load(long);
 await act('[data-row="59"] .stepper button:last-child');
 assert.equal(await l('[data-row="59"] input').inputValue(),'61');
 if(width===320)await shot('long');
 console.log('Long sequence',await page.evaluate(()=>[document.querySelector('.summary').getBoundingClientRect().top,document.documentElement.scrollWidth,document.querySelector('.stripe:last-child').getBoundingClientRect().bottom]));
 await act('#sheet');
 if(!touch)await page.pdf({path:'output/long.pdf',format:'A4'});
 await act('#back');
});
