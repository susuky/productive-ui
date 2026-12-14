const {main,setup,boot,snap,saved,dest,root}=require('./browse.cjs')
const path=require('path'),fs=require('fs')
async function run(b,w,h){
 let records=[],events=[],errors=[]
 const enter=async(pathtext='?view=conditions')=>{
 let ui=await setup(b,w,h),{page:p,context,click}=ui
 let key=k=>p.keyboard.press(k)
 await p.exposeFunction('recordHumanAction',v=>events.push(v));await p.addInitScript(()=>{for(let k of ['touchstart','keydown','change','click'])document.addEventListener(k,e=>window.recordHumanAction([e.type,e.target.id||e.target.tagName,e.isTrusted,e.key||e.target.value||e.pointerType]),true)})
 const ready=async()=>{await p.locator('#run-select option').first().waitFor({state:'attached',timeout:9500})}
 await boot(p,pathtext);await ready()
 const remember=async(label,shot=false)=>{let o=await p.evaluate(()=>{
 const v=id=>document.getElementById(id),txt=id=>v(id)?.textContent.trim(),visible=e=>e.offsetWidth&&e.offsetHeight
 const run=v('run-select').selectedOptions[0]?.textContent||'',links=[...document.querySelectorAll('a')].filter(e=>visible(e)&&/^(Prepare a comparison|Task prompt|Evaluation method|Raw observations|Open isolated preview|Task brief)$/.test(e.innerText.trim())).map(e=>[e.innerText.trim(),e.getAttribute('href')])
 return {vp:[innerWidth,innerHeight],url:location.search,arm:v('prepare-arm').value,task:v('prepare-task').value,blind:v('blind-task').value,run,cmd:txt('prepare-command'),evaluate:txt('evaluate-command'),links,images:[...document.querySelectorAll('img')].filter(visible).map(e=>e.getAttribute('src')).slice(-2)}
 });records.push({label,...o});if(shot)await snap(p,w+'-'+label);return o}
 const choose=async(id,option,keyboard=false)=>{let selector='#'+id,x=p.locator(selector);let i=await x.evaluate((x,o)=>[...x.options].findIndex(t=>t.value===o||t.textContent.startsWith(o+' ·')),option)
 if(i===-1)throw Error('Missing option '+option)
 if(keyboard){await click(selector);await key('Escape');await key('Home');for(let j=0;j<i;j++)await key('ArrowDown');await key('Enter');await key('Escape')}
 else await x.selectOption({index:i})}
 const close=async()=>{errors.push(...ui.errors);await context.close()}
 return {p,key,context,click,ready,remember,choose,close}
 }
 try{
 let {p,click,remember,choose,close,ready,key}=await enter()
 await choose('prepare-task','sixth-label-sheet',true)
 await choose('prepare-arm','abe-ui-ux',true);await remember('emptyRequest',true);await click('#runs-tab');await remember('empty');await click('a:text-is("Prepare a comparison")');await ready();await remember('emptyReturn',true)
 for(let [task,arm] of [['sixth-heat-sheet','oil-ui'],['sixth-label-sheet','productive-ui'],['sixth-graph-notes','no-skill'],['graph-notes','productive-ui'],['queue','no-skill']]){
 await click('#conditions-tab');await choose('prepare-task',task);await choose('prepare-arm',arm);await remember('select-'+task)
 await click('#runs-tab');await p.locator('#run-select').scrollIntoViewIfNeeded();let r=await remember('result-'+task,true)
 if(!r.run){await click('a:text-is("Prepare a comparison")');await ready();await remember('emptyReturn-'+task);continue}
 await p.reload();await ready();await remember('reload-'+task)
 await click('#blind-tab');await remember('blind-'+task);await click('#shuffle');await remember('newPair-'+task);await click('#conditions-tab');await remember('back-'+task)
 }
 await click('#runs-tab');await choose('run-select','queue-productive-ui-v07-1');await remember('old7');await click('#run-select');await key('Escape');await key('ArrowDown');await key('ArrowUp');await remember('keyboardResults')
 for(let run of ['queue-baseline','queue-no-skill-1','queue-v08-productive-ui-visual-3','queue-v08-productive-ui-converged-1','queue-productive-ui-development-1','sixth-g04','sixth-g06','sixth-g11','transfer2-r05']){
 await choose('run-select',run);let row=await remember('pick-'+run)
 await click('#blind-tab');await remember('see-'+run);await click('#conditions-tab');await remember('prep-'+run);await click('#runs-tab');await remember('return-'+run)
 if(run==='queue-baseline'||run==='sixth-g04'){let other=await enter(row.url);await other.remember('fresh-'+run);await other.close()}
 }
 await click('#blind-tab');await choose('blind-task','sixth-heat-sheet');await remember('blindChanged');await click('#runs-tab');let br=await remember('fromBlind');if(!br.run){await click('a:text-is("Prepare a comparison")');await ready();await remember('fromBlindEmpty')}
 await click('#conditions-tab');await choose('prepare-task','queue');await choose('prepare-arm','abe-ui-ux');await click('#runs-tab');let empty=await remember('emptyQueue')
 if(!empty.run){await click('a:text-is("Prepare a comparison")');await ready();await remember('emptyQueueReturn')}
 await close()
 for(let [i,query] of ['?view=results&run=sixth-g06','?view=results&task=queue&arm=oil-ui&run=sixth-g09','?view=results&run=queue-baseline','?view=results&run=queue-v08-productive-ui-evolved-1','?view=results&task=sixth-graph-notes&arm=abe-ui-ux'].entries()){
 let other=await enter(query);let r=await other.remember('direct'+i)
 if(!r.run){await other.click('a:text-is("Prepare a comparison")');await other.ready()}else await other.click('#conditions-tab')
 await other.remember('directBack'+i);await other.close()}
 }catch(e){errors.push(e.stack);console.log('STOP',w,e.stack.slice(0,500))}
 finally{saved(w+'-journey',{records,events,errors});console.log(w,records.length,errors.length)}
}
main(async b=>{for(let [w,h] of [[1440,900],[390,640],[320,480]])await run(b,w,h)})
