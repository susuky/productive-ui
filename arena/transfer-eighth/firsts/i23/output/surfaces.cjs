const {host,shot,get,assert,sample}=require('./host.cjs');
host(async open=>{
for(const [w,h] of [[320,480],[390,640],[1440,900]]){
const p=await open(w,h);
const key=s=>p.keyboard.press(s),type=s=>p.keyboard.type(s);
let focus=()=>p.evaluate(()=>[document.activeElement.id,document.activeElement.textContent.slice(0,45)]);
let a=async sel=> w<500?p.locator(sel).tap():p.locator(sel).press('Enter');
try{
 await shot(p,'initial'+w);
 if(w<500)await a('#newLoan');else {await key('Tab');await key('Tab');await key('Enter')}
 console.log('member',await focus());
 await type('Jamie');
 if(w===320)await shot(p,'people');
 if(w<500)await p.getByRole('button',{name:/M-007/}).tap();
 else {await key('ArrowDown');await key('ArrowDown');await key('Enter')}
 console.log('tools',await focus());
 await type('drill');
 await a('.choice:has-text("T-002")');
 await a('.choice:has-text("T-003")');
 await shot(p,'tools'+w);
 await a('#review');console.log('review',await focus());
 await shot(p,'review'+w);
 await a('#submitLoan');
 const check=await get(p);
 assert.equal(check.loans[0].memberId,'M-007');
 assert.equal(check.loans[0].items.length,2);
 await a('[data-return="T-002"]');
 await shot(p,'partial'+w);
 console.log('return',await focus());
 assert.equal((await get(p)).loans[0].items[0].returnedOn,sample.asOf);
} catch(e) {console.log(String(e), await focus());await shot(p,'first-failure-'+w)}
await p.context().close()
}
});
