const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const run=require('./host.cjs')
const root=__dirname
async function openFile(session,file,keys=false){
 const {page,press}=session
 const key=k=>page.keyboard.press(k)
 const dialog=page.waitForEvent('filechooser',{timeout:9000})
 if(keys) {
   await key('Tab')
   assert.equal(await page.evaluate(()=>document.activeElement.id),'main_menu_0_0')
   await key('ArrowDown')
   await key('ArrowDown')
   await key('ArrowRight')
 }else{
   await press('#main_menu_0_0')
   await press('#main_menu_1_2')
 }
 const [picker]=await Promise.all([dialog,keys?key('Enter'):press('#main_menu_2_0')])
 await picker.setFiles(file)
 await page.waitForFunction(()=>AppConfig.layers.some(l=>l.type==='image'&&l.link?.complete)&&State.action_history_index>0)
 await page.waitForTimeout(150)
 console.log('opened',path.basename(file),keys?'keyboard':session.mobile?'touch':'mouse')
}
const shot=async s=>s.page.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL())
const state=async s=>s.page.evaluate(()=>({
 tool:AppConfig.TOOL.name,selected:AppConfig.layer.id,history:State.action_history.map(a=>a.action_id),index:State.action_history_index,
 zoom:AppConfig.ZOOM,doc:FileSave.export_as_json()
}))
function unchanged(a,b,what){
 assert(a.doc===b.doc,'edited project changed during '+what)
 assert.deepEqual({...a,doc:null},{...b,doc:null})
}
async function paint(s,y){
 let {page,drag}=s
 const b=await page.locator('#canvas_minipaint').boundingBox()
 await drag(b.x+b.width*.09,b.y+b.height*y,b.x+b.width*.90,b.y+b.height*(y+.05))
}
async function download(s,selector,label){
 const [d]=await Promise.all([s.page.waitForEvent('download'),s.press(selector)])
 const file=path.join(root,label+'-'+d.suggestedFilename())
 await d.saveAs(file)
 console.log('downloaded',path.basename(file))
 return file
}
async function nativeSave(s,type,label){
 await s.press('#main_menu_0_0')
 await s.press(type==='png'?'#main_menu_1_5':'#main_menu_1_6')
 const file=await download(s,'[data-id=popup_ok]',label)
 assert(file.endsWith('.'+type))
 return file
}
const readPNG=file=>'data:image/png;base64,'+fs.readFileSync(file).toString('base64')
async function pixels(s,actual,before,after,split,label){
 const r=await s.page.evaluate(async({actual,before,after,split})=>{
   const imgs=await Promise.all([before,after,actual].map(async url=>{
     if(!url)return document.getElementById('proof-preview')
     const img=new Image()
     img.src=url
     await img.decode()
     return img
   }))
   const {width,height}=imgs[0]
   const data=imgs.map(el=>{
     const c=document.createElement('canvas')
     c.width=el.width;c.height=el.height
     const ctx=c.getContext('2d')
     ctx.drawImage(el,0,0)
     return new Uint32Array(ctx.getImageData(0,0,c.width,c.height).data.buffer)
   })
   let mismatch=0,leftDifferent=0,rightDifferent=0
   for(let i=0;i<data[0].length;i++){
     const side=i%width<split?0:1
     if(data[2][i]!==data[side][i])mismatch++
     if(data[0][i]!==data[1][i]){
        if(side===0)leftDifferent++
        else rightDifferent++
     }
   }
   return {dimensions:imgs.map(im=>[im.width,im.height]),split,mismatch,leftDifferent,rightDifferent}
 },{actual,before,after,split})
 console.log(label,JSON.stringify(r))
 assert.deepEqual(r.dimensions[2],r.dimensions[0])
 assert.equal(r.mismatch,0,label)
 return r
}
async function verifyViews(s,before,after,split,label){
 const {press}=s
 await press('#proof-compare')
 await pixels(s,null,before,after,split,label+' split')
 await press('[data-view=before]')
 await pixels(s,null,before,after,240,label+' before')
 await press('[data-view=after]')
 await pixels(s,null,before,after,0,label+' after')
 await press('#proof-back')
}
async function tapLayer(s,selector){
 if(s.mobile)await s.press('#mobile_menu_button')
 await s.press('#layers '+selector)
 if(s.mobile)await s.press('#mobile_menu_button')
 await s.page.waitForTimeout(100)
}
const currentColumn=s=>s.page.locator('#proof-divider').getAttribute('aria-valuenow').then(Number)
async function exercise(visit,fixtures,w){
 const s=await visit(w)
 const {page,mobile,press,drag,snap}=s
 const key=k=>page.keyboard.press(k)
 const active=()=>page.evaluate(()=>document.activeElement.id||document.activeElement.dataset.view)
 await openFile(s,fixtures+'/harbor-draft.json',!mobile)
 assert.equal((await state(s)).selected,3)
 const before=readPNG(await nativeSave(s,'png','before-'+w))
 const unpinned=await state(s)
 if(!mobile){
   for(let i=0;i<8&&(await active())!=='proof-pin';i++)await key('Tab')
   console.log('Tab from native save dialog landed on',await active())
   assert.equal(await active(),'proof-pin')
   await key('Space')
   await key('Tab')
   assert.equal(await active(),'proof-compare')
   await key('Enter')
   assert.equal(await active(),'proof-divider')
   await key('Home'); assert.equal(await currentColumn(s),0)
   await key('End'); assert.equal(await currentColumn(s),240)
   await key('PageDown'); await key('ArrowLeft'); assert.equal(await currentColumn(s),215)
   await key('Shift+Tab');assert.equal(await active(),'after')
   await key('Enter');await key('Shift+Tab');await key('Shift+Tab')
   assert.equal(await active(),'before')
   await key('Space')
   await key('Tab'); await key('Enter')
   await key('Tab');await key('Tab')
   assert.equal(await active(),'proof-divider')
   await key('Home')
   for(let i=0;i<5;i++)await key('PageUp')
   await key('Control+z');await key('Delete')
   await key('Escape')
   await page.waitForSelector('#proof',{state:'hidden'})
   console.log('keyboard navigation, divider, full views, editor shortcuts isolated, Escape focus',await active())
 }else await press('#proof-pin')
 unchanged(unpinned,await state(s),'pin and keyboard review')
 await paint(s,.24)
 await snap('edited')
 const painted=await state(s)
 const after=readPNG(await nativeSave(s,'png','after-'+w))
 const stable=await state(s)
 unchanged(painted,stable,'native png')
 console.log('painted',JSON.stringify({...stable,doc:undefined}))
 await press('#proof-compare')
 const b=await page.locator('#proof-preview').boundingBox()
 assert(b.x>=0&&b.x+b.width<=w)
 const target=b.x+.368*b.width
 await drag(b.x+b.width/2,b.y+b.height/2,target,b.y+b.height*.35)
 await snap('review')
 const col=await currentColumn(s)
 assert(Math.abs(col-88)<=1)
 const r=await pixels(s,null,before,after,col,'preview')
 assert(r.leftDifferent>0&&r.rightDifferent>0)
 await press('[data-view=before]')
 await pixels(s,null,before,after,240,'full Before')
 await press('[data-view=after]')
 await pixels(s,null,before,after,0,'full After')
 const image=await download(s,'#proof-export','client-'+w)
 await pixels(s,readPNG(image),before,after,col,'download from After')
 await press('[data-view=split]')
 const project=await download(s,'#proof-save','portable-'+w)
 const parsed=JSON.parse(fs.readFileSync(project,'utf8'))
 assert.equal(Math.round(parsed.proof.split*240),col)
 assert.equal(parsed.layers.length,3)
 await press('#proof-back')
 unchanged(stable,await state(s),'proof review and both exports')
 const ordinary=await nativeSave(s,'json','ordinary-'+w)
 assert.deepEqual(JSON.parse(fs.readFileSync(ordinary,'utf8')),JSON.parse(stable.doc))
 await press('#undo_button')
 const undone=await state(s)
 assert.equal(undone.index,stable.index-1)
 await verifyViews(s,before,await shot(s),col,'undo')
 unchanged(undone,await state(s),'undo + review')
 await press('#redo_button')
 const redone=await state(s)
 // Native redo sets status to draft for a brush (also reproduced on original).
 const nativeExpected=JSON.parse(stable.doc)
 nativeExpected.layers.at(-1).status='draft'
 assert.deepEqual(JSON.parse(redone.doc),nativeExpected)
 assert.deepEqual({...redone,doc:null},{...stable,doc:null})
 await verifyViews(s,before,after,col,'redo')
 await tapLayer(s,'.visibility[data-id="3"]')
 assert.equal(await page.evaluate(()=>AppConfig.layers.find(l=>l.id===3).visible),false)
 const hidden=await state(s)
 await verifyViews(s,before,await shot(s),col,'hide')
 unchanged(hidden,await state(s),'layer hidden')
 await tapLayer(s,'.visibility[data-id="3"]')
 await verifyViews(s,before,after,col,'show')
 if (mobile) await press('#left_mobile_menu_button')
 await press('#tools_container .select')
 await tapLayer(s,'.layer_name[data-id="2"]')
 const chosen=await state(s)
 assert.equal(chosen.tool,'select')
 assert.equal(chosen.selected,2)
 await verifyViews(s,before,after,col,'select tool and image layer')
 unchanged(chosen,await state(s),'selected tool/layer')
 await press('#proof-pin')
 await press('#proof-cancel')
 await verifyViews(s,before,after,col,'cancel repin')
 await press('#proof-pin')
 await press('#proof-yes')
 await verifyViews(s,after,after,col,'repin')
 unchanged(chosen,await state(s),'repin')
 assert.deepEqual(s.errors,[])
 await s.context.close()
 const fresh=await visit(w)
 await openFile(fresh,project)
 assert.equal((await state(fresh)).selected,stable.selected)
 await verifyViews(fresh,before,after,col,'portable in fresh context')
 await paint(fresh,.70)
 await fresh.snap('continued')
 const changed=await shot(fresh)
 assert(changed!==after)
 await fresh.press('#proof-compare')
 await fresh.snap('continued-review')
 await pixels(fresh,null,before,changed,col,'continued editing')
 await fresh.press('[data-view=before]')
 await pixels(fresh,null,before,changed,240,'continued pinned')
 await fresh.press('#proof-back')
 assert.deepEqual(fresh.errors,[])
 await fresh.context.close()
 const plain=await visit(w,'input/product')
 await openFile(plain,ordinary)
 assert.equal((await state(plain)).selected,stable.selected)
 await pixels(plain,await shot(plain),before,after,0,'unmodified miniPaint reopened ordinary JSON')
 assert.deepEqual(plain.errors,[])
 await plain.context.close()
 console.log('PASS',w)
}
module.exports={openFile,paint,download,nativeSave,readPNG,pixels,state,shot,unchanged}
if(require.main===module)run(async({visit,fixtures})=>{
 const widths=process.argv.length>2?process.argv.slice(2).map(Number):[1440,390,320]
 for (const width of widths){
 try{await exercise(visit,fixtures,width)}catch(e){console.error('FAILED',width,e);process.exitCode=1}
 }
}).catch(e=>{console.error(e);process.exitCode=1})
