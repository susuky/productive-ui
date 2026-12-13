'use strict'
// Run from any current directory. The review folder, replay-support and frozen site are siblings.
const path=require('node:path'),fs=require('node:fs'),{spawnSync}=require('node:child_process')
const summary=require('./summary.cjs')
const out=process.argv[2]?path.resolve(process.argv[2]):path.join(__dirname,'fresh-'+Date.now())
const onlyPaste=process.argv[3]==='clipboard'
const upstream=process.env.UPSTREAM_EDITOR||path.resolve(__dirname,'../../../../../../arena/transfer-fifth/inputs/svg-palettes/app/dist/editor')
const reviewed=process.env.REVIEWED_EDITOR||path.resolve(__dirname,'../reviewed-v12/site')
fs.mkdirSync(out)
const jobs=onlyPaste?[]:[['run','acceptance'],['keyboard','keyboard-evidence'],['keyflow','tab-shortcuts'],['compare','v12-fresh'],['compare','upstream-fresh']]
jobs.push(['paste','upstream-paste'],['paste','v12-paste'])
const env={...process.env};delete env.CASES;delete env.SIZES
for(const [program,dir] of jobs){
 const baseline=dir.startsWith('upstream-')
 const run=spawnSync(process.execPath,[path.join(__dirname,program+'.cjs'),path.join(out,dir),baseline?upstream:reviewed,baseline?'upstream':'document-history-v12'],{stdio:'inherit',env})
 if(run.error)throw run.error
 if(run.status!==0&&run.status!==1)throw Error(dir+' runtime failed with '+run.status)
}
const result=summary(out,onlyPaste)
if(result.verdict==='FAIL')process.exitCode=1
