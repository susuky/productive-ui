require('./try.cjs')(async({start,assert})=>{
 for(const [w,h] of [[1440,900],[390,640],[320,480]]) {
  const p=await start(w,h);
  const shot=async s=>{await p.waitForTimeout(270);await p.screenshot({path:'output/'+s+'-'+w+'.png'});};
  const act=async selector=>w===1440?p.click(selector):p.tap(selector);
  const measure=async s=>console.log(s,await p.evaluate(()=>{
   const b=e=>[e.id||e.tagName,...['x','y','width','height'].map(k=>Math.round(e.getBoundingClientRect()[k]))];
   return {
    overflow:[...document.querySelectorAll('body *')].filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+1).map(b),
    buttons:[...document.querySelectorAll('button:not(:disabled)')].filter(e=>e.clientWidth&&(!document.querySelector('dialog[open]')||e.closest('dialog[open]'))).slice(0,9).map(b),
    focus:document.activeElement.id, details:[...document.querySelectorAll('.details')].map(el=>[el.clientHeight,el.scrollHeight])
   }
  }));
  await measure('catalog');
  await shot('catalog');
  if(w===1440) await p.keyboard.press('r');else await act('#review');
  await measure('review');
  assert.equal(await p.innerText('#key'),'guide.hello');
  if(w===320){
   await p.fill('#target','你好');
   await act('#approve');
   await measure('invalid');
  }
  await shot('review');
  await p.context().close();
 }
});
