import fs from 'node:fs/promises';
import path from 'node:path';
const root=process.cwd(),base=path.join(root,'evidence/v08/learning-cold-469');
const measured=new Set(['02-original-navigation.mjs','03-observe-navigation.mjs','04-resume-navigation.mjs','05-original-layout.mjs','06-observe-layout.mjs','07-resume-layout.mjs','08-valid-neighbor.mjs']);
const diagnostics=new Set(['03-observe-navigation.mjs','06-observe-layout.mjs']),recovery=new Set([...diagnostics,'04-resume-navigation.mjs','07-resume-layout.mjs']);
const runs={};
for(const mode of ['before','after']){
 const raw=await fs.readFile(path.join(base,'private',mode,'actions.ndjson'),'utf8'),events=raw.trim().split('\n').map(l=>JSON.parse(l));
 const starts=events.filter(e=>e.type==='command-start'&&e.action==='step'),failures=events.filter(e=>e.type==='command-failed');
 const completed=file=>events.find(e=>e.type==='command-complete'&&e.file===file)?.result;
 const nav=failures.find(e=>e.command.file==='02-original-navigation.mjs'),layout=failures.find(e=>e.command.file==='05-original-layout.mjs');
 const visibleMore=nav?.observed?.['recipient-main']?.controls?.find(line=>/\bbutton "More features"/.test(line));
 const disclosure=layout?.observed?.['b-custom-complete']?.disclosures?.find(d=>d.name==='Adjust Today’s log');
 const closed=JSON.parse(await fs.readFile(path.join(base,'private',mode,'owned-closure.json'),'utf8'));
 const bootstrap=completed('01-bootstrap.mjs');
 runs[mode]={inputs:bootstrap.inputs.map(({input,recordCount,inputBytes})=>({file:path.basename(input),recordCount,inputBytes})),source:bootstrap.source,dist:bootstrap.dist,measuredCommands:starts.filter(e=>measured.has(e.file)).map(e=>e.file),postFailureRecoveryCommands:starts.filter(e=>recovery.has(e.file)).map(e=>e.file),separateObservationCommands:starts.filter(e=>diagnostics.has(e.file)).map(e=>e.file),failures:failures.map(e=>({step:e.command.file,error:e.error.split('\n')[0]})),automaticObservation:{moreFeaturesNameAvailable:!!visibleMore,layoutDisclosure:disclosure||null},navigation:completed('04-resume-navigation.mjs'),layout:completed('07-resume-layout.mjs'),neighbor:completed('08-valid-neighbor.mjs'),closure:closed,events:events.filter(e=>e.type.startsWith('command-')).map(e=>({time:e.time,type:e.type,step:e.file||e.command?.file||e.action}))};
 if(failures.length!==2||!nav||!layout||!runs[mode].navigation?.plansVisible||!runs[mode].layout?.reloaded||!runs[mode].neighbor?.passed)throw Error('Replay did not retain exactly the two intended failures and successful continuations: '+mode);
 if(closed.portState!=='closed'||closed.xDisplayPresent||closed.browserConnected||closed.liveOwnedDescendants.length)throw Error('Owned resource remains: '+mode);
}
const sameInputs=JSON.stringify(runs.before.inputs)===JSON.stringify(runs.after.inputs);
if(!sameInputs||!runs.after.automaticObservation.moreFeaturesNameAvailable||runs.after.automaticObservation.layoutDisclosure?.open!==false)throw Error('Required matched input or automatic observation absent');
const result={date:'2026-12-10',scope:'Two controlled replays on the same unchanged Atlas 463 B application and complete original failure-state native inputs',runs,measured:{matchedCompleteInputs:sameInputs,applicationSourceUnchanged:runs.before.source===runs.after.source&&runs.before.dist===runs.after.dist,originalFailures:{before:runs.before.failures.length,after:runs.after.failures.length},recoveryCommands:{before:runs.before.postFailureRecoveryCommands.length,after:runs.after.postFailureRecoveryCommands.length},separateDiagnosticCommands:{before:runs.before.separateObservationCommands.length,after:runs.after.separateObservationCommands.length},commandsIncludingOriginalFailuresAndValidNeighbor:{before:runs.before.measuredCommands.length,after:runs.after.measuredCommands.length},savedRecoveryCommands:runs.before.postFailureRecoveryCommands.length-runs.after.postFailureRecoveryCommands.length,validNeighborPassedInBoth:runs.before.neighbor.passed&&runs.after.neighbor.passed},method:'Count invoked modules in the paired task segment. Exclude bootstrap, repository/syntax checks, closure preparation and resource shutdown. Preserve both original failing instructions and their 30000 ms timeouts. Recovery uses the same existing live context. No elapsed-time or whole-project recurrence claim.'};
await fs.writeFile(path.join(base,'replay-results.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({type:'replay-summary',measured:result.measured}));
