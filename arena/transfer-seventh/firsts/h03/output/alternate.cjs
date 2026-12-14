const assert=require('assert/strict');
require('./harness.cjs')(async visit=>{
 const p=await visit(320);
 const {open,swipe,sleep}=await require('./use.cjs')(p,320);
 await open('output/columns.svg');assert.deepEqual((await p.snap()).canvas,[257,137]);
 await p.act('#pin-before');
 await p.act('#mobile_menu_button');await sleep(300);await p.act('.visibility[data-id="2"]');await p.act('#mobile_menu_button');await sleep(300);
 await p.act('#review-proof');await swipe('#proof-art',129/257,.5,172/257,.43);
 const cut=Number(await p.locator('#proof-divider').getAttribute('aria-valuenow'));
 console.log('target 172px, observed',cut);assert.equal(cut,172);
 await p.shot('alt');await p.dl(()=>p.act('#proof-export'),'alt-proof.png');
 console.log('alternate geometry passed')
}).catch(e=>{console.log(e.stack);process.exitCode=1})
