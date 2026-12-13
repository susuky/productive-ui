const run=require('./env.cjs'),assert=require('node:assert/strict');
run(async open=>{
 const {page,context,errors}=await open(1440);
 const key=k=>page.keyboard.press(k);
 async function reach(selector,backward=false){
  for(let i=0;i<45;i++){
   if(await page.evaluate(selector=>document.activeElement.matches(selector),selector))return;
   await key(backward?'Shift+Tab':'Tab');
  }
  throw Error('Could not reach '+selector);
 }
 const row=id=>'button[data-id="E50-S'+id+'"]';
 await reach(row('007'));await key('Enter');await key('Control+a');await page.keyboard.type('00:32.17');await key('Enter');
 assert.equal(await page.locator(row('007')+' .seed').textContent(),'00:32.17');
 await reach(row('007'));await key('Enter');await reach('#move');await key('Space');
 await reach(row('001'));await key('Enter');
 assert.equal(await page.locator(row('007')).getAttribute('data-h'),'2');
 await key('Control+z');assert.equal(await page.locator(row('007')).getAttribute('data-h'),'1');
 await reach(row('007'));await key('Enter');await reach('#scratch');await key('Enter');
 assert.match(await page.locator(row('007')).textContent(),/Scratched/);
 await reach('#seed',true);await key('Enter');await reach('#reseed');await key('Enter');
 assert.equal(await page.locator('.heat button.row:not(.scratched)').count(),11);
 await key('Control+z');await key('Control+z');
 assert.doesNotMatch(await page.locator(row('007')).textContent(),/Scratched/);
 await reach('#files',true);await key('Enter');await reach('#export');
 const [download]=await Promise.all([page.waitForEvent('download'),key('Enter')]);
 await download.saveAs('output/key-transfer.json');await key('Escape');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'files');
 assert.deepEqual(errors,[]);await context.close();
 console.log('PASS keyboard-only tab navigation, seed correction, move across heats, scratch, reseed excluding scratch, undo, JSON download and focus after dialog close');
}).catch(e=>{console.error(e);process.exitCode=1});
