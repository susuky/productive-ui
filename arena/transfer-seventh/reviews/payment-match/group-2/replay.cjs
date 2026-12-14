const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process')
const root=path.resolve(process.argv[2]||__dirname)
const task=fs.existsSync(path.join(root,'comparison.json'))?root:path.resolve(root,'../..')
const label='replay-'+Date.now()
const file=process.argv[3]||'core'
const out=label+'-'+file
const run=spawnSync(process.execPath,[path.join(__dirname,file+'.cjs'),task,out,...process.argv.slice(4)],{cwd:__dirname,stdio:'inherit'})
console.log(path.join(task,'review/group-2',out))
process.exitCode=run.status??1
