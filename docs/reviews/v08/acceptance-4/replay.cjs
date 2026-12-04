const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const base = 'docs/reviews/v08/acceptance-4';
const out = base + '/replay-output';
const modes = { anonymous: 'anonymous-live.cjs', queue: 'queue-workflow.cjs', keyboard: 'queue-keyboard-corrected.cjs', references: 'references.cjs', session: 'review-session.cjs' };
const mode = process.argv[2] || 'session';
if (!modes[mode]) throw new Error('Use anonymous, queue, keyboard, references, or session');
fs.mkdirSync(out, { recursive: true });
const redirect = text => text.replaceAll(base + '/', out + '/').replaceAll("'" + base + "'", "'" + out + "'").replaceAll('"' + base + '"', '"' + out + '"');
const target = path.join(out, modes[mode]);
fs.writeFileSync(target, redirect(fs.readFileSync(path.join(base, modes[mode]), 'utf8')));
const child = spawn(process.execPath, [target, ...process.argv.slice(3)], { stdio: mode === 'session' ? ['pipe', 'inherit', 'inherit'] : 'inherit' });
if (mode === 'session') {
  const input = path.join(out, 'review-actions-input.jsonl');
  fs.writeFileSync(input, redirect(fs.readFileSync(path.join(base, 'review-actions.jsonl'), 'utf8')));
  fs.createReadStream(input).pipe(child.stdin);
}
child.on('exit', code => { process.exitCode = code ?? 1; });
