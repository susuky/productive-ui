const U=require('./adapters.cjs')
const {fs,path,root,spec,order,dot,nd,na,save,run,ctx,open,mobile,by,txt,snap,act,btn,note,sleep,press,loadFile,selectNode,editNote}=U
const revised=dot.replace('review_design [label="Review"]','review_design [label="Copy review"]').replace('  graph [rankdir=LR]','  graph [rankdir=LR]\n  // 保留展覽交接註記 · preserve me')
async function correction(p,a,text){if(a==='Q33'){await press(p,btn(p,'Edit'));let l=note(p);if(mobile(p))await l.tap();else await l.focus();await p.keyboard.press('Control+a');await p.keyboard.insertText(text);await press(p,btn(p,'Save changes'));await sleep(p,630)}else await editNote(p,a,text)}
async function readNote(p,a){if(a==='Q33'){let out=await by(p,'article').getByRole('paragraph').allInnerTexts();return out.join('\n')}return await note(p).count()?await note(p).inputValue():null}
async function status(p,a,f){await snap(p,f);let s=await p.locator('body').ariaSnapshot();let state={selected:s.split('\n').filter(x=>x.includes('[pressed]')&&x.includes(' · ')),note:await readNote(p,a)};save(f+'.json',state);return state}
async function pick(p,a,id){
 if(mobile(p)&&a!=='Q33'){
  let field=by(p,'combobox',/^Select (a )?node/),opts=await field.getByRole('option').allTextContents(),idx=opts.findIndex(t=>t.includes(id));if(idx===-1)throw Error('node not in '+opts.join('/'))
  await field.selectOption({index:idx});await sleep(p)
 }else if(mobile(p)&&a==='Q33'){if(await btn(p,'All nodes').count())await press(p,btn(p,'All nodes'));await press(p,btn(p,new RegExp('(?:Design|Access) · '+id)));await sleep(p)}
 else await selectNode(p,a,id)
}
async function trace(p,a,f){
 let toQueue=btn(p,/^(↻ |→ )?Print queue (Design · )?print_queue$/)
 for(let i=0;i<2;i++){
 await press(p,toQueue);await sleep(p)
 await status(p,a,f+'queue-'+i)
 let s=await p.locator('body').ariaSnapshot()
 let back=s.split('\n').find(t=>t.includes('button')&&/review_design/.test(t)&&/revise/.test(t))
 if(!back)throw Error('no outgoing revise control')
 await press(p,btn(p,back.split('"')[1]));await sleep(p)
 await status(p,a,f+'back-'+i)
 }
}
const editor=p=>by(p,'textbox',/^(Edit DOT source|DOT source|)$/).first()
async function writeDOT(p,t){await editor(p).focus();await p.keyboard.press('Control+a');await p.keyboard.insertText(t);await sleep(p,980)}
async function dl(p,l,name){let [d]=await Promise.all([p.waitForEvent('download',{timeout:5600}),press(p,l)]);await d.saveAs(name);save(name+'.meta.txt',d.suggestedFilename())}
async function handoff(p,a,f){
 await press(p,btn(p,'Share'));await sleep(p,250)
 let dialog=by(p,'dialog');await snap(p,f+'share')
 let link=dialog.getByRole('textbox').first()
 if(await link.count())save(f+'link.txt',await link.inputValue())
 let l=dialog.getByRole(a==='Q29'||a==='Q36'?'link':'button',{name:/\.json/i})
 await dl(p,l,f+'transfer.json');await sleep(p,300)
 if(await dialog.count())await press(p,dialog.getByRole('button',{name:/^Close/}))
}
async function format(p,ext,f){
 await by(p,'combobox','Format').selectOption({label:ext});await sleep(p,720);await snap(p,f+ext+'-ui')
 let l=by(p,'link',/^Download/).first()
 await dl(p,l,f+'output.'+ext)
 if(['svg','png'].includes(ext)){
 let x=await p.context().newPage();try{await x.goto(require('url').pathToFileURL(path.resolve(f+'output.'+ext)).href);await snap(x,f+ext+'-opened')}finally{await x.close()}}
}
module.exports={...U,revised,correction,readNote,status,pick,trace,editor,writeDOT,dl,handoff,format}

