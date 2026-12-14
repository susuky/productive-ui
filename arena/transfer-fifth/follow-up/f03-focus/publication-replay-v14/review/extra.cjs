const {add,run,close,eq,fs}=require('./base.cjs')
add('blank',async({t,fresh,save,enter,hist,fixture,stat,same,check,shot,target,K})=>{
 let z=await fresh(),a=await enter(fixture,'tile');let undo=await hist();same('blank restored',undo.doc,z.doc)
 await shot('blank');await save('blank',false);await save('blank-as');same('blank download titles',t.downloads.map(x=>x.name),[z.title,z.title])
 let redo=await hist(true);same('redo after blank save',redo.doc,a.doc);same('redo title',redo.title,fixture);await save('open-again')
})
add('fastMenu',async({t,act,fixture,music,stat,shot,p,fresh,S,log,settle,same,check})=>{
 await fresh(fixture,'tile')
 for(let i=0;i<4;i++){
 let x=await S('#main_button #MenuButton').evaluate(e=>[e.opened,e.closed,e.getAttribute('opened')]);await act('#main_button');await settle();let y=await S('#main_button #MenuButton').evaluate(e=>[e.opened,e.closed,e.getAttribute('opened')])
 let visible=await S('#tool_open').isVisible();log('opening menu',x,y,visible);same('rapid reopen '+i,visible,true)
 if(!visible){await shot('transient-'+i);await act('#main_button')}
 let [ch]=await Promise.all([p().waitForEvent('filechooser'),act('#tool_open')]);let file=i%2?fixture:music;await ch.setFiles(file);await S('#svgcontent #'+(i%2?'tile':'pad')).waitFor();await settle();let st=await stat('loaded '+file);same('opened '+i,st.title,file)
 }
})
add('allReadback',async({t,w,fresh,target,K,stat,check,same,save,shot})=>{
 for(const method of ['unitsPaste','unitsType','unitsInsert']){
 let root=(process.env.REPLAY||'')+(method==='unitsType'?'phaseC':'phaseB')
 const test=JSON.parse(fs.readFileSync(root+'/'+w+'/'+method+'/record.json'))
 for(let item of test.expected){let file=test.downloads.find(d=>d.file.endsWith('/'+item.tag+'.svg')).file
 let a=await fresh(file,'tile'),vi=['x','y','width','height'].indexOf(item.attr),tile=a.shape.tile.bbox
 check(method+' reopened '+item.token,close(tile[vi],item.expected,.011),tile[vi],item.expected)
 await target('tile',false,{x:6,y:6});await K('ArrowRight');let after=await stat('continued '+item.token);check('continued '+item.token,close(after.shape.tile.bbox[0],tile[0]+1),after.shape.tile.bbox,tile)
 }
 }
})
run()
