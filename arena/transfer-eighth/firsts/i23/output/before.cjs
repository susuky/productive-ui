const {host,get,shot,assert,sample}=require('./host.cjs');
host(async open=>{
let p=await open(1440,900);await shot(p,'original');
const k=key=>p.keyboard.press(key);
await k('Tab');await k('Tab');await k('Enter');
for(const id of ['M-001','T-002']){
 await k('Enter');await p.keyboard.type(id);await k('Tab');await k('Enter');await k('Tab')
}
await p.locator('#note').focus();await p.keyboard.type('Case');await k('Tab');await k('Tab');await k('Enter');
assert.equal((await get(p)).loans[0].items[0].assetId,'T-002');
await p.getByRole('button',{name:/Return .*T-002/}).press('Enter');await k('Enter');await k('Enter');
assert.deepEqual(await get(p),sample);
console.log('Original keyboard checkout, return, two undos OK.');
p=await open(320,480);await shot(p,'original-short');
await p.getByRole('button',{name:/Return .*T-016/}).tap();await p.locator('#undo').tap();assert.deepEqual(await get(p),sample);console.log('Original touch partial and undo OK.');
},'input/product')
