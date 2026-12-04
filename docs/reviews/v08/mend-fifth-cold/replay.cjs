const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const source = __dirname;
const label = process.argv[2] || 'fresh';
const target = path.resolve(source, 'replays', label);
fs.mkdirSync(target, {recursive: true});
const probes = fs.readdirSync(source).filter(name => /^0[1-7]-.*\.cjs$/.test(name)).sort();
for (const name of probes) {
  const code = fs.readFileSync(path.join(source, name), 'utf8')
    .replace("path.resolve('docs/reviews/v08/mend-fifth-cold')", JSON.stringify(target));
  const destination = path.join(target, name);
  fs.writeFileSync(destination, code);
  const result = spawnSync(process.execPath, [destination], {cwd: path.resolve(source, '../../../..'), stdio: 'inherit', timeout: 60000});
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
console.log('Replay evidence: ' + target);
