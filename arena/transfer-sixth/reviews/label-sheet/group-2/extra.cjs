const {run}=require('./observe.cjs');
const {p,root}=require('./runner.cjs');
run('extra',async({start,alias,w})=>{
 const input=p.join(root,'judging/label-project.json');
 let a=await start('blanks');await a.load(input);await a.pick('2027-05-10');
 await a.value('x','',true);await a.mark('01-blank');await a.tab();await a.state('02-blur');
 await a.value('width','',true);await a.mark('03-clear-width');await a.click('#save');await a.reload();await a.state('04-after-save');
 await a.editText('');await a.state('05-blank-label');await a.undo();await a.state('06-restored');
 a=await start('space');await a.load(input);
 const fix=alias==='Y12'?'#clear':'#fix';
 for(const [name,text] of [['ticket','2027-05-10'],['stage','Stage'],['edge','Guide']]){
  await a.pick(text);await a.mark(name+'-selected');await a.click(fix);await a.state(name+'-fixed');await a.undo();await a.state(name+'-undo')
 }
 await a.pick('2027-05-10');await a.value('x',81.5);await a.state('near');const seen=await a.page.locator(fix).isVisible();a.log('can-fix-gap',{seen});if(seen){await a.click(fix);await a.state('gap-fix');await a.undo()}
 await a.value('x',15);await a.value('y',15);await a.mark('stacked');
 for(let i=0;i<3;i++){await a.click('#paper [data-id="ticket-b"]');await a.mark('stack-tap-'+i)}
 await a.pick('2027-05-09');await a.mark('first-from-list');await a.pick('2027-05-10');await a.mark('second-from-list');
 await a.click('#status');await a.mark('follow-flag');
}).catch(e=>{console.error(e);process.exit(1)})
