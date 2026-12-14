import {open,snap,done} from './base.mjs'
const stage=process.argv[2]||'first'
try{
for(const w of [320,390,1440]){
 const p=await open(w)
 await snap(p,stage+'-'+w)
 if(w===1440)await p.keyboard.press('g')
 else await p.tap('#go')
 await snap(p,stage+'-go-'+w)
 if(w===320){
 await p.tap('#view')
 await snap(p,stage+'-list-320')
 await p.tap('[data-edit="C-002"].pencil')
 await snap(p,stage+'-edit-320')
 }
 await p.context().close()
}
}finally{await done()}
