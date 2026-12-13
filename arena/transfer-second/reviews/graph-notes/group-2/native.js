Object.assign(globalThis,{
 replaceTest:async s=>{
  let p=s.p,kb=p.keyboard,a=p.getByRole('textbox',{name:'Search for'}), b=p.getByRole('textbox',{name:'Replace with'}),orig=await actualText(s)
  await a.press('Control+a');await kb.insertText('Proof 02');await delay(260)
  await b.press('Control+a');await kb.insertText('Proof 03');await b.press('Enter');await delay(310)
  await rec(s,'replace-action',true);await kb.press('Escape')
  let after=await actualText(s);put(folder(s)+'/replace-action.dot',after);log(s.q,'replacement',after.includes('Proof 03'))
  if(after!==orig)await ace(s,'Control+z');await delay(720)
  await ace(s,'Control+f');await delay(290);await a.press('Control+a');await kb.insertText('review_design');await delay(300);await rec(s,'find-id',true);await kb.press('Escape')
  await ace(s,'Control+,');await delay(420);let b2=p.getByRole('checkbox',{name:'Show Invisibles'});await b2.press('Space');await delay(170);let checked=await b2.isChecked();await rec(s,'setting-changed',true);await b2.press('Space');await kb.press('Escape');await delay(300);log(s.q,'changed Show Invisibles',checked,'restored',await actualText(s)===orig)
 },
 recordGraph:async s=>await s.p.evaluate(()=>({engine:document.querySelector('#engine select')?.value,format:document.querySelector('#format select')?.value,error:document.querySelector('#error')?.innerText,viewBox:document.querySelector('#review svg')?.getAttribute('viewBox'),nodes:[...document.querySelectorAll('#review g.node')].map(g=>[g.querySelector('title')?.textContent,g.querySelector('text')?.textContent,g.querySelector('text')?.getAttribute('x'),g.querySelector('text')?.getAttribute('y')]),edges:[...document.querySelectorAll('#review g.edge')].map(g=>g.querySelector('title')?.textContent),raw:document.querySelector('#raw input')?.checked})),
 engineRun:async s=>{
  let out={},cb=s.p.locator('#engine select'),opts=(await cb.locator('option').allTextContents()).map(t=>t.trim());put(folder(s)+'/engines.json',opts)
  await cb.focus();await s.p.keyboard.press('Home')
  for(let i=0;i<opts.length;i++){if(i)await cb.press('ArrowDown');await stable(s.p,750);let r=await recordGraph(s);out[opts[i]]=r;await rec(s,'engine-'+opts[i],true);log(s.q,opts[i],r.engine,r.nodes.length,r.edges.length,r.error?.slice(0,82),r.nodes[0]?.slice(-2))}
  put(folder(s)+'/engines.json',out)
  await cb.press('Home');await cb.press('ArrowDown');await stable(s.p,870)
  let raw=s.p.locator('#raw input');if(await raw.isEnabled()){await raw.press('Space');await stable(s.p,550);await rec(s,'raw',true);await raw.press('Space');await stable(s.p,610)}
  if(s.q!=='baseline'){await share(s,'native-complete');await exportWork(s,'after-native');await closeShare(s)}
 },
 baseline:async()=>{let s=await direct('original/product',sizes[0],'baseline');s.q='baseline';all.baseline=s;await ace(s,'Control+a');await s.p.keyboard.insertText(read('Q11/1440x900/desktop/source.dot'));await stable(s.p,1100);await rec(s,'started',true);await runOne(s,'baseline-ace',inspectACE);await runOne(s,'baseline-replace',replaceTest)}
})
await baseline()
await desktopEach('replace-test',replaceTest)
await runOne(all.baseline,'baseline-engines',engineRun)
await desktopEach('engines',engineRun)
