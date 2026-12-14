const {run,art,screens,util,orig}=require('./util.cjs')
let mode=process.argv[2]||'legacy',file=mode=='compact'?art:mode=='native'?'direct.svg':'upstream-round.svg'
run(async e=>{let {open,tx,glyph,edit,ss,k,key,point,history,download,reopen,drag,loc,say,w,settle,p,touch,act,record}=util(e)
await open(file,'fir');if(await loc('#tool_open').isVisible())await act('#main_button')
await edit('pine3',1)
let r=await tx('enter');say('entry',[r.active,r.field,r.a]);if(r.active!=='text')return
for(let [i,id,n,word] of [[1,'pine1',6,'Quiet'],[2,'pine2',2,'Moss'],[3,'pine2',7,'Glow'],[4,'pine3',2,'Tree'],[5,'pine3',6,'Fox']]){
let g=await glyph(id,n,.26);await point(g,2);let a=await tx('word'+i,'verse',{g,word});let h=await loc('#text_selectblock').count()?await loc('#text_selectblock').evaluate(e=>e.outerHTML.slice(0,700)):null;record('highlight'+i,{h});say(word,[a.a,a.b,a.field.slice(a.a,a.b),r.field.indexOf(word),r.field.indexOf(word)+word.length]);await ss('word'+i);if(i===2){await k.insertText("Fern");let u=await tx('replace');say('replace',u.field);await key('Control+z');let uu=await tx('restore');say('restore',uu.field,uu.sub.length,uu.active);if(uu.sub.length!==3)return}}
},{sizes:screens,base:mode==='upstream'?orig:undefined,name:'double-'+mode})
