const V=require('./flow-lib.cjs'),{fs,path,root,spec,order,dot,nd,na,save,run,ctx,open,mobile,by,txt,snap,act,btn,note,sleep,press,loadFile,selectNode,editNote,revised,correction,readNote,status,pick,trace,editor,writeDOT,dl,handoff,format}=V
const dir=process.argv[2]||'details',filter=process.argv.slice(3)
async function check(a){
 let f=dir+'/'+a+'/',c=await ctx(1440,900),p=await open(c,a),log=[]
 const step=async(k,fn)=>{try{let v=await fn();log.push({k,ok:true,v})}catch(e){log.push({k,ok:false,issue:e.message.split('\n')[0]});save(f+k+'-exception.txt',e.stack);await snap(p,f+k+'-fail')}save(f+'events.json',log)}
 async function key(key,wait=190){await p.keyboard.press(key);await sleep(p,wait)}
 async function load(){await loadFile(p,a,'journey/'+a+'/transfer.json')}
 const choose=async(type,option)=>{await by(p,'combobox',type).selectOption({label:option});await sleep(p,660)}
 try{
 await step('import',async()=>{await load();return status(p,a,f+'import')})
 await step('broken',async()=>{await writeDOT(p,'digraph exhibit { review_design -> }');await snap(p,f+'broken');return (await p.locator('body').innerText()).slice(-540)})
 await step('undo',async()=>{await editor(p).focus();await key('Control+z',900);return status(p,a,f+'undo')})
 await step('redo',async()=>{await editor(p).focus();await key('Control+Shift+z',900);await snap(p,f+'redo');return (await p.locator('body').innerText()).slice(-540)})
 await step('repair',async()=>{await writeDOT(p,revised);let v=await status(p,a,f+'repair');await pick(p,a,'review_design');let d=await status(p,a,f+'after-design');await pick(p,a,'review_access');let b=await status(p,a,f+'after-access');await pick(p,a,'review_design');return {v,d,b}})
 await step('find',async()=>{await editor(p).focus();await key('Control+f');await key('Control+a');await p.keyboard.insertText('Copy review');await key('Enter');await snap(p,f+'find');await key('Escape')})
 await step('replace',async()=>{await editor(p).focus();await key('Control+h');await key('Control+a');await p.keyboard.insertText('Copy review');await key('Tab');await key('Control+a');await p.keyboard.insertText('Copy ready');await snap(p,f+'replace-ui');await key('Enter',800);await snap(p,f+'replace-result');await key('Escape');await writeDOT(p,revised)})
 await step('settings',async()=>{await editor(p).focus();await key('Control+,');await snap(p,f+'settings');await key('Escape')})
 await step('raw',async()=>{let l=by(p,'checkbox',/raw/i);await l.focus();await key('Space',480);await snap(p,f+'raw');await l.focus();await key('Space',500);await snap(p,f+'preview')})
 let engine=by(p,'combobox','Engine'),engines=await engine.getByRole('option').allTextContents()
 for(let e of [...engines,'dot'])await step('engine-'+e,async()=>{await choose('Engine',e);await snap(p,f+'engine-'+e);let info=(await p.locator('body').innerText());return {id:await engine.inputValue(),graphNodes:await p.locator('svg g.node').count(),edges:await p.locator('svg g.edge').count(),message:info.slice(-330)}})
 await step('reset',async()=>{await load();await pick(p,a,'review_design');return status(p,a,f+'reset')})
 for(let ext of ['svg','png','json','xdot','plain','ps'])await step('output-'+ext,async()=>{await choose('Format',ext);await snap(p,f+'format-'+ext);let l=by(p,'link',/^Download/).first();await dl(p,l,f+'output.'+ext)
 if(['svg','png'].includes(ext)){let x=await c.newPage();try{await x.goto(require('url').pathToFileURL(path.resolve(f+'output.'+ext)).href);await sleep(x,300);await x.screenshot({path:f+ext+'-opened.png'});save(f+ext+'-opened.txt',await x.locator(':root').ariaSnapshot())}finally{await x.close()}}})
 await step('restore',async()=>{await choose('Format','svg');return status(p,a,f+'restored')})
 }finally{await c.close();console.log(a,log.map(x=>x.ok?x.k:x.k+' '+x.issue).join(' / '))}
}
run(async()=>{for(let a of order)if(!filter.length||filter.includes(a))await check(a)})

