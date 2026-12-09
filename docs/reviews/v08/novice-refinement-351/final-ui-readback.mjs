const p=pages.restore2;
const input=JSON.parse(fs.readFileSync(EV+'/v5-online-return-full-native.json','utf8'));
await p.getByRole('button',{name:'全部',exact:true}).click();
await p.getByRole('searchbox',{name:'搜尋客人、底片或備註',exact:true}).fill('');
const records=[];
for(const order of input.state.orders){
 await p.locator('.order-row[data-act=select][data-id="'+order.id+'"]').click();
 const actual={customer:await p.locator('#order-heading').textContent(),contact:await p.locator('.sheet-head>.contact').textContent(),collection:await p.locator('.collection>.long').textContent(),rolls:[]};
 if(order.note){
  const detail=p.locator('details.order-note');
  if(!await detail.getAttribute('open'))await detail.locator('summary').click();
  actual.note=await detail.locator('.long').textContent();
 }else actual.note='';
 for(let i=0;i<order.rolls.length;i++){
  const roll=p.locator('.roll').nth(i);await roll.scrollIntoViewIfNeeded();
  const actualRoll={stock:await roll.locator('.roll-title').textContent(),notes:await roll.locator('.roll-content>.long').textContent(),action:await roll.locator('.roll-actions').innerText(),images:[]};
  for(const img of await roll.locator('img').all()){
   await img.scrollIntoViewIfNeeded();
   await img.evaluate(el=>el.complete?null:new Promise(resolve=>{el.onload=resolve;el.onerror=resolve}));
   actualRoll.images.push(await img.evaluate(el=>({alt:el.alt,width:el.naturalWidth,height:el.naturalHeight,complete:el.complete})));
  }
  actual.rolls.push(actualRoll);
 }
 const expected={customer:order.customer,contact:order.contact,collection:order.collection,note:order.note,rolls:order.rolls.map(r=>({stock:r.stock,notes:r.notes,stage:r.stage}))};
 const completeTextEqual=actual.customer===expected.customer&&actual.contact===expected.contact&&actual.collection===expected.collection&&actual.note===expected.note&&actual.rolls.every((r,i)=>r.stock===expected.rolls[i].stock&&r.notes===expected.rolls[i].notes&&r.action.includes(expected.rolls[i].stage));
 records.push({id:order.id,number:order.number,expected,actual,completeTextEqual,imagesDecoded:actual.rolls.every(r=>r.images.every(i=>i.width>0&&i.height>0))});
}
const name='離線沖洗核對-兩卷分袋.txt';
const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('a[download]').filter({hasText:name}).click()]);
await dl.saveAs(EV+'/restore2-offline-request.txt');
await p.setViewportSize({width:390,height:844});
await p.evaluate(()=>window.scrollTo(0,0));
await capture(p,'final-restore2-390');
await p.setViewportSize({width:1440,height:1000});
await capture(p,'final-restore2-1440');
await p.getByRole('button',{name:'工作室資料',exact:true}).click();
const [nativeDl]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'匯出完整工作室',exact:true}).click()]);
await nativeDl.saveAs(EV+'/final-full-native.json');
await p.getByRole('button',{name:'關閉',exact:true}).click();
const result={records,allCompleteTextEqual:records.every(r=>r.completeTextEqual),allVisibleOriginalImagesDecoded:records.every(r=>r.imagesDecoded),offlineFileBytesEqual:fs.readFileSync(EV+'/restore2-offline-request.txt').equals(fs.readFileSync(DOC+'/inputs/'+name))};
write('final-restore2-complete-ui-readback.json',result);
return {records:records.length,allCompleteTextEqual:result.allCompleteTextEqual,allVisibleOriginalImagesDecoded:result.allVisibleOriginalImagesDecoded,offlineFileBytesEqual:result.offlineFileBytesEqual};
