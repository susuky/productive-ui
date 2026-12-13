const {launch,screens,editor,editorContext,openEditorPage,selection,snapshot}=require('../../../replay-support/editor.cjs')
const fs=require('fs'),path=require('path'),{strict:assert}=require('assert')
const site='../../../app/dist/editor'
const errors=[]
const wd=process.cwd()
const put=(src,s)=>fs.writeFileSync(src,typeof s==='string'?s:JSON.stringify(s,null,2))
const saveData=(p,obj)=>fs.appendFileSync(p,JSON.stringify(obj)+'\n')
const map=async page=>page.evaluate(()=>Array.from(document.querySelectorAll('button,input,select,textarea,[role=button],[title],[aria-label],.tool_button,[id^=tool_],svg-editor, se-button, [tabindex]')).filter(el=>{let r=el.getBoundingClientRect(),j=getComputedStyle(el);return r.height&&r.width&&j.display!=='none'&&j.visibility!=='hidden'}).map(el=>{let r=el.getBoundingClientRect();return [el.tagName.toLowerCase(),el.id||el.className?.baseVal||el.className||'·',...[r.x,r.y,r.width,r.height].map(Math.round),el.getAttribute('aria-label')||el.title||el.textContent?.trim().slice(0,40)||''].join(' ')}).join('\n'))
const peek=async page=>page.evaluate(()=>{let hit=document.activeElement;let ids=[];while(hit){ids.push(hit.tagName+'#'+hit.id+':'+(hit.value??''));hit=hit.shadowRoot?.activeElement}let c=svgEditor.svgCanvas, m=c.undoMgr;return {active:ids.join('/'),selection:c.getSelectedElements().filter(Boolean).map(e=>e.id),undo:m.getUndoStackSize(),redo:m.getRedoStackSize(),next:m.getNextUndoCommandText(),canvas:document.querySelector('#svgcontent').outerHTML,doc:document.title}})
const image=async (p,n)=>p.screenshot({path:n+'.png'})
const probe=async f=>{let b=await launch();try{for(const screen of screens){let w=screen[0],s=await editor(b,site,screen,errors),p=s.page;p.setDefaultTimeout(2500);try{await f({...s,p,w,m:w<600,b,screen})}catch(e){console.log(w,e.message);await image(p,'probe-'+w+'-issue')}finally{await p.context().close()}}}finally{put('probe-errors'+Date.now()+'.json',errors);await b.close()}}
module.exports={launch,screens,editor,editorContext,openEditorPage,selection,snapshot,site,errors,fs,path,assert,put,saveData,map,peek,image,probe}

