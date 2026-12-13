const {test,file,save}=require('./local.cjs'),fs=require('node:fs'),path=require('node:path')
const baseline=process.argv[2]==='old'
const folder=baseline?path.resolve(__dirname,'../first/site'):path.resolve(__dirname,'../reviewed-v1/site')
const prefix=process.argv[3]||(baseline?'original':'candidate')
test(folder,async ({start,browser})=>{
 const runs=[]
 for (let [w,h] of [[1440,900],[390,640],[320,480]]){
 const {p,shot,body,errors,act,press,env}=await start(w,h)
 const tag=prefix+'-'+w,row={w,h,at:new Date(),errors,checks:{},search:[],files:[],shots:[]}
 const btn=name=>p.getByRole('button',{name,exact:true})
 const check=(name,v)=>{row.checks[name]=!!v}
 const snap=async n=>{await shot(tag+'-'+n);row.shots.push(tag+'-'+n+'.png')}
 const submitted=async n=>{
  const wait=p.waitForEvent('download',{timeout:3500})
  await act(btn('Save review'))
  const d=await wait,f=tag+'-'+n+'-'+d.suggestedFilename()
  if(fs.existsSync(file(f)))throw Error('Prior download '+f)
  await d.saveAs(file(f));row.files.push(f)
  return JSON.parse(fs.readFileSync(file(f),'utf8'))
 }
 const dot=p.getByRole('textbox',{name:'DOT source',exact:true}),find=p.getByRole('textbox',{name:'Search for',exact:true})
 const active=()=>p.evaluate(()=>({tag:document.activeElement.tagName,name:document.activeElement.getAttribute('aria-label')||document.activeElement.getAttribute('placeholder')}))
 try {
  const initial=await submitted('before')
  if(w<500)await act(btn('DOT'))
  const words=w===1440?['intake','check_west','bgcolor','rankdir']:w===390?['publish','fontname','check_east','intake']:['records','rounded','publish','check_east']
  for (let [i,word] of words.entries()){
   if(i===1){await press('Control+Home');await press('Shift+End')}
   if(i===2){await press('Control+End');await press('ArrowUp');await press('Home')}
   if(i===3){if(!await dot.evaluate(e=>document.activeElement===e))await dot.focus();await press('Control+f')}
   else await act(btn('Find in DOT'))
   const a={word,method:i===3?'Ctrl+F':'toolbar',before:await active()}
   await p.keyboard.type(word,{delay:62})
   await p.waitForTimeout(220)
   a.focus=await active();a.input=await find.isVisible()?await find.inputValue():null
   a.match=(await body()).match(/\d+ of \d+/)?.[0]||null
   if(i===1||i===3||a.input!==word)await snap('search-'+i)
   await press('Escape');await p.waitForTimeout(110)
   a.escape=await active()
   a.closed=!await find.isVisible()
   let after=await submitted('after-'+i)
   a.sameDOT=after.dot===initial.dot
   a.sameMetadata=initial.engine===after.engine&&initial.selected===after.selected&&JSON.stringify(after.notes)===JSON.stringify(initial.notes)
   row.search.push(a)
   check('query '+i,a.focus.name==='Search for'&&a.escape.name==='DOT source'&&a.input===word&&!!a.match&&a.match!=='0 of 0'&&a.closed&&a.sameDOT&&a.sameMetadata)
   if(!a.sameDOT) break
   if(i<3)await dot.focus()
  }
  if(false){
   const label=w===1440?'Orbit':w===390?'Lantern':'Harbor'
   const next='digraph '+label+' {\n  graph [rankdir=LR];\n  node [shape=box];\n  pier [label="Pier"];\n  east [label="Gate"];\n  west [label="Gate"];\n  kiln [label="'+label+'"];\n  sail [label="Sail"];\n  pier -> east; pier -> west;\n  west -> kiln; east -> sail; kiln -> sail;\n}\n'
   row.expected=next
   await dot.focus();await press('Control+a');await p.keyboard.insertText(next);await p.waitForTimeout(480)
   check('editor accepts replacement',(await submitted('edited')).dot===next)
   await act(btn('Undo DOT edit'));await p.waitForTimeout(380)
   check('undo exact',(await submitted('undo')).dot===initial.dot)
   await act(btn('Redo DOT edit'));await p.waitForTimeout(380)
   check('redo exact',(await submitted('redo')).dot===next)
   await act(btn('Editor settings'))
   const opt=p.getByRole('checkbox',{name:'Show Invisibles',exact:true})
   if(await opt.count()===0){row.settingLabels=await p.getByRole('checkbox').evaluateAll(es=>es.map(e=>e.getAttribute('aria-label')||e.getAttribute('title')))}
   else {
    let before=await opt.isChecked();await act(opt)
    check('toggle setting',before!==await opt.isChecked())
    await act(opt)
    check('restore setting',before===await opt.isChecked())
   }
   await snap('settings');await press('Escape')
   check('settings closed',!await opt.isVisible())
   await dot.focus();await press('Control+Home');await press('Shift+End')
   await act(btn('Find in DOT'));await p.keyboard.type(label);await p.waitForTimeout(230)
   row.afterEditSearch={input:await find.inputValue(),match:(await body()).match(/\d+ of \d+/)?.[0]}
   await snap('after-edit');await press('Escape')
   check('edited source unaffected',row.afterEditSearch.input===label&&row.afterEditSearch.match?.endsWith('of 2')&&(await submitted('final')).dot===next)
   if(w<500)await act(btn('Diagram'))
   await snap('diagram')
  }
 } catch(e){row.failure=String(e.stack);await snap('exception').catch(()=>{})}
 await env.close();runs.push(row)
 console.log(w,tag,row.checks,row.failure?.slice(0,280),row.search[0],row.afterEditSearch,row.settingLabels)
 save(tag+'.json',row)
 }
 save(prefix+'.json',{chrome:browser.version(),runs})
})
