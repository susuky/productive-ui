import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {execFile} from 'node:child_process';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const script = fileURLToPath(new URL('../skills/productive-ui/scripts/audit-page.mjs', import.meta.url));
const root = fileURLToPath(new URL('../', import.meta.url));
const good = '<!doctype html><html lang="en"><meta charset="utf-8"><title>Audit fixture</title><style>body{font:16px/1.5 sans-serif;color:#111;background:#fff;margin:16px}button{font:inherit;padding:12px 18px}</style><body><h1>Borrow equipment</h1><p>The camera is available.</p><button>Record loan</button></body></html>';
const bad = '<!doctype html><html lang="en"><meta charset="utf-8"><title>Audit fixture</title><style>body{width:1000px;font:10px sans-serif;color:#aaa;background:#fff}button{width:12px;height:12px;padding:0;border:0}</style><body><p>The camera is available.</p><button></button></body></html>';
const server = createServer((req,res) => {
  if (req.url === '/good' || req.url === '/bad') {
    res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'});res.end(req.url === '/good' ? good : bad);
  } else {res.writeHead(404);res.end('Missing');}
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = 'http://127.0.0.1:' + server.address().port;
const temporary = await mkdtemp(join(tmpdir(), 'productive-ui-audit-'));
function run(...args) {
  return new Promise(resolve => execFile(process.execPath, [script, ...args], {cwd:root}, (error, stdout, stderr) =>
    resolve({code:error?.code ?? 0, stdout, stderr})));
}
const checks = [];
try {
  const clean = await run(base+'/good', '--viewport', '390x480');
  assert.equal(clean.code,0,clean.stderr);const cleanReport=JSON.parse(clean.stdout);
  assert.equal(cleanReport.executionSuccessful,true);assert.deepEqual(cleanReport.findings,[]);checks.push('Readable, named, reachable controls return clean JSON and exit 0.');
  const flagged = await run(base+'/bad', '--viewport', '390x480');
  assert.equal(flagged.code,2,flagged.stderr);const flaggedReport=JSON.parse(flagged.stdout);
  const rules=new Set(flaggedReport.findings.map(f=>f.rule));
  for(const rule of ['small-text','text-contrast','target-size','control-name','page-overflow'])assert.ok(rules.has(rule),rule);
  checks.push('Rendered small text, low contrast, unnamed tiny control and page overflow all appear with exit 2.');
  const destination=join(temporary,'reports','audit.sarif');
  const sarif=await run(base+'/bad','--viewport','390x480','--format','sarif','--out',destination);
  assert.equal(sarif.code,2,sarif.stderr);const file=JSON.parse(await readFile(destination,'utf8'));
  assert.equal(file.version,'2.1.0');assert.equal(file.runs[0].invocations[0].executionSuccessful,true);
  assert.deepEqual(new Set(file.runs[0].results.map(f=>f.ruleId)),rules);
  checks.push('Actual SARIF file reopens with the same rendered findings.');
  const missing=await run(base+'/missing','--format','sarif');
  assert.equal(missing.code,1);const failed=JSON.parse(missing.stdout).runs[0];
  assert.equal(failed.invocations[0].executionSuccessful,false);assert.match(failed.invocations[0].toolExecutionNotifications[0].message.text,/404/);
  checks.push('A missing preview is an execution failure, not a clean scan.');
  console.log(JSON.stringify({passed:checks.length,checks},null,2));
} finally {
  await new Promise(resolve=>server.close(resolve));await rm(temporary,{recursive:true,force:true});
}
