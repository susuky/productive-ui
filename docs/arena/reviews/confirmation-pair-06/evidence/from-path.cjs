require('./operate.cjs')(async({id,p,touch,side,log,snap,btn,role})=>{
 const path=role('textbox',/^Path$/);await path.fill('M 8.5 12 L 24 12 Q 48 25.375 72 12 L 87.5 12 L 87.5 68 L 8.5 68 Z');await path.blur();await p.waitForTimeout(400);
 const out={};for(const key of ['Shift+Tab','Tab']){
   await path.focus();const sequence=[];
   for(let i=1;i<=95;i++){
     await p.keyboard.press(key);
     const x=await p.evaluate(()=>{const e=document.activeElement;return (e.getAttribute('aria-label')||e.getAttribute('title')||e.innerText||e.tagName).replace(/\s+/g,' ').slice(0,46)});
     sequence.push(x);
     if(await btn(/^Save version$|^Versions \d/).evaluateAll(els=>els.includes(document.activeElement))||await role('textbox',/^Version name/).evaluateAll(els=>els.includes(document.activeElement)))break;
   }
   out[key]=sequence;log.push(key,sequence.length,sequence.slice(-4))
 }
 require('node:fs').writeFileSync('evidence/'+id+'-from-path.json',JSON.stringify(out,null,2))
})
