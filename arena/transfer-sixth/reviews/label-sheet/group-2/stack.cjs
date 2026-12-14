const {run}=require('./observe.cjs');
const {p,root}=require('./runner.cjs');
run('stack',async({start,alias,w})=>{
 const a=await start('lower');await a.load(p.join(root,'judging/label-project.json'));
 await a.pick('2027-05-10');await a.value('x',15);await a.value('y',15);await a.pick('2027-05-09');
 await a.state('01-behind');await a.drag('ticket-a');await a.state('02-drag');await a.undo();await a.state('03-recover');
 const zoom={Y12:'#zoomIn',Y23:'#more'}[alias];if(zoom){await a.click(zoom);await a.mark('04-near');await a.click('#fit');await a.mark('05-fit')}
 if(alias==='Y29'){await a.click('#neighbor');await a.mark('04-neighbor');await a.click('#redo');await a.state('05-redone')}
}).catch(e=>{console.error(e);process.exit(1)})
