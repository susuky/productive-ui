const fs=require('fs'),path=require('path')
const {launch,screens,editor}=require('../../../replay-support/editor.cjs')
process.chdir(__dirname)
const root=fs.mkdtempSync('all-reopen-'),source='../../../app/dist/editor'
let rows=[],errors=[],b
const main={"hist":"mVvw7Y","type":"mVvw7Y","insert":"mlNSiX","paste":"mlNSiX","ime":"EfZaY8","docs":"t3oxmW","transfer":"t3oxmW","spin":"t3oxmW","props":"XW5DLO","draw":"XW5DLO","layers":"kESyjB","multi":"dbdYr0","palette":"kESyjB","shift":"2FcrjV","touchshift":"VWgXFL","skiff":"INh1La","beacon":"INh1La","wave":"INh1La","included":"fTDwz5"}
async function check(size,caseName,svg){
 const row={file:svg,size,errors:[]};rows.push(row)
 const e=await editor(b,source,size,row.errors),p=e.page,mob=size[0]<600
 p.setDefaultTimeout(4500)
 try{
 const q=p.waitForEvent('filechooser');await e.act('#main_button');await e.act('#tool_open');await (await q).setFiles(path.resolve(svg));await p.waitForFunction(n=>document.getElementById('title_panel').textContent.trim()===n,path.basename(svg));await e.settle()
 const state=async()=>p.evaluate(()=>{let c=window.svgEditor.svgCanvas,m=c.undoMgr,s=document.getElementById('svgcontent');return {doc:document.getElementById('title_panel').textContent.trim(),size:[s.getAttribute('width'),s.getAttribute('height')],viewport:[innerWidth,innerHeight],undo:m.getUndoStackSize(),layers:[...s.querySelectorAll(':scope>g>title')].map(g=>g.textContent),lines:s.querySelectorAll('line').length,xml:s.outerHTML}})
 row.before=await state();await e.act('#tool_line');let a=await p.locator('#workarea').boundingBox(),x=a.x+a.width*.54,y=a.y+a.height*.5
 if(mob){let c=await p.context().newCDPSession(p);for(const [type,dx] of [['touchStart',0],['touchMove',15],['touchMove',33],['touchEnd',0]])await c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+dx,y:y+dx/2}]})}
 else {await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+33,y+16,{steps:6});await p.mouse.up()}
 await e.settle();row.after=await state();row.pass=row.before.doc===path.basename(svg)&&row.after.undo===row.before.undo+1&&row.after.lines===row.before.lines+1&&row.errors.length===0
 }catch(err){row.error=String(err.stack)}
 finally{fs.appendFileSync(path.join(root,'events.jsonl'),JSON.stringify(row)+'\n');if(!row.pass){console.log('MISS',svg,row.error?.slice(0,100),row.errors);await p.screenshot({path:path.join(root,svg.replaceAll('/','-')+'.png')}).catch(()=>{})}await p.context().close()}
}
;(async()=>{console.log('REOPEN',root);b=await launch();await Promise.all(screens.map(async size=>{for(let [key,run] of Object.entries(main)){let dir='run-'+run+'/'+size[0]+'-'+key;for(let name of fs.readdirSync(dir).filter(n=>n.endsWith('.svg')))await check(size,key,path.join(dir,name))}}));await b.close()
let result={pass:rows.filter(r=>r.pass).length,total:rows.length,errors:rows.flatMap(r=>r.errors),failures:rows.filter(r=>!r.pass)};fs.writeFileSync(path.join(root,'results.json'),JSON.stringify(result,null,2));console.log('DONE',result.pass,result.total,result.errors.length);if(result.pass!==147)process.exitCode=2})()
