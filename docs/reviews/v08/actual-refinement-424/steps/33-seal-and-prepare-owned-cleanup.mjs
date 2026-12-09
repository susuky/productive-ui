const reportPath=path.join(docs,'AUTHOR-REPORT.md');
let report=fs.readFileSync(reportPath,'utf8');
for(const [before,after] of [
 ['all571','all 571'],['from420','from 420'],['frozen415','frozen 415'],['through work on the new note','through work on the new note'],
 ['plus12px','plus 12 px'],['unchanged.\n\n## Build','unchanged.\n\n## Build'],
 ['The initial writing state remains in the new note\'s history.',''],
 ['all156','all 156'],['All41','All 41'],['All156','All 156'],['All197','All 197'],['All25','All 25'],['All80','All 80'],
 ['all25','all 25'],['all41','all 41'],['complete503','complete 503'],['complete1,204','complete 1,204'],
 ['first81','first 81'],['full intended503','full intended 503'],['entire503','entire 503'],
 ['returned200','returned 200'],['to561','to 561'],['below the sticky mode bar','below the sticky mode bar'],
 ['snapshot12.1875px','snapshot 12.1875 px'],['passage12.1875px','passage 12.1875 px'],
 ['scrolling720px','scrolling 720 px'],['measured54 × 44px','measured 54 × 44 px'],
 ['At320px','At 320 px'],['original41','original 41'],['original265','original 265'],
 ['at1,000 × 700','at 1,000 × 700'],['all12','all 12'],['contains822','contains 822'],
 ['from port28402 to28702','from port 28402 to 28702'],
 ['completed951,174','completed 951,174'],['step30','step 30'],
 ['through415','through 415'],['based on415','based on 415'],
]) report=report.split(before).join(after);
report += '\nArtifact verification in step32 directly compared all571 source files and822 build files with the tested working copies. Every full value matched. The portable patch also passed a dry-run against the private415 source, checking all four changed files. The exported561-character continuation exactly matched the native editor value.\n';
fs.writeFileSync(reportPath,report);
fs.writeFileSync(path.join(evidence,'matched-benchmarks.json'),JSON.stringify({
  source:'17-matched-full-result-and-history-values.json',
  historyViewport:{width:390,height:400},
  searchViewport:{width:320,height:568},
  desktopViewport:{width:1440,height:900},
  before:state.matched.before,
  after:state.matched.after,
  identicalResultIdsAndOrder:JSON.stringify(state.matched.before.rows.map(x=>x.id))===JSON.stringify(state.matched.after.rows.map(x=>x.id)),
  identicalFullResultText:JSON.stringify(state.matched.before.rows.map(x=>x.text))===JSON.stringify(state.matched.after.rows.map(x=>x.text)),
  identicalFullHistoricalText:state.matched.before.history.fullText===state.matched.after.history.fullText
},null,2));
const seal={
 at:new Date().toISOString(),task:'96e81c342dee446e898236877aa29008',process:'f247740fe23a40658bedf9e024a38dd7',
 base:'evidence/v08/actual-refinement-415/candidate-source.zip',
 input:'evidence/v08/kanso-cold-420/downloads/receiver-final-native-workspace.zip',
 changedFiles:state.changedFiles,
 frozen:state.frozen,
 verified:state.frozenVerification,
 nativePreservation:'complete-native-preservation.json',
 report:'docs/reviews/v08/actual-refinement-424/AUTHOR-REPORT.md',
 neutral:'docs/reviews/v08/actual-refinement-424/REVIEWER-START.md',
 portableDiff:'evidence/v08/actual-refinement-424/targeted-refinement.patch',
 product420Verdict:'unchanged'
};
fs.writeFileSync(path.join(evidence,'FROZEN-RELEASE.json'),JSON.stringify(seal,null,2));
if(state.cleanupRegistered)throw new Error('Cleanup already registered');
state.cleanupRegistered=true;
process.on('exit',code=>{
 try{
  const lifecycle=JSON.parse(fs.readFileSync(path.join(evidence,'cleanup-controller.json'),'utf8'));
  const closed=lifecycle.browserClosed&&lifecycle.children.every(child=>child.exitCode===0);
  const rebuildables=['before/candidate','after/candidate','browser-profile'];
  const removed=[];
  if(code===0&&closed)for(const relative of rebuildables){
   fs.rmSync(path.join(own,relative),{recursive:true,force:true});removed.push(relative);
  }
  const receipt={at:new Date().toISOString(),controllerExitCode:code,allOwnedChildrenClosed:closed,removed,
   runtimeDataRetained:['before/runtime-data','after/runtime-data'].map(relative=>({path:relative,exists:fs.existsSync(path.join(own,relative))})),
   archivesRetained:['candidate-source.zip','candidate-build.zip','input-native-workspace.zip','final-native-workspace.zip'].map(name=>({name,bytes:fs.statSync(path.join(evidence,name)).size})),
   disk:execFileSync('df',['-P','/'],{encoding:'utf8'})};
  fs.writeFileSync(path.join(evidence,'cleanup-rebuildables.json'),JSON.stringify(receipt,null,2));
  fs.writeSync(1,'OWN_REBUILDABLES_CLEANED '+JSON.stringify(receipt)+'\n');
  if(code!==0||!closed)process.exitCode=1;
 }catch(error){
  fs.writeFileSync(path.join(evidence,'cleanup-rebuildables-failure.json'),JSON.stringify({error:String(error),stack:error.stack},null,2));
  fs.writeSync(1,'CLEANUP_FAILED '+String(error)+'\n');process.exitCode=1;
 }
});
return {sealedAt:seal.at,changedFiles:seal.changedFiles,finalCounts:seal.verified.verification.native_counts,cleanupRegistered:true};
