const run=require('./run.cjs'),tools=require('./workflows.cjs'),assert=require('node:assert/strict');
run(async({pg:p,width,phone})=>{
 const t=tools(p,width,phone);
 await t.open('output/checked-1440-portable.comparison.json',true);
 const key=async k=>{await p.keyboard.press(k);await p.waitForTimeout(35)};
 const focus=()=>p.evaluate(()=>document.activeElement.id || document.activeElement.dataset.view || document.activeElement.tagName);
 async function tabTo(id,back=false){
  let visited=[];
  for(let i=0;i<14;i++){
   const f=await focus();visited.push(f);
   if(f===id){console.log('focus',visited);return}
   await key(back?'Shift+Tab':'Tab');
  }
  throw new Error('Could not tab to '+id+', '+visited.join(','));
 }
 const before=await t.stat();await tabTo('proof-compare');await key('Enter');assert.equal(await focus(),'proof-slider');
 await tabTo('before',true);await key('Space');assert.equal(await p.locator('#proof').getAttribute('data-mode'),'before');
 await tabTo('after');await key('Enter');assert.equal(await p.locator('#proof').getAttribute('data-mode'),'after');
 await tabTo('split',true);await key('Enter');await tabTo('proof-slider');
 await key('Shift+ArrowRight');await key('ArrowRight');assert.equal(await p.locator('#proof-slider').getAttribute('aria-valuenow'),'93');
 await t.shot('focus');await tabTo('proof-download');
 const [dl]=await Promise.all([p.waitForEvent('download'),key('Enter')]);
 await dl.saveAs(t.dest+'keyboard.png');
 const initial=JSON.parse(require('node:fs').readFileSync('output/checked-1440-portable.comparison.json','utf8'));
 await t.pixels(t.dest+'keyboard.png',initial.miniPaintComparison.before,await t.native(),93);
 await key('Escape');assert.equal(await focus(),'proof-compare');await t.assertSession(before,'Keyboard-only restore, compare, switch modes, move, export, exit');
 console.log('PASS');
},'site',[[1440,900]])
