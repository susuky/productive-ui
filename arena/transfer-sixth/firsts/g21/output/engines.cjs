require('./runner.cjs')(async({load,assert,sizes,errors,outside})=>{
 for(const size of sizes){
 const {p,context,act,snap,touch}=await load(size);
 await act('#surface [data-id=check_east]');
 if(touch)await act('#note');else await p.locator('#note').focus();
 await p.keyboard.insertText('Keep me');
 for(let i=0;i<10;i++){
   if(touch)await act('#engine select');else await p.locator('#engine select').focus();
   await p.keyboard.press('Home');
   for(let j=0;j<i;j++)await p.keyboard.press('ArrowDown');
   await p.keyboard.press('Enter');
   await p.waitForTimeout(85);
   const engine=await p.locator('#engine select').inputValue();
   const error=await p.locator('#error').textContent();
   console.log(size[0],engine,error||'OK');
   if(!['nop','nop2'].includes(engine))assert.equal(error,'');
   if(i===9)await snap('patched');
   assert.equal(await p.locator('#note').inputValue(),'Keep me')
 }
 await context.close()
 }
 assert.deepEqual(outside,[]);assert.deepEqual(errors,[])
})
