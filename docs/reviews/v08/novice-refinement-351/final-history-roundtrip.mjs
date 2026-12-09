const p=pages.restore1v5;
const initial=JSON.parse(fs.readFileSync(EV+'/between-restores-v5-full-native.json','utf8'));
const wanted=initial.state.orders.find(o=>o.customer.startsWith('余柏安'));
await p.getByRole('button',{name:'工作室資料',exact:true}).click();
async function native(name){
 const [dl]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'匯出完整工作室',exact:true}).click()]);
 await dl.saveAs(EV+'/'+name+'.json');
 return JSON.parse(fs.readFileSync(EV+'/'+name+'.json','utf8'));
}
for(let i=0;i<4;i++)await p.getByRole('button',{name:'復原上一個操作',exact:true}).click();
const undone=await native('v5-four-operations-undone-native');
await p.getByRole('button',{name:'重做上一個操作',exact:true}).click();
const created=await native('v5-create-only-redone-native');
for(let i=0;i<3;i++)await p.getByRole('button',{name:'重做上一個操作',exact:true}).click();
const redone=await native('v5-all-operations-redone-native');
await p.getByRole('button',{name:'關閉',exact:true}).click();
await p.locator('.order-row[data-act=select][data-id="'+wanted.id+'"]').click();
await p.reload({waitUntil:'networkidle'});
await capture(p,'v5-complete-history-roundtrip-reloaded');
const {isDeepStrictEqual:eq}=await import('node:util');
const c=created.state.orders.find(o=>o.id===wanted.id),r=redone.state.orders.find(o=>o.id===wanted.id);
const result={fourOperationsUndone:!undone.state.orders.some(o=>o.id===wanted.id),creationRedo:{order:c,payments:c.payments.length,stages:c.rolls.map(r=>r.stage)},creationRestoresOriginalMoment:c.payments.length===0&&c.rolls.every(r=>r.stage==='收件'),allRedoRestoresCompleteOrder:eq(wanted,r),expectedOrder:wanted,actualOrder:r,originalHistoryRetained:initial.state.history.slice(0,97).every(h=>eq(h,redone.state.history.find(v=>v.id===h.id))),finalFinance:await p.locator('.finance').innerText(),finalStages:await p.locator('.roll-actions').allTextContents()};
write('v5-history-roundtrip.json',result);
return {...result,expectedOrder:undefined,actualOrder:undefined,creationRedo:{payments:c.payments.length,stages:c.rolls.map(r=>r.stage)}};
