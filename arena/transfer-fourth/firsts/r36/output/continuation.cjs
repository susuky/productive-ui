const assert=require('node:assert/strict');
require('./harness.cjs')(async({create,sample,KEY,get,shot})=>{
 const p=await create(320,568);
 const set=async data=>{await p.evaluate(([k,x])=>localStorage.setItem(k,JSON.stringify(x)),[KEY,data]);await p.reload();assert.deepEqual(await get(p),data)};
 const s=structuredClone(sample);
 s.event='城市開放資料工作坊';s.filters={query:'',session:'晚場',status:'all'};s.undo=null;
 s.attendees=Array.from({length:160},(_,i)=>({...sample.attendees[i%14],id:'r'+i,ticket:'E'+(100+i),session:'晚場'}));
 s.selectedId='r147';
 await set(s);const target=p.locator('[data-id=r147]');
 let rect=await target.boundingBox();assert(rect.y>100&&rect.y+rect.height<568);
 await shot(p,'large-list');
 await target.locator('.checkin').tap();
 if(await p.isVisible('#mobileEdit')){await p.tap('.attend');await p.tap('#save')}
 const post=await get(p);assert.equal(post.undo.id,'r147');
 await p.reload();await p.tap('#undo');assert.deepEqual((await get(p)).attendees,s.attendees);
 await set({...s,selectedId:null,attendees:[]});
 assert(await p.isVisible('#empty'));assert.equal(await p.locator('.item').count(),0);
 await p.tap('#handoff');assert(await p.isVisible('#export'));
 console.log('PASS alternate session, selection 148 of 160 in view at 320×568, reversal after reload, empty event with null selection');
});
