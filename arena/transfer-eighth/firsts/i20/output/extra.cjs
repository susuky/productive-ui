const run=require('./browser.cjs'),a=require('node:assert/strict'),fs=require('node:fs');
run(async open=>{
for (const [w,h] of [[320,480],[390,640]]) {
 const p=await open(w,h),el=s=>p.locator(s),tap=s=>el(s).tap();
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname)));
 const choose=async q=>{await tap('#find');await p.keyboard.insertText(q);await tap('#results button:enabled')};
 const src=JSON.parse(fs.readFileSync('input/sample.json'));
 src.extra='accented café';src.loans[0].extra='🌿';src.assets[0].originalNumber=27;src.members[0].remark='test';src.loans[0].items[0].extra='甲';
 src.asOf='2026-12-21';
 await tap('#filesButton');const picker=p.waitForEvent('filechooser');await tap('#importWork');
 await (await picker).setFiles({name:'extras.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(src))});
 await el('#files').waitFor({state:'hidden'});a.deepEqual(await state(),src);
 await tap('#newLoan');await choose('陳雨安');await choose('T-024');await tap('#reviewButton');
 await tap('.remove');a.equal(await el('#submitLoan').isDisabled(),true);a.deepEqual(await state(),src);
 await tap('#addMore');await choose('T-024');await tap('#reviewButton');
 a.equal(await el('#due').inputValue(),'2026-12-28');
 await el('#due').fill('2026-12-18');await tap('#submitLoan');a.deepEqual(await state(),src);a.equal(await el('#editor').isVisible(),true);
 await el('#due').fill('2027-01-01');await tap('#submitLoan');
 const after=await state();a.equal(after.loans[0].dueOn,'2027-01-01');a.equal(after.loans[0].memberId,'M-008');
 await tap('#undo');a.deepEqual(await state(),src);
 await tap('[aria-label*="Return Garden fork · T-016"]');
 await tap('#statusButton');await tap('[data-view=overdue]');a.match(await el('#loans').innerText(),/L-008/);
 await tap('#statusButton');await tap('[data-view=partial]');a.match(await el('#loans').innerText(),/L-008/);
 await tap('#undo');a.deepEqual(await state(),src);
 console.log(w,'PASS changed asOf and extra fields, Chinese member, remove last tool, due invalid and custom via native date fill with touch submit, partial/overdue intersection, undo');
 await p.context().close();
}
})
