const {run,order,path,base,write,fs,out,data,fixture,wait}=require('./common.cjs'),{hit,file,btns}=require('./controls.cjs'),{open,close,ann,transfer,select,has,fixtureFile}=require('./stages.cjs'),{download,exportWork,restore,undo,saveVersion}=require('./operate.cjs'),{native}=require('./touchflow.cjs')
async function observe(c,s){
 let v=await c.p.evaluate(()=>({
 editor:document.querySelector('.CodeMirror')?.CodeMirror?.getValue(),preview:document.querySelector('#out')?.innerHTML,title:document.title,
 browserSave:localStorage.getItem('content'),focused:document.querySelector('.CodeMirror')?.CodeMirror?.hasFocus(),
 panel:[...document.querySelectorAll('dialog[open]')].map(el=>el.innerText),
 diff:[...document.querySelectorAll('dialog[open] code')].map(el=>({row:el.parentElement.innerText,kind:el.parentElement.className,source:el.textContent})),
 inVisible:!!document.querySelector('#in')?.getClientRects().length,
 outVisible:!!document.querySelector('#out')?.getClientRects().length,
 reading:document.querySelector('#readbutton')?.getAttribute('aria-pressed'),night:document.querySelector('#nightbutton')?.getAttribute('aria-pressed'),spell:document.querySelector('#spellbutton')?.getAttribute('aria-pressed')
 }))
 c.log('observed',{s,...v});return v
}
async function type(c,text,s){
 await close(c);await wait(90)
 const {p}=c
 const one=async()=>{await p.keyboard.press('Control+a');await p.keyboard.insertText(text);await wait(240)}
 await p.mouse.click(187,119);await wait(100);await one()
 let v=await observe(c,s+'-first-input')
 c.log('ordinary editor input',{s,requested:text,actual:v.editor})
 if(text!==v.editor){
 await c.snap(s+'-input-miss')
 c.log('assisted focus',{s});await c.p.locator('.CodeMirror-lines').click({position:{x:48,y:18}});await one()
 v=await observe(c,s+'-retry')
 }
 if(v.editor!==text)throw Error(s+' failed to type')
 await c.snap(s+'-typed',80)
}
async function baseline(c){
 await type(c,data.baseline,'baseline')
 await hit(c,'Browser Save')
 await c.snap('browser-save',430);await observe(c,'saved')
 if(await has(c,/^OK$/i))await hit(c,/^OK$/i)
 else if(await c.p.locator('.sweet-alert.visible').count())await c.p.keyboard.press('Enter')
 await wait(410);await observe(c,'closed-save')
}
async function record(c,s){
 let v=await exportWork(c,s);await observe(c,s);await close(c);return v
}
async function reload(c,s){
 await c.p.reload({timeout:15000});await c.snap(s,260);await observe(c,s)
}
async function core(c){
 await baseline(c)
 await type(c,data.versionA,'A')
 await saveVersion(c,data.sameName,'A')
 await record(c,'A-saved')
 await type(c,data.versionB,'B')
 await record(c,'A-after-edit')
 await saveVersion(c,data.sameName,'B')
 await open(c);await select(c,2,'match-B');await observe(c,'match-B')
 await record(c,'B-saved')
 await type(c,data.draft,'draft')
 await observe(c,'draft')
 const original=await record(c,'outgoing')
 for(let [i,s] of [[1,'A'],[2,'B']]){
 await select(c,i,'compare-'+s);await observe(c,'compare-'+s)
 await close(c);await observe(c,'after-compare-'+s)
 await record(c,'compared-'+s)
 await select(c,i,'before-restore-'+s)
 await restore(c,'restore-'+s);await observe(c,'restore-'+s)
 await undo(c,'undo-'+s);await observe(c,'undo-'+s)
 await record(c,'after-undo-'+s)
 }
 await reload(c,'reload')
 await record(c,'reloaded')
 return original
}
async function attempt(c,fn){
 try{return await fn(c)}catch(e){c.log('problem',{message:e.stack});await c.snap('problem');console.log('problem',c.dir,e.message.slice(0,200),(await btns(c)).split('\n').slice(-8).join(' ').slice(0,420))}
 finally{await c.ctx.close()}
}
if(require.main===module)run(async fresh=>{
 const prefix=process.argv[2]||'core'
 for(let a of process.argv.length>3?process.argv.slice(3):order){
 let c=await fresh(a,0,prefix)
 let send=await attempt(c,core)
 if(send)console.log(a,'core',send.obj.versions.map(x=>x.id),send.obj.draft===data.draft,c.events.filter(e=>e.action==='observed'&&/^(restore-|undo-|reload$|draft$)/.test(e.s)).map(e=>[e.s,e.title,e.editor===data.draft,e.browserSave===data.baseline]))
 }
})
module.exports={attempt,observe,type,baseline,record,reload,core}
