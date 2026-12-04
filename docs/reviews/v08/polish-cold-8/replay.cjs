const fs = require('fs');
const path = require('path');
const {spawn} = require('child_process');

const here = __dirname;
const repo = path.resolve(here, '../../../..');
const replayOut = path.join(here, 'replay-output');
const squoosh = process.env.COLD8_SQUOOSH_URL || 'http://127.0.0.1:5914/';
let worker = fs.readFileSync(path.join(here, 'replay-worker.cjs'), 'utf8');
worker = worker.replace(
  "const out = path.resolve('docs/reviews/v08/polish-cold-8');",
  'const out = ' + JSON.stringify(replayOut) + ';'
);
const rows = fs.readFileSync(path.join(here, 'replay.jsonl'), 'utf8')
  .split('\n').filter(Boolean).map(JSON.parse)
  .filter(row => row.id !== 'finish-review')
  .map(row => ({...row, code:row.code.replaceAll('http://127.0.0.1:5914/', squoosh)}));
rows.push({id:'finish-replay',code:"note({kind:'replay-complete'});await finish();"});
const child = spawn(process.execPath, ['-e', worker], {
  cwd:repo,
  stdio:['pipe','inherit','inherit']
});
child.on('error', error => {process.stderr.write(error.message+'\n');process.exitCode=1;});
child.on('exit', code => {process.exitCode=code===null?1:code;});
child.stdin.end(rows.map(row => JSON.stringify(row)).join('\n')+'\n');
