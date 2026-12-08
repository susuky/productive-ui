import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT='/home/nvidia/ping/productive-ui';
const OWN='.artifacts/actual-cold-244';
const DOCS='docs/reviews/v08/actual-cold-244';
const EVIDENCE='evidence/v08/actual-cold-244';
const runners=[
 '00-native-fixture.mjs',
 '01-first-impressions.mjs',
 '02-ordinary-start.mjs',
 '03-record-edit-search.mjs',
 '04-log-and-retrieve.mjs',
 '05-continue-after-save.mjs',
 '06-finish-work-and-phone.mjs',
 '07-history-and-reading-position.mjs',
 '08-cold-reading-resume.mjs',
 '09-archive-review.mjs',
 'review-runtime.mjs',
 'kanso-runtime.mjs',
 'runtime-config.json'
];
const target=path.join(ROOT,DOCS,'runners');
await fs.mkdir(target,{recursive:true});
for(const name of runners){
 await fs.copyFile(path.join(ROOT,OWN,name),path.join(target,name));
 console.log(JSON.stringify({archivedRunner:path.join(DOCS,'runners',name)}));
}
const readme=[
 '# Actual cold 244 — archived runner source',
 '',
 'These are unchanged copies of this reviewer\'s runners and private-runtime configuration.',
 'The original working directory remains /home/nvidia/ping/productive-ui.',
 'The original execution paths are .artifacts/actual-cold-244/00-native-fixture.mjs through 08-cold-reading-resume.mjs.',
 'review-runtime.mjs owns the complete persistent Chromium and private server shutdown/restart cycle.',
 'Ports: Atlas 25010; Kanso 25012 and 25013.',
 '',
 'The coordinator executed these scripts mechanically. The reviewer read the raw output and personally inspected original screenshots before sealing the verdict.',
 'The configuration records the exact native fixture and runtime paths provided during setup.',
 'Browser profiles, private databases, compiled product bundles and external product implementation are kept outside this source archive.',
 '',
 '09-archive-review.mjs only copies reviewer-owned runner source and writes a file index. It does not start products, alter raw evidence, or change the sealed verdict.',
 '',
 'See ../03-sealed-final-review.md and ../04-sealed-scorecard.json for the sealed judgment.',
 ''
].join('\n');
await fs.writeFile(path.join(target,'README.md'),readme);
const names=(await fs.readdir(path.join(ROOT,EVIDENCE),{withFileTypes:true})).filter(x=>x.isFile()).map(x=>x.name).sort();
const index=[
 '# Actual cold 244 — evidence index',
 '',
 'Original evidence files, including unsuccessful runner output and intermediate UI captures, are retained unchanged.',
 'The sealed result is [03-sealed-final-review.md](03-sealed-final-review.md); scores are in [04-sealed-scorecard.json](04-sealed-scorecard.json).',
 '',
 '## Original evidence',
 '',
 ...names.map(name=>'- ['+name+'](../../../../'+EVIDENCE+'/'+name+')'),
 '',
 '## Runner archive',
 '',
 ...runners.map(name=>'- ['+name+'](runners/'+name+')'),
 '',
 '- [Runner notes](runners/README.md)',
 ''
].join('\n');
await fs.writeFile(path.join(ROOT,DOCS,'05-evidence-index.md'),index);
console.log(JSON.stringify({evidenceFiles:names.length,runnerFiles:runners.length,index:path.join(DOCS,'05-evidence-index.md'),verdictUnchanged:true,rawEvidenceUnchanged:true}));
