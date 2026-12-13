'use strict'
const fs=require('node:fs'),path=require('node:path')
module.exports=function summarize(base,onlyPaste=false){
 const groups=onlyPaste?['upstream-paste','v12-paste']:['acceptance','keyboard-evidence','tab-shortcuts','v12-fresh','v12-paste','upstream-fresh','upstream-paste']
 const suites={},observations=[]
 for(const dir of groups){
 const r=JSON.parse(fs.readFileSync(path.join(base,dir,'results.json'),'utf8'))
 const checks=r.results.flatMap(x=>x.checks),errors=r.results.flatMap(x=>x.errors)
 const upstream=dir.startsWith('upstream-')
 suites[dir]={role:upstream?'upstream comparison':'reviewed-v12',source:dir+'/results.json',cases:r.total,passed:r.passed,checks:checks.length,failedChecks:checks.filter(x=>!x.ok).length,browserErrors:errors.length,exceptions:r.results.filter(x=>x.exception).length,nativeSVG:r.results.flatMap(x=>x.files).filter(n=>n.endsWith('.svg')).length,failures:r.results.filter(x=>x.checks.some(c=>!c.ok)||x.exception).map(x=>({width:x.w,test:x.name,failed:x.checks.filter(c=>!c.ok).map(c=>c.label),exception:x.exception?.step}))}
 for(const x of r.results){
 const m=x.events.find(e=>e.label==='measurement')?.data,svg=x.events.find(e=>e.label==='downloaded rect')?.data
 if(m){observations.push({suite:dir,width:x.w,...m,downloaded:svg?.rect?.[({rect_width:2,rect_height:3,selected_x:0,selected_y:1})[m.host]],svg:dir+'/'+x.files.find(f=>f.endsWith('.svg'))})}
 }
 }
 const totals=role=>Object.values(suites).filter(s=>s.role===role).reduce((t,s)=>{for(const k of ['cases','passed','checks','failedChecks','browserErrors','exceptions','nativeSVG'])t[k]=(t[k]||0)+s[k];return t},{})
 const reviewed=totals('reviewed-v12'),upstream=totals('upstream comparison')
 const verdict=reviewed.cases===reviewed.passed?'PASS':'FAIL'
 const result={revision:'document-history-v12',verdict,scope:onlyPaste?'clipboard':'complete',reviewed,upstream,suites,observations}
 fs.writeFileSync(path.join(base,'results.json'),JSON.stringify(result,null,2)+'\n',{flag:'wx'})
 console.log(JSON.stringify({verdict,reviewed,upstream}))
 return result
}
if(require.main===module)module.exports(path.resolve(process.argv[2]||__dirname))
