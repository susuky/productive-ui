const initial=JSON.parse(fs.readFileSync(PRIV+'/inputs/complete-345-native.json','utf8'));
const newWork=JSON.parse(fs.readFileSync(DOC+'/inputs/new-work.json','utf8'));
const p=pages.after;
const oldOrder=initial.state.orders.find(o=>o.number==='SR-0041');
await p.locator('.order-row[data-act=select]').filter({hasText:'SR-0041'}).click();
const oldNotes=await p.locator('.roll-content>.long').allTextContents();
const originals=[];
for(const id of oldOrder.rolls.flatMap(r=>r.fileIds)){
 const file=initial.files.find(f=>f.id===id);
 const [download]=await Promise.all([p.waitForEvent('download'),p.locator('a[download]').filter({hasText:file.name}).first().click()]);
 const target=EV+'/cold-original-'+file.name;await download.saveAs(target);
 const expected=Buffer.from(file.data.split(',')[1],'base64'),actual=fs.readFileSync(target);
 originals.push({name:file.name,expectedBytes:expected.length,actualBytes:actual.length,fullBytesEqual:expected.equals(actual)});
}
await capture(p,'cold-originals-complete');
await p.locator('.order-row[data-act=select]').filter({hasText:'SR-0054'}).click();
await p.getByRole('button',{name:'修改約定時間與取件安排',exact:true}).click();
const collection=await p.getByLabel('交付約定',{exact:true}).inputValue();
const updatedCollection=collection+'\n離線補充：領件時一起核對第 11 格手寫日期與第 8 格車站時刻，兩卷確認後再拆封紙袋。';
await p.getByLabel('交付約定',{exact:true}).fill(updatedCollection);
await p.getByRole('button',{name:'儲存工作單',exact:true}).click();
await p.locator('#dialog').waitFor({state:'hidden'});
await p.reload({waitUntil:'networkidle'});
const savedCollection=await p.locator('.collection .long').textContent();
await capture(p,'cold-real-promise-saved');
const m=pages.mobile;
await m.locator('.order-row[data-act=resume-intake]').filter({hasText:newWork.phoneDraft.customer}).tap();
const oldPending=await m.getByLabel('這卷的要求',{exact:true}).inputValue();
const pending=oldPending+'\n離線補充：明天下午電話確認第二卷的曝光方式，兩卷到齊後再約定交件日期。原本格號與裁切要求全部保留。';
await m.getByLabel('這卷的要求',{exact:true}).fill(pending);
await m.getByRole('button',{name:'關閉',exact:true}).tap();
await m.reload({waitUntil:'networkidle'});
await m.locator('.order-row[data-act=resume-intake]').filter({hasText:newWork.phoneDraft.customer}).tap();
const pendingReadback=await m.getByLabel('這卷的要求',{exact:true}).inputValue();
await capture(m,'cold-real-pending-reopened');
await m.getByRole('button',{name:'關閉',exact:true}).tap();
const result={oldNotes,oldNotesComplete:JSON.stringify(oldNotes)===JSON.stringify(oldOrder.rolls.map(r=>r.notes)),originals,collection:{before:collection,expected:updatedCollection,actual:savedCollection,equal:updatedCollection===savedCollection},pending:{before:oldPending,expected:pending,actual:pendingReadback,equal:pending===pendingReadback},offline:await Promise.all([p.evaluate(()=>!navigator.onLine),m.evaluate(()=>!navigator.onLine)])};
for(const name of ['after','mobile']){
 const page=pages[name];await page.getByRole('button',{name:'工作室資料',exact:true}).click();
 const [dl]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'匯出完整工作室',exact:true}).click()]);
 await dl.saveAs(EV+'/offline-real-work-'+name+'-native.json');await page.getByRole('button',{name:'關閉',exact:true}).click();
}
write('offline-real-work-and-originals.json',result);
return {oldNotesComplete:result.oldNotesComplete,originals,collectionEqual:result.collection.equal,pendingEqual:result.pending.equal,offline:result.offline};
