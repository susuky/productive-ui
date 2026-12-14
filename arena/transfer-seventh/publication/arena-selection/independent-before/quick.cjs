const {main,setup,boot}=require('./browse.cjs')
main(async b=>{for(const [w,h] of [[1440,900],[320,480]]){
let {context,page:p,click}=await setup(b,w,h)
await boot(p,'?view=conditions');await p.locator('#prepare-task option').first().waitFor({state:'attached'})
let k=key=>p.keyboard.press(key)
await click('#prepare-task');await k('Escape');await k('Home');for(let j=0;j<5;j++)await k('ArrowDown');await k('Enter');await k('Escape');await k('Tab');await k('ArrowDown');console.log(w,p.url(),await p.evaluate(()=>document.activeElement.id))
for(let t of ['graph-notes','sixth-heat-sheet','sixth-label-sheet','sixth-graph-notes','queue']){await p.selectOption('#prepare-task',t);await p.selectOption('#prepare-arm','no-skill');console.log(p.url(),await p.innerText('#evaluate-command'));await click('#runs-tab');console.log('r',await p.locator('#run-select').evaluate(e=>[e.value,e.selectedOptions[0]?.textContent,e.options[+e.value+1]?.textContent]));if(w===1440)console.log(await p.evaluate(()=>[...document.querySelectorAll('a')].filter(e=>e.offsetWidth&&/Task prompt|Evaluation method|Raw observations|Open isolated/.test(e.innerText)).map(a=>a.getAttribute('href'))))
await click('#blind-tab');console.log('blind',await p.inputValue('#blind-task'),await p.evaluate(()=>[...document.querySelectorAll('img')].filter(e=>e.offsetWidth).slice(0,2).map(e=>[e.getAttribute('src'),e.alt])));await click('#conditions-tab')}
await context.close()}})
