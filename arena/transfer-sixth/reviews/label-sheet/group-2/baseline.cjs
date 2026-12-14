const {run}=require('./observe.cjs');
const {p,root}=require('./runner.cjs');
run('baseline',async({start,alias,w})=>{
 let source='original/product';
 let a=await start('transfer',()=>source);
 await a.mark('01-original-front');await a.dl('export','01-original-front.json');await a.svg('01-original-front');await a.print('01-original-front',true);
 await a.go('Spare');await a.click(a.page.locator('#list button').filter({hasText:'Volunteer'}));
 await a.value('text','Volunteer, 北側');await a.click('#save');await a.mark('02-original-saved');await a.dl('export','02-original-saved.json');await a.svg('02-original-saved');
 source=alias;a.log('switch-same-url',{source});await a.reload();await a.state('03-migrated');
 await a.svg('03-migrated');await a.print('03-migrated');
 await a.click('#right');await a.state('04-rotate');await a.undo();await a.state('05-undo');
 await a.editText('2027-06-12','date');await a.state('06-date');await a.undo();await a.state('07-undo-date');
 await a.go('Front');await a.svg('08-migrated-front');await a.mark('08-migrated-front');
 await a.load(p.join(root,'judging/label-project.json'));await a.mark('09-other');await a.undo();await a.state('10-undo-import');
}).catch(e=>{console.error(e);process.exit(1)})
