const run=process.argv[2]||'trial';
require('./rig.cjs')(async ({screen,assert,fs})=>{
for(const width of [320,390,1440]){
const p=await screen(width);
const shot=type=>p.shot(run+'-'+width+'-'+type);
const hit=async sel=>{const b=p.locator(sel);await (width===1440?b.click():b.tap())};
try{
await shot('open');
await hit('#newLoan');await p.type('jamie');console.log('members',await p.locator('#results').innerText());
await hit('[data-id="M-007"]');
await p.type('drill');await hit('[data-id="T-002"]');await hit('[data-id="T-003"]');
await p.waitForTimeout(260);await shot('choose');
if(width<780)await hit('#review');
await p.locator('#note').fill('Charge at café\nGarden “B”');await p.locator('#note').blur();
await shot('review');
await hit('#submitLoan');await p.waitForSelector('#editor',{state:'hidden'});console.log('checkout',(await p.data()).loans[0],await p.focused());
await hit('[aria-label^="Return Cordless drill · T-002"]');await p.waitForTimeout(270);console.log('return',(await p.data()).loans[0],await p.focused());await shot('partial');
await hit('#undo');await p.waitForTimeout(100);console.log('Undo',(await p.data()).loans[0]);
}catch(e){console.error(e);await shot('issue')}
await p.context().close();
}
}).catch(e=>{console.error(e);process.exitCode=1})
