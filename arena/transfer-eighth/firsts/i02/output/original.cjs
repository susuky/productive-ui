require('./run.cjs')(async({open,snap,data,assert})=>{
 const p=await open(320);
 await snap('original-320');
 await p.tap('#newLoan'); await p.tap('#member'); await p.fill('#find','M-007'); await p.tap('#results button'); await p.tap('#asset');
 await p.fill('#find','drill');await snap('original-picker'); await p.getByText('T-002').tap();
 await p.fill('#note','Château\n "Tools"'); await p.tap('#submitLoan');
 console.log(await p.locator('#loans tr').first().innerText());
 await p.locator('#loans tr').first().getByRole('button',{name:/Return/}).tap();await p.reload();await p.tap('#undo');
 console.log((await data()).loans[0]); await p.tap('#undo'); assert.deepStrictEqual(await data(), require('../input/sample.json'));
 const pc=await open();await snap('original-desktop');
 console.log("Original checkout, return, reload, undo twice passed");
})
