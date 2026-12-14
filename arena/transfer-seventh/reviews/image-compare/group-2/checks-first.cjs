const {launch,client,draft,sample,aliases,sizes}=require('./common-first.cjs')
async function session(browser,origin,a,s,run=process.env.RUN||'checks'){
 const root=run+'/'+a+'/'+s
 let t,part,stage,regular,portable
 async function beginProduct(product,phase){part=phase;t=await client(browser,origin,product,s,root,phase)}
 async function step(id,act){
  stage=id;t.log('step',{id,act})
 }
 const shot=name=>t.snap(stage+'-'+name)
 const hit=x=>t.press(t.ui[x]||x)
 async function mode(m){await hit(t.ui.mode(m));await shot(m)}
 async function inspect(tag,addSplit=false){
  await t.compareIf();await t.wait(100);await shot(tag+'-initial')
  for(let name of ['before','after','split']){await hit(t.ui.mode(name));await shot(tag+'-'+name)}
  if(addSplit)await t.download(stage+'-'+tag,t.ui.split)
 }
 async function side(open){
  if(t.touch){
   let active=await t.loc('.sidebar_right.active').count()
   if(!!active!==open){await t.press('#mobile_menu_button');await t.wait(280)}
  }
 }
 async function layers(action,name){
  await side(true)
  const eye=t.loc('.item.active button.visibility').first()
  if(action){
   let r=await eye.boundingBox();t.log('active layer',{button:r,title:await eye.getAttribute('title')})
   await t.press(eye);await t.wait(100)
  }
  await shot(name+'-layers');await side(false);await shot(name)
 }
 async function native(name,json=false){
  await t.menu('File',json?'Save As':'Export');await t.wait(250)
  const ok=t.loc('[data-id=popup_ok]:visible').last()
  await ok.waitFor({state:'visible'});await shot(name+'-dialog')
  t.log('native dialog',{checked:await t.p.evaluate(()=>[...document.querySelectorAll('#popups input:checked,#popups select')].map(x=>[x.name,x.value])),ok:await ok.boundingBox()})
  let d=await t.download(stage+'-'+name,ok);await t.wait(130);return d
 }
 async function edit(label){
  await t.menu('Edit');await t.press(t.p.locator('[role="menuitem"]:visible').filter({hasText:new RegExp('^\\s*'+label+'\\b')}).first())
  await t.wait(120)
 }
 async function compareDrag(f,name){
  await t.divide(f,stage+'-'+name+'-mid');await shot(name+'-end')
 }
 try{
  await beginProduct(a,'draft')
  await step('M01','File > Open > Open File, harbor-draft.json in separate context')
  await t.open(draft);await t.settle();await layers(false,'draft');await layers(true,'draft-off');await layers(true,'draft-on');await t.close()
  await beginProduct(a,'sender')
  await step('M01','File > Open > Open File, harbor.png')
  await t.open(sample);await t.settle();await layers(false,'image');await t.brush();await shot('brush')
  await step('M02','draw on original picture at 20%, pin once, draw again at 70%')
  await t.draw(.20);await shot('first')
  await native('first')
  await hit('pin');await t.backIf();await t.settle();await shot('pinned')
  await t.draw(.70);await shot('second');await inspect('paint',true)
  await step('M03','Edit > Undo then compare, Edit > Redo then compare')
  await t.backIf();await edit('Undo');await shot('undo-edit');await inspect('undo',true)
  await t.backIf();await edit('Redo');await shot('redo-edit');await inspect('redo',true)
  await step('M04','Hide active brush layer, compare, show it, compare')
  await t.backIf();await layers(true,'hidden');await inspect('hidden',true)
  await t.backIf();await layers(true,'shown');await inspect('shown',true)
  await step('M05','drag from center to 1/3 and to 2/3 with intermediate held frame')
  await compareDrag(1/3,'left');await t.download('M05-left',t.ui.split)
  await compareDrag(2/3,'right');await t.download('M05-right',t.ui.split)
  await step('M06','full Before then After, leave comparison, draw at 39%')
  await mode('before');await mode('after');await t.backIf();await shot('resume')
  await t.draw(.39);await shot('third');await native('third')
  await step('M07','compare > replace before > confirm > edit > fourth stroke at 84%')
  await t.compareIf();await shot('old-pin');await hit('replace');await shot('confirm')
  await t.press('button[value=replace]:visible, #proof-yes:visible')
  await t.backIf();await t.settle();await shot('replacement');await t.draw(.84);await shot('fourth');await inspect('new-pin')
  await step('M08','export comparison at 30%, 63%')
  await compareDrag(.30,'a');await t.download('M08-a',t.ui.split)
  await compareDrag(.63,'b');await t.download('M08-b',t.ui.split)
  await step('M09','File > Export PNG, all')
  await t.backIf();await shot('edit');await native('current')
  await step('M10','File > Save As JSON')
  regular=await native('editable',true)
  await step('M11','reopen comparison, choose 37%, save the portable file and close sender')
  await t.compareIf();await hit(t.ui.mode('split'));await compareDrag(.37,'sent')
  await t.download('M11-sent',t.ui.split);portable=await t.download('M11-portable',t.ui.project)
  await t.close()
  await beginProduct('original/product','ordinary')
  await step('M10','fresh supplied miniPaint, file chooser for native JSON, hide and show brush, draw at 55%')
  await t.open(regular);await t.settle();await layers(false,'native')
  await native('native-full');await layers(true,'off');await native('native-off')
  await layers(true,'on');await t.brush();await t.draw(.55);await shot('ordinary-edit');await native('native-next');await native('native-json',true)
  await t.close()
  await beginProduct(a,'receiver')
  await step('M11','fresh browser, received single portable file via picker')
  await t.open(portable,true);await t.settle();await t.compareIf();await t.settle();await shot('received')
  await t.download('M11-received',t.ui.split);await inspect('received')
  await t.backIf();await layers(false,'editable');await native('restored')
  await step('M12','draw at 55%, compare and download, undo, redo, draw again at 30%')
  await t.brush();await t.draw(.55);await shot('next');await inspect('next',true)
  await t.backIf();await native('current');await native('next-json',true)
  await edit('Undo');await shot('undo');await inspect('undo',true)
  await t.backIf();await edit('Redo');await shot('redo');await inspect('redo',true)
  await t.backIf();await t.draw(.30);await shot('continued');await inspect('continued',true)
  await t.backIf();await native('final');await native('final-json',true)
  if(!t.touch){
   await step('keys','desktop keyboard from focused controls')
   await t.compareIf();await hit(t.ui.mode('split'));await shot('start')
   for(let i=0;i<12;i++){
    const slider=await t.p.evaluate(()=>document.activeElement.getAttribute('role')==='slider')
    if(slider)break
    await t.key('Tab')
   }
   await shot('focus');await t.key('ArrowRight');await shot('right');await t.key('ArrowLeft');await shot('left');await t.key('Escape');await shot('escape')
   await t.backIf();await t.key('Control+z');await shot('undo');await t.key('Control+y');await shot('redo')
  }
  console.log(a,s,'COMPLETE')
 }catch(e){console.log(a,s,part,stage,e.message.slice(0,680));if(t&&!t.p.isClosed()){t.log('exception',{stage,error:e.message});await t.snap(stage+'-blocked')}}
 finally{if(t&&!t.p.isClosed())await t.close()}
}
launch(async(b,o)=>{for(let a of (process.env.A?.split(',')||aliases)){
 const runs=process.env.S?.split(',')||sizes
 await Promise.all(runs.map(s=>session(b,o,a,s)))
}})
