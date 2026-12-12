require('./operate.cjs')(async({id,p,touch,side,log,snap,btn,role})=>{
  const path=role('textbox',/^Path$/);await path.fill('M 8.5 12 L 24 12 Q 48 25.375 72 12 L 87.5 12 L 87.5 68 L 8.5 68 Z');await path.blur();await p.waitForTimeout(400);
  await p.reload();await p.waitForTimeout(500);
  const sequence=[];
  for(let i=1;i<=180;i++){
    await p.keyboard.press('Tab');
    const x=await p.evaluate(()=>{const e=document.activeElement;return (e.getAttribute('aria-label')||e.getAttribute('title')||e.innerText||e.tagName).replace(/\s+/g,' ').slice(0,46)});
    sequence.push(x);
    if(/^Save version$|^Versions(?: \d+)?$|^Version name$/i.test(x)||await btn(/^Save version$|^Versions \d/).evaluateAll(els=>els.includes(document.activeElement))||await role('textbox',/^Version name/).evaluateAll(els=>els.includes(document.activeElement))){await snap('version-focus');break}
  }
  log.push('first version control Tab count',sequence.length,'first controls',sequence.slice(0,7),'last controls',sequence.slice(-6));
  require('node:fs').writeFileSync('evidence/'+id+'-tabs.txt',sequence.join('\n'))
})
