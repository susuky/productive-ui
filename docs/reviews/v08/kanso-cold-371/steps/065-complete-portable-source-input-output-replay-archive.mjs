
const docs=path.join(root,'docs/reviews/v08/kanso-cold-371');
const members=['.artifacts/kanso-cold-371/complete-input-package.tar.gz','.artifacts/kanso-cold-371/new-work','docs/reviews/v08/kanso-cold-371','evidence/v08/kanso-cold-371'];
const archive=path.join(state.own,'kanso371-independent-review.tar.gz');
const manifest={createdAt:new Date().toISOString(),archive,embeddedOriginalPackage:{path:members[0],bytes:fs.statSync(path.join(root,members[0])).size,contains:'Complete original sources, builds, tools, skills, full input and supplied material'},included:members,fullFinalNative:'evidence/v08/kanso-cold-371/downloads/final-native-output.zip',neutralEntry:'docs/reviews/v08/kanso-cold-371/REVIEWER-START.md',replay:'docs/reviews/v08/kanso-cold-371/replay-actions.jsonl',sourceBinding:'evidence/v08/kanso-cold-371/source-binding.json',archiveLayout:'Extract into a fresh folder; unpack the embedded supplied package into .artifacts/kanso-cold-371/bundle as described in the neutral entry.'};
fs.writeFileSync(path.join(docs,'PACKAGE-CONTENTS.json'),JSON.stringify(manifest,null,2));
const fd=fs.openSync(path.join(state.own,'packaging.log'),'w');
const child=proc.spawn('tar',['--use-compress-program=gzip -1','-cf',archive,...members],{cwd:root,stdio:['ignore',fd,fd]});
console.log(JSON.stringify({packagingStarted:true,pid:child.pid,archive}));
const exit=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',(code,signal)=>resolve({code,signal}));});
const result={at:new Date().toISOString(),archive,bytes:fs.statSync(archive).size,exit,log:fs.readFileSync(path.join(state.own,'packaging.log'),'utf8'),pid:child.pid};
fs.writeFileSync(path.join(state.ev,'package-result.json'),JSON.stringify(result,null,2));
return result;
