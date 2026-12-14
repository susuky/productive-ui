const {run}=require('./observe.cjs');
const {p,root}=require('./runner.cjs');
const {sleep}=require('./actions.cjs');
async function throughTab(a,field){
 const list=[];
 for(let i=0;i<60;i++){
  const info=await a.page.evaluate(()=>{const n=document.activeElement;return [n.tagName,n.name||'',n.id||n.getAttribute('aria-label')||n.title||n.textContent.trim().slice(0,12)]});
  list.push(info);if(info[0]==='INPUT'&&info[1]===field){a.log('tab-order',{list});return}
  await a.page.keyboard.press('Tab');
 }
 a.log('tab-order-failed',{list});throw Error('Tab failed reaching '+field)
}
async function byKeys(a,x){
 await throughTab(a,'x');await a.mark('focus-'+x);
 await a.key('Control+a');a.log('type',{x});await a.page.keyboard.type(String(x),{delay:35});await a.tab()
}
run('edit',async({start,alias,w})=>{
 const a=await start('source');
 await a.mark('00-sample');
 await a.load(p.join(root,'judging/label-project.json'));await a.state('02-import');
 for(const n of ['2027-05-10','Crew','Stage','Guide']){await a.pick(n);await a.mark('03-'+n)}
 for(const id of ['touch-a','touch-b']){await a.click('#paper [data-id="'+id+'"]');await a.mark('03-'+id)}
 await a.go('Back');await a.mark('03-back');await a.go('Front');
 await a.pick('2027-05-10');await a.value('x',90,true);await a.mark('04-pending');await a.tab();await a.state('04-x90');
 await a.pick('Stage');
 for(const [k,val,title] of [['rotation',35,'angle'],['width',44.5,'width'],['height',23.25,'shape']]){
  await a.value(k,val);await a.state('05-'+title)
 }
 await a.value('y',85);await a.state('05-y85');await a.undo();await a.state('05-restore-y');
 await a.value('x',72);await a.state('05-x72');await a.undo();await a.state('05-restore-x');
 await a.pick('2027-05-10');await a.mark('06-before');
 await a.drag('ticket-b');await a.state('06-drag');await a.undo();await a.state('06-drag-undo');
 await a.editText('Entry, 東側');await a.state('06-text');await a.undo();await a.state('06-text-undo');
 await a.pick('2027-05-09');await a.mark('07-first');await a.pick('2027-05-10');await a.mark('07-return');
 if(w===1440)await byKeys(a,91);else await a.value('x',91);
 await a.mark('07-change');if(w===1440)await a.key('Control+z');else await a.undo();await a.state('07-undo');
 if(w===1440)await byKeys(a,92);else await a.value('x',92);
 await a.mark('07-another');if(w===1440)await a.key('Control+z');else await a.undo();await a.state('07-undo-again');
 await a.pick('Stage');
 for(const side of ['Front','Back']){
  if(side==='Back'){await a.go('Back');await a.pick('2027-05-11')}
  if(w===1440)await a.key('Control+s');else await a.click('#save');
  await a.state('08-saved-'+side);await a.reload();await a.state('08-reopened-'+side);
  await a.svg(side);await a.print(side);
  await a.reload();await a.mark('12-pdf-'+side);await a.pdf(side);
  await a.reload()
 }
}).catch(e=>{console.error(e);process.exit(1)})
