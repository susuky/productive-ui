const {session,sleep,save,actions,cp,path,A,fs}=require('./helpers.cjs');
const {tools}=require('./journey.cjs');
session(async({fresh,tab,aport})=>{
 let url='http://localhost:'+aport+'/arena/';let b=await fresh();
 await Promise.all([0].map(async i=>{
 let t=await actions(await tab(b,i,'keyboard-final-'+i,'arena',url+'?view=results&run=queue-baseline')),{p,k,hit,log,out,c}=t,{frame,nav,copy,choose,prepare}=await tools(t);let summary=[];
 let add=async name=>{let state=await frame(name);summary.push([name,state.url,state.selectors]);return state};
 try{
 await add('fixture');await nav('conditions-tab');await add('fixture-conditions');await copy('fixture');await nav('runs-tab');await add('fixture-again');
 await choose('run-select','seventh-h32');await add('candidate');await nav('conditions-tab');await add('candidate-conditions');await copy('candidate');await nav('runs-tab');await add('candidate-again');
 await choose('run-select','seventh-h02');await add('release');await nav('conditions-tab');await add('release-conditions');await copy('release');await t.until(f=>f[1]==='prepare-task','Shift+Tab',5);
 await choose('prepare-task','mini');await choose('prepare-arm','n');await add('noskill');await copy('noskill');await nav('runs-tab');await add('noskill-result');await nav('conditions-tab');
 await choose('prepare-task','queue');await add('no-skill-queue');await copy('queue');await nav('runs-tab');await add('queue-result');await p.reload({waitUntil:'domcontentloaded',timeout:20000});await sleep(450);await add('queue-refresh');
 await nav('conditions-tab');await choose('prepare-task','mini');await choose('prepare-arm','int');await nav('runs-tab');await add('no-results');await t.until(f=>f[6]==='Prepare a comparison','Tab',4);await k('Enter');await t.p.waitForURL(/view=conditions/);await sleep(350);await add('no-results-back');await copy('empty');await nav('runs-tab');await add('no-results-again');
 }catch(e){log('stopped',e.stack);summary.push(['error',e.message]);await t.snap('stopped')}
 save(out+'/steps.json',summary);console.log(i,summary.map(a=>[a[0],a[2]?.map(q=>q[2])||a[1]]));await c.close()
 }));
 });
