#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
export REPLAY="$(date -u +%Y%m%dT%H%M%SZ)-$$"
echo "review/group-2/replays/$REPLAY"
node visual.cjs
PHASE=desktop node workflow.cjs
PHASE=phones node workflow.cjs
node - <<'JS'
const {fs,aliases,sizes}=require('./common.cjs')
const dir='replays/'+process.env.REPLAY
for (const a of aliases){
 const r=JSON.parse(fs.readFileSync(dir+'/evidence/'+a+'/record.json','utf8'))
 const files=Object.values(r.files)
 const visual=sizes.every(s=>['initial','import','active'].every(k=>fs.existsSync(dir+'/visual/'+a+'-'+s.join('x')+'-'+k+'.png')))
 console.log(a,'stages',r.done,'JSON matches',files.filter(f=>f.exact).length,'of',files.length,'visuals',visual,'errors',r.errors)
 if(!visual||files.length!==32||files.some(f=>!f.exact)||r.done.length!==6||r.errors.length)process.exitCode=1
}
JS
