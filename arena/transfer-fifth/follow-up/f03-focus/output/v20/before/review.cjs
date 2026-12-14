const {launch,screens,editor,openEditorPage,selection}=require('../../../replay-support/editor.cjs');
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const S=process.env.UPSTREAM?'../../../../../../../../arena/transfer-fifth/inputs/svg-palettes/app/dist/editor':'../../../reviewed-v19/site'
const round=process.env.RUN||'final'
const suite={}, pending=[]
function test(name,run){suite[name]=run}
async function run(browser,size,scenario) {
  const [w,h]=size, mobile=w<600, key=round+'-'+scenario+'-'+w, errors=[],events=[],contexts=[],trace='traces/'+key+'.json', downloads=[]
  const rec={key,scenario,w,h,S,errors,events,downloads}
  function record(...arr){events.push(arr)}
  const check=(cond,msg,...details)=>{if(!cond){record('MISMATCH',msg,...details);console.log(key,'MISMATCH',msg,...details)}}
  function close(){fs.writeFileSync(trace,JSON.stringify(rec,null,1)+'\n')}
  let next=0
  async function env(file='study.svg',first='sheet',prior=null) {
    let z=prior?await openEditorPage(prior):await editor(browser,S,size,errors)
    let {page:p,act,open,save,settle}=z,ctx=p.context(),cdp=await ctx.newCDPSession(p), k=p.keyboard
    if(!prior)contexts.push(ctx)
    p.setDefaultTimeout(6500)
    const $=s=>p.locator(s), a=async(s,opt)=>{record('act',s,opt);await act(s,opt)},hit=async(id,shift=false)=>a('#svgcontent #'+id,{...(shift?{modifiers:['Shift']}:{}),...(['stair','words'].includes(id)?{position:{x:6,y:10}}:{})})
    const press=async key=>{record('key',key);await k.press(key)},type=async t=>{record('keys',t);await k.type(t)}
    const snap=async label=>{
      const s=await p.evaluate(()=>{
        const c=window.svgEditor.svgCanvas, u=c.undoMgr, svg=document.querySelector('#svgcontent'), s=q=>document.querySelector(q), t=s('#text'), fields={}
        for(let i of ['selected_x','selected_y','rect_width','rect_height','rect_rx','angle','elem_id','elem_class','opacity']){
          let el=s('#'+i)
          if(el?.getBoundingClientRect().width)fields[i]=el.value
        }
        const els={}
        for(let e of svg.querySelectorAll('g,rect,circle,ellipse,line,path,text,tspan')){
          const v=getComputedStyle(e),b=e.getBBox()
          els[e.id||e.tagName]={...Object.fromEntries([...e.attributes].filter(a=>!['id','style'].includes(a.name)).map(a=>[a.name,a.value])),str:e.tagName==='tspan'||e.tagName==='text'?e.textContent:undefined,fg:v.fill,outline:v.stroke,b:[b.x,b.y,b.width,b.height]}
        }
        return {history:[u.getUndoStackSize(),u.getRedoStackSize(),u.getNextUndoCommandText()], focus:document.activeElement.id,mode:c.getMode(),txt:[t.value,t.selectionStart,t.selectionEnd],sel:c.getSelectedElements().filter(Boolean).map(e=>e.id).sort(),title:s('#title_panel')?.innerText,layers:[...svg.querySelectorAll('title')].map(e=>e.textContent),size:[svg.getAttribute('width'),svg.getAttribute('height')], palette:[s('#palette-list')?.value,[...document.querySelectorAll('#palette-list option')].map(e=>e.value),[...document.querySelectorAll('#palette-swatches button')].map(e=>e.dataset.color).slice(0,5)],fields,els}
      })
      record('state',label,s);return s
    }
    const menu=async()=>{await $('#tool_open').waitFor({state:'hidden'});await a('#main_button');await $('#tool_open').waitFor({state:'visible'})}
    const saveAs=async(label,action='#tool_save_as')=>{let f='native/'+key+'-'+label+'.svg';const before=await snap(label+'.before');await menu();let [download]=await Promise.all([p.waitForEvent('download'),a(action)]);await download.saveAs(f);await settle();let suggested=download.suggestedFilename();downloads.push({f,suggested,action,label});record('download',f,suggested);await snap(label+'.after');return f}
    const load=async(f,id)=>{record('open',f,id);await menu();const [fc]=await Promise.all([p.waitForEvent('filechooser'),a('#tool_open')]);await fc.setFiles(path.resolve(f));await $('#svgcontent #'+id).waitFor();await settle();await snap('open:'+f)}
    const undo=async(label='undo')=>{await a('#tool_undo');return snap(label)},redo=async(label='redo')=>{await a('#tool_redo');return snap(label)}
    const set=async(sel,value,how='type')=>{await a(sel);await press('Control+a');if(how==='type')await type(value);else if(how==='paste'){await p.bringToFront();await type(value);await press('Control+a');await press('Control+c');await press('Backspace');await press('Control+v');check((await $(sel).inputValue())===value,'paste',value,await $(sel).inputValue())}else {record('insertText',value);await k.insertText(value)}}
    const edit=async(field,value,commit='Enter',how='type')=>{await set('#'+field+' input',value,how);if(commit==='away')await hit('kite');else if(commit.endsWith('Button'))await a('#'+field+' #'+commit);else await press(commit);return snap(field+':'+value+':'+commit)}
    const ime=async(composing,end)=>{record('preedit',composing,end);for(let text of composing)await cdp.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length});if(end)await cdp.send('Input.insertText',{text:end});else await cdp.send('Input.imeSetComposition',{text:'',selectionStart:0,selectionEnd:0})}
    const point=async(x,y)=>{let r=await $('#svgcontent').boundingBox();return [r.x+x,r.y+y]}
    const tap=async(x,y)=>{let pos=await point(x,y);record('tap',pos);if(mobile)await p.touchscreen.tap(...pos);else await p.mouse.click(...pos)}
    const drag=async(x,y,X,Y)=>{record('drag',x,y,X,Y);if(!mobile){await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(X,Y,{steps:9});await p.mouse.up()}else{
      const send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1,radiusX:2,radiusY:2}]})
      await send('touchStart',x,y);for(let j=1;j<=9;j++)await send('touchMove',x+(X-x)*j/9,y+(Y-y)*j/9);await send('touchEnd')
    }await settle()}
    const move=async(x,y,X,Y)=>drag(...await point(x,y),...await point(X,Y))
    const text=async(id)=>{await a('#tool_text');await hit(id);let state=await snap('edit:'+id);check(state.focus==='text','text-focus',id,state.focus,state.sel);return state}
    record('context',++next,!!prior,await p.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,navigator.language,navigator.maxTouchPoints]),z.storagePrompt)
    if(file)await load(file,first)
    return {menu,p,k,ctx,$,a,press,type,hit,snap,saveAs,load,undo,redo,set,edit,ime,point,tap,drag,move,text,settle}
  }
  console.log(key,'start')
  try{await suite[scenario]({w,h,mobile,env,record,check,key});rec.finished=true}
  catch(e){rec.driver=e.stack;for(let ctx of contexts){let pp=ctx.pages().at(-1);if(pp){try{await pp.screenshot({path:'traces/'+key+'.png'});record('driverbody',await pp.locator('body').innerText())}catch{}}}console.log(key,'driver',e.message.slice(0,340))}
  finally{for(const c of contexts)await c.close();close();console.log(key,'end',errors.length,'errors',downloads.length,'downloads')}
}
async function main(){
  fs.mkdirSync('native',{recursive:true});fs.mkdirSync('traces',{recursive:true})
  let browser=await launch()
  try{
    const list=process.argv.slice(2)
    let cases=(list.length?list:Object.keys(suite)).flatMap(n=>screens.filter(s=>!process.env.W||process.env.W.split(',').includes(String(s[0]))).map(s=>[s,n]))
    await Promise.all(Array.from({length:Number(process.env.JOBS||3)},async()=>{while(cases.length)await run(browser,...cases.shift())}))
  }finally{await browser.close()}
}


test('text',async({env,check})=>{
  const e=await env(), {a,hit,text,ime,snap,press,type,saveAs,undo,redo}=e
  const expectText=async (id,val,label)=>{let s=await snap(label);check(s.els[id]?.str===val,label,val,s.els[id]?.str,s.focus,s.txt)}
  await text('simple');await press('End');await type('AB');await press('ArrowLeft');await type('f');await expectText('simple','SodaAfB','quick')
  await press('End');await ime(['ㄊ','ㄊㄤ'],'糖');await expectText('simple','SodaAfB糖','commit1');await ime(['ㄑ','ㄑㄧ'],null);await expectText('simple','SodaAfB糖','cancel');await ime(['ㄧ','ㄧㄢ'],'鹽');await expectText('simple','SodaAfB糖鹽','commit2')
  for(let [key,suf] of [['Control+z','糖'],['Control+y','糖鹽'],['Control+z','糖'],['Control+Shift+z','糖鹽'],['Control+z','糖'],['Control+z',''],['Control+y','糖'],['Control+y','糖鹽']]){await press(key);await expectText('simple','SodaAfB'+suf,key)}
  await type('Q');await expectText('simple','SodaAfB糖鹽Q','immediate-after-redo');await press('Control+z');await type('W');await expectText('simple','SodaAfB糖鹽W','immediate-after-undo')
  await a('#tool_select');await undo('toolbar-undo');await expectText('simple','SodaAfB糖鹽','tool-step')
  await text('simple');await press('Control+y');await type('7');await expectText('simple','SodaAfB糖鹽W7','re-enter redo continue')
  await a('#tool_select');await press('Control+z');await expectText('simple','SodaAfB糖鹽W','canvas-undo');await press('Control+Shift+z');await expectText('simple','SodaAfB糖鹽W7','canvas-redo')
  await undo();await redo();let f=await saveAs('existing','#tool_save')
  const r=await env(f);await r.text('simple');await r.press('End');await r.ime(['ㄇ','ㄇㄧ'],'米');await r.press('Control+z');await r.press('Control+Shift+z');await r.type('!');let after=await r.snap('fresh');check(after.els.simple.str==='SodaAfB糖鹽W7米!','fresh',after.els.simple.str)
  await r.a('#tool_select');await r.a('#tool_text');await r.tap(10,68);let blank=await r.snap('new')
  await r.type('Tr');await r.ime(['ㄧ','ㄧㄝ'],null);await r.ime(['ㄨ','ㄨㄥ'],'翁');await r.ime(['ㄊ','ㄊㄧ'],'題');let t=await r.snap('new-input'),id=t.sel[0]
  check(t.els[id]?.str==='Tr翁題','new commit',id,t.els[id]?.str)
  await r.press('Control+z');await r.type('M');let continued=await r.snap('new-continued');check(continued.els[id]?.str==='Tr翁M','new-continued',continued.els[id]?.str)
  await r.a('#tool_select');let f2=await r.saveAs('new');let o=await env(f2);await o.text(id);await o.press('End');await o.type('L');await o.snap('new-reopen-again')
})
test('multiword',async({env,check})=>{
  let e=await env(),f=await e.saveAs('original');let r=await env(f)
  for(let [id,child,val] of [['words','one','IceTea'],['stair','stair','Mint'],['logo','letter','Nest!']]){
    let t=await r.text(child)
    for(let key of ['Home','ArrowRight','End','ArrowLeft','End'])await r.press(key)
    let q=await r.snap('nav:'+id)
    for(let el of id==='words'?['words','one','two']:id==='logo'?['logo','letter','end','dot']:['stair'])check(JSON.stringify(t.els[el])===JSON.stringify(q.els[el]),'navigation changed '+el)
    check(t.history[0]===q.history[0],'nav-history',id)
    await r.ime(['ㄨ','ㄨㄞ'],'外');let added=await r.snap('edit-word:'+id);check(added.els[id]?.str===val+'外','multi commit '+id,added.els[id]?.str)
    await r.press('Control+z');let s=await r.snap('undo:'+id)
    for(let el of id==='words'?['words','one','two']:id==='logo'?['logo','letter','end','dot']:['stair'])check(JSON.stringify(t.els[el])===JSON.stringify(s.els[el]),'undo changed '+el)
    await r.press('Control+Shift+z');await r.type('z');let again=await r.snap('again:'+id);check(again.els[id]?.str===val+'外z','again '+id,again.els[id]?.str)
    await r.press('Control+z');await r.press('Control+z');await r.a('#tool_select');await r.text(child);await r.press('Control+y');await r.type('F');let latest=await r.snap('reentry:'+id);check(latest.els[id]?.str===val+'外F','reentry '+id,latest.els[id]?.str)
    await r.a('#tool_select')
  }
  const g=await r.saveAs('changed','#tool_save');let o=await env(g);await o.text('words');await o.press('End');await o.type('V');await o.snap('continued')
})


const factor={px:1,mm:96/25.4,cm:96/2.54,in:96,pt:96/72,pc:16}
const fields={x:'selected_x',y:'selected_y',width:'rect_width',height:'rect_height',rx:'rect_rx'}
function toPx(attr,value,base='px'){
  let u=String(value).match(/[a-z%]+$/)?.[0]||base
  return parseFloat(value)*(u==='%'?(['y','height'].includes(attr)?192:212)/100:factor[u])
}
async function geometry({env,check,record,w},base,cases){
  const r=await env()
  if(base!=='px'){
    await r.menu();await r.a('#tool_editor_prefs');await r.a('#base_unit');await r.press('Home');for(let n=0;n<['px','cm','mm','in','pt','pc'].indexOf(base);n++)await r.press('ArrowDown');await r.press('Enter')
    let v=await r.$('#base_unit').inputValue();record('prefs',v);check(v===base,'base',v)
    await r.a('#tool_prefs_save');await r.settle()
  }
  let n=0
  for(const [attr,val,commit='Enter',method='type',delta=0,special=''] of cases){
    let initial=await r.snap('pre');if(!initial.sel.includes('sheet'))await r.hit('sheet')
    let field=fields[attr],before=await r.snap('focused:'+field),old=before.els.sheet[attr], expected=special==='same'?Number(old):toPx(attr,val,base)+delta
    const changed=await r.edit(field,val,commit,method)
    const live=changed.els.sheet[attr],compare=(tag,val,exp)=>check(Math.abs(Number(val)-exp)<0.00001,tag+' '+base+' '+attr+' '+val+' '+commit,exp)
    record('expect',attr,val,base,commit,expected,changed.fields[field])
    compare('live',live,expected)
    if(attr==='rx'&&special!=='same')compare('ry',changed.els.sheet.ry,expected)
    let h=changed.history[0]-before.history[0]
    check(h===(special==='same'?0:1),'history '+attr+' '+val,h)
    if(h>0){let u=await r.undo();compare('undo',u.els.sheet[attr],Number(old));let d=await r.redo();compare('redo',d.els.sheet[attr],expected)}
    if(special==='save'||special==='zero'||special==='same-save'){let label=base+'-'+attr+'-'+n;let file=await r.saveAs(label,n%2?'#tool_save_as':'#tool_save');record('expected-native',file,attr,expected)
      const o=await env(file,'kite');let state=await o.snap('new:'+label);check(Math.abs(Number(state.els.sheet[attr])-expected)<=0.005001,'reopen '+label,state.els.sheet[attr],expected);await o.hit('kite');await o.press('ArrowDown');await o.snap('fresh-continued');await o.ctx.close()}
    n++
  }
}
test('radius',p=>geometry(p,'px',[
 ['rx','4.585','Enter'],['rx','7.93px','Tab','paste'],['rx','2.624mm','away','type',0,'save'],['rx','.182cm','ArrowUp','type',1,'save'],['rx','.089in','downButton','insert',-1],['rx','4.65pt','upButton','type',1],['rx','.717pc','ArrowDown','paste',-1],['rx','6.22%','Enter','type',0,'save'],['rx','.346','ArrowDown','type',0,'save'],['rx','999.54','upButton','type',0,'save']
]))
test('prefer',p=>geometry(p,'mm',[
 ['rx','2.405','Enter','type',0,'save'],['rx','5.23px','Tab','type',0,'save'],['rx','1.75mm','ArrowUp','type',96/25.4,'save'],['rx','0.291cm','downButton','type',-96/25.4,'save'],['width','17.568','away','type',0,'save'],['y','5.27mm','ArrowDown','type',-96/25.4,'save']
]))
test('units',p=>geometry(p,'px',[
 ['x','-5.231','ArrowDown','type',-1],['x','-7.68px','upButton','type',1,'save'],['x','7.49mm','Tab','paste',0,'save'],['y','5.83%','away','type',0,'save'],['height','.517in','Enter','insert',0,'save'],['width','2.102cm','ArrowDown','type',-1,'save'],['width','41.63pt','upButton','paste',1,'save'],['height','3.3pc','downButton','type',-1,'save'],['width','16.563','Escape','type',0,'same'],['width','-4.23','Enter','type',0,'same'],['height','-2.1mm','Tab','type',0,'same'],['width','.427','ArrowDown','type',0,'save'],['width','0','Tab','type',0,'zero']
]))


const name='Sage 427', newName='Cypress 41', color='#3A8AA9',other='#B53AA5',alt='#C57B4F'
const showPalette=e=>e.a('#palette-toggle'), choose=(e,c=color)=>e.a('#palette-swatches [data-color="'+c+'"]')
async function make(e){
  await showPalette(e);await e.a('#palette-new');await e.set('#palette-name',name);await e.set('[aria-label="Hex color 1"]',color);await e.a('#palette-add');await e.set('[aria-label="Hex color 2"]',other);await e.a('#palette-save');return e.snap('created')
}
test('palette',async({env,key,record,check})=>{
  const r=await env()
  const snapshots=[]
  const mark=async label=>{const s=await r.snap(label);snapshots.push(s);return s}
  const compare=(s,expected,label)=>{
    check(JSON.stringify(s.palette)===JSON.stringify(expected.palette),label+' palette',s.palette,expected.palette)
    check(s.els.sheet.fg===expected.els.sheet.fg&&s.els.sheet.x===expected.els.sheet.x,label+' document',s.els.sheet.fg,s.els.sheet.x)
  }
  await showPalette(r);await mark('initial');await showPalette(r)
  await make(r);await mark('create');await r.hit('sheet');await choose(r);await mark('apply')
  await r.a('#palette-edit');await r.set('#palette-name',newName);await r.a('#palette-save');await mark('rename')
  await r.hit('sheet');await r.press('ArrowRight');await mark('move')
  await r.a('#palette-edit');await r.set('[aria-label="Hex color 2"]',alt);await r.a('#palette-save');await mark('alter')
  await r.a('#palette-edit');await r.a('[aria-label="Move color 2 up"]');await r.a('#palette-save');await mark('sort')
  let pres=await r.snap('before-noop');await r.a('#palette-edit');await r.a('#palette-save');let post=await r.snap('after-noop');check(pres.history[0]===post.history[0],'noop')
  let [d]=await Promise.all([r.p.waitForEvent('download'),r.a('#palette-export')]);let file='native/'+key+'-export.json';await d.saveAs(file);record('export',file,d.suggestedFilename())
  await r.a('#palette-edit');await r.a('[aria-label="Remove color 1"]');await r.a('#palette-save');await mark('remove')
  await r.a('#palette-edit');r.p.once('dialog',async d=>{record('dialog',d.message());await d.accept()});await r.a('#palette-delete');record('delete-form',await r.$('body').innerText());if(await r.$('#palette-dialog').isVisible())await r.a('#palette-delete');await mark('delete')
  const importer=async (e)=>{let [chooser]=await Promise.all([e.p.waitForEvent('filechooser'),e.a('#palette-import')]);await chooser.setFiles(path.resolve(file));await e.settle();record('post-import',await e.$('body').innerText())}
  await importer(r);await mark('import');await importer(r);let duplicate=await mark('duplicate')
  for(let i=snapshots.length-2;i>=0;i--){const u=await r.undo('undo '+i);compare(u,snapshots[i],'undo '+i)}
  for(let i=1;i<snapshots.length;i++){const d=await r.redo('redo '+i);compare(d,snapshots[i],'redo '+i)}
  await r.saveAs('interleaved','#tool_save')
  const same=await env(null,'sheet',r.ctx);if(!await same.$('#palette-dock').isVisible())await showPalette(same)
  let pers=await same.snap('persistent');check(JSON.stringify(pers.palette)===JSON.stringify(duplicate.palette),'same profile',pers.palette,duplicate.palette)
  let o=await env();await showPalette(o);await importer(o);let imported=await o.snap('fresh-import');await o.hit('kite');await choose(o,alt);let f=await o.saveAs('applied');let n=await env(f);await n.hit('kite');await n.press('ArrowRight');await n.snap('fresh-edited')
})
test('pick',async({env,check,record})=>{
  let r=await env()
  await make(r)
  await r.hit('letter');let before=await r.snap('single');await choose(r);let one=await r.snap('single-applied')
  const txt=['letter','end','dot']
  const expect=(s,list,color,stage)=>{for(let id of list)check(s.els[id]?.fg===color,stage,id,s.els[id]?.fg,color);for(let id of txt)check(s.els[id]?.outline===before.els[id]?.outline,'stroke '+stage,id)}
  const cold='rgb(58, 138, 169)',pink='rgb(181, 58, 165)'
  expect(one,txt,cold,'single');let u=await r.undo();for(let id of txt)expect(u,[id],before.els[id].fg,'restored')
  await r.redo();await r.undo()
  for(let shift of [false,true]){
    await r.hit('sheet')
    if(!shift)await r.a('#palette-multi')
    for(let [target,expected] of [['wing',['bird','sheet']],['letter',['bird','logo','sheet']],['kite',['bird','kite','logo','sheet']],['eye',['kite','logo','sheet']],['end',['kite','sheet']],['kite',['sheet']],['letter',['logo','sheet']],['wing',['bird','logo','sheet']],['kite',['bird','kite','logo','sheet']]]){
      await r.hit(target,shift);let s=await r.snap('pick '+shift+' '+target);check(s.sel.join()===expected.join(),'selection '+shift+' '+target,s.sel,expected)
      if(expected.join()==='kite,sheet'){await choose(r,other);let excluded=await r.snap('excluded');expect(excluded,['kite','sheet'],pink,'limited');for(let id of ['wing','eye',...txt])expect(excluded,[id],before.els[id].fg,'excluded')}
    }
    await choose(r);let applied=await r.snap('selected-all-'+shift)
    expect(applied,['wing','eye','sheet','kite',...txt],cold,'all '+shift)
    let undo=await r.undo();for(let id of ['wing','eye',...txt])expect(undo,[id],before.els[id].fg,'undo '+shift)
    let redone=await r.redo();expect(redone,['wing','eye','sheet','kite',...txt],cold,'redo '+shift)
    if(!shift){if(await r.$('#palette-multi').getAttribute('aria-pressed')==='true')await r.a('#palette-multi');await r.undo();await r.undo()}
  }
  let f=await r.saveAs('mix');let o=await env(f);let s=await o.snap('fresh');expect(s,['wing','eye','sheet','kite',...txt],cold,'reopen');await o.hit('letter');await o.press('ArrowDown');await o.snap('post-move');await o.saveAs('continued','#tool_save')
})


test('docs',async({env,check,record})=>{
  const e=await env(null)
  await e.snap('blank')
  await e.load('study.svg','sheet')
  await e.undo('go-blank');await e.saveAs('blank')
  let a=await e.redo('restore-A');await e.saveAs('A','#tool_save')
  await e.hit('sheet');await e.press('ArrowRight');let edited=await e.snap('edited-A')
  await e.menu()
  let [cancel]=await Promise.all([e.p.waitForEvent('filechooser'),e.a('#tool_open')]);await cancel.setFiles([]);await e.settle();let canceled=await e.snap('cancel')
  check(edited.els.sheet.x===canceled.els.sheet.x&&edited.history[0]===canceled.history[0],'cancelled open')
  await e.load('guest.svg','cup');await e.saveAs('B')
  const back=await e.undo('back-A')
  check(edited.els.sheet.x===back.els.sheet?.x&&edited.title===back.title&&back.layers[0]==='Paper','back',back.title,edited.title)
  let file=await e.saveAs('back-A','#tool_save')
  let next=await e.redo('redo-B');check(next.layers[0]==='Second','forward')
  const g=await e.saveAs('forward-B','#tool_save')
  const r=await env(file);await r.hit('sheet');await r.press('ArrowRight');await r.saveAs('A-reopen')
  const b=await env(g,'cup');await b.hit('cup');await b.press('ArrowLeft');await b.saveAs('B-reopen')
})
test('toolbar',async({env,mobile,w,record,check})=>{
  const e=await env();await e.hit('sheet');await e.press('ArrowRight');await e.press('ArrowRight')
  if(mobile){
    const prior=await e.snap('swipe-start'),left=()=>e.$('#tools_top').evaluate(el=>el.scrollLeft)
    const start=await left();await e.drag(124,22,33,24);const end=await left();let after=await e.snap('swipe-end')
    record('scroll',start,end)
    check(end>start&&prior.history[0]===after.history[0]&&prior.els.sheet.x===after.els.sheet.x,'swipe',start,end)
    await e.drag(146,19,w-5,18)
  }
  await e.undo('pointer undo');await e.redo('pointer redo');await e.hit('sheet');await e.press('ArrowDown')
  let focus=async()=>e.p.evaluate(()=>document.activeElement.id)
  const tab=async(target,via='Tab')=>{let seq=[];for(let c=0;c<80;c++){let id=await focus();seq.push(id);if(id===target)break;await e.press(via)}record('tabs',seq);check(seq.at(-1)===target,'tab to '+target,seq.slice(-6))}
  await tab('tool_undo')
  for(let [id,k] of [['undo','Enter'],['undo','Space'],['redo','Space'],['redo','Enter']]){
    if(id==='redo'&&await focus()==='tool_undo')await tab('tool_redo')
    const prev=await e.snap(id+'-start');await e.press(k);const after=await e.snap(id+'-'+k)
    check(after.focus==='tool_'+id&&after.history[0]===prev.history[0]+(id==='redo'?1:-1),id+'-'+k,after.focus,prev.history,after.history)
  }
  await e.press('Escape');await e.snap('Escape');await e.hit('sheet');await e.press('ArrowLeft');await e.snap('canvas-continued');await e.saveAs('toolbar')
})
test('focus',async({env,check})=>{
  const r=await env();await r.hit('sheet')
  let dup=await r.edit('elem_id','kite','Enter');check(!!dup.els.sheet,'duplicate ID')
  let id=await r.edit('elem_id','tart','Tab');check(!!id.els.tart,'valid ID');await r.undo();await r.redo()
  await r.hit('tart');await r.edit('elem_class','summer','Enter');await r.undo();await r.redo()
  for(const [field,val,via] of [['selected_x','23.71','Tab'],['selected_y','17.122','Enter'],['elem_class','pumpkin','Tab'],['elem_id','tart2','Enter']]){
    await r.hit('tart');await r.edit(field,val,via);await r.hit('kite');const from=await r.snap('kite-select');await r.press('ArrowRight');const to=await r.snap('kite-move');check(Math.abs(to.els.kite.b[0]-from.els.kite.b[0]-1)<.00001,'arrow after '+field,from.focus,to.focus)
    await r.edit('selected_y',String(Number(to.els.kite.b[1])+1),'Enter')
  }
  const f=await r.saveAs('props');const o=await env(f,'tart2');await o.hit('tart2');await o.edit('angle','36.5','Tab');await o.undo();await o.redo();await o.saveAs('rotated','#tool_save')
})
test('motion',async({env,check})=>{
  const r=await env()
  for(let id of ['stair','one']){
    const parent=id==='one'?'words':'stair'
    for(let how of ['key','drag','field']){
      await r.hit(id)
      let b=await r.snap(id+'-'+how+'-prior'), t=b.els[parent]
      if(how==='key')await r.press('ArrowRight')
      else if(how==='drag'){
        const box=await r.$('#svgcontent #'+id).boundingBox()
        await r.drag(box.x+6,box.y+9,box.x+23,box.y+21)
      }else await r.edit('selected_y','150.75','Tab')
      let s=await r.snap(id+'-'+how+'-changed'), q=s.els[parent]
      check(s.history[0]===b.history[0]+1,'motion '+parent+' '+how,b.history,s.history)
      if(parent==='stair')for(let attr of ['x','y']){
        const old=t[attr].split(/[ ,]+/).map(Number), values=q[attr].split(/[ ,]+/).map(Number)
        check(values.length===old.length&&values.every((v,i)=>Math.abs(v-old[i]-values[0]+old[0])<.00001),'spacing '+attr+' '+how,q[attr])
      }
      const prev=await r.undo('undo-'+id+'-'+how);check(JSON.stringify(prev.els[parent])===JSON.stringify(t),'undo '+id+' '+how);const next=await r.redo('redo-'+id+'-'+how);check(JSON.stringify(next.els[parent])===JSON.stringify(q),'redo '+id+' '+how)
    }
  }
  const f=await r.saveAs('moved');const o=await env(f);await o.hit('stair');await o.press('ArrowDown');await o.snap('reopened');await o.saveAs('continued','#tool_save')
})


test('draw',async({env,check,record})=>{
 let e=await env();await e.a('#tools_rect');await e.move(151,67,196,103);let rect=await e.snap('draw rect')
 await e.a('#tool_select');await e.a('#tool_line');await e.move(75,64,132,70);let line=await e.snap('draw line')
 check(rect.history[0]===2&&line.history[0]===3,'draw',rect.history,line.history)
 await e.a('#tool_select');await e.hit('sheet');await e.hit('kite',true);await e.snap('select two');await e.a('#tool_group_elements');let grouped=await e.snap('grouped');await e.press('ArrowRight');await e.undo();await e.redo();await e.hit('sheet');await e.a('#tool_ungroup');await e.snap('ungroup');await e.undo();await e.redo()
 let file=await e.saveAs('shapes')
 let n=await env(file);await n.a('se-text#sidepanel_handle');n.p.on('dialog', async d=>{record('prompt',d.type(),d.message());await d.accept('Sprig')});await n.a('#layer_new');await n.settle();record('layer open',await n.p.locator('body').ariaSnapshot());
 if(!(await n.snap('prompt')).layers.includes('Sprig')){await n.press('Control+a');await n.type('Sprig');await n.press('Enter');await n.settle()}
 let s=await n.snap('new layer')
 if(!s.layers.includes('Sprig')){record('layer input',await n.p.evaluate(()=>[document.activeElement.id,document.body.innerText]));await n.a('#dialog_ok');s=await n.snap('dialog OK')}
 check(s.layers.includes('Sprig'),'layer add',s.layers)
 await n.a('se-text#sidepanel_handle');await n.a('#tool_line');await n.move(8,10,87,9);await n.snap('new-layer-line');await n.undo();await n.redo();let f=await n.saveAs('layers','#tool_save')
 let u=await env(f);await u.a('#tools_rect');await u.move(82,87,146,101);await u.snap('new shape after reopening')
})
test('meta',async({env,check,record})=>{
 const e=await env();await e.text('simple');await e.press('Home');await e.press('ArrowRight');await e.ime(['ㄖ','ㄖㄨ'],'如')
 for(let control of ['Meta','Control']){
  for(let suffix of ['+z','+y','+z','+Shift+z']){await e.press(control+suffix);let s=await e.snap(control+suffix);check(s.els.simple.str===(suffix==='+z'?'Soda':'S如oda'),control+suffix,s.els.simple.str,s.txt)}
 }
 await e.type('2');let mid=await e.snap('caret');check(mid.els.simple.str==='S如2oda','middle-redo',mid.els.simple.str)
 await e.a('#tool_select');for(let key of ['Meta+z','Meta+y','Meta+z','Meta+Shift+z']){await e.press(key);let s=await e.snap('canvas '+key);check(s.els.simple.str===(key==='Meta+z'?'S如oda':'S如2oda'),'canvas '+key,s.els.simple.str)}
 await e.saveAs('middle')
})


test('caret',async({env,check,record})=>{
 for(let [label,k,redo] of [['undo','Control',false],['redo','Control',true],['latin','Control',true],['meta','Meta',true]]){
  let e=await env()
  await e.text('simple');await e.press('Home');await e.press('ArrowRight');await e.snap('start')
  let ch=label==='latin'?'w':'如'
  if(label==='latin')await e.type(ch);else await e.ime(['ㄖ','ㄖㄨ'],'如')
  await e.snap('inserted')
  await e.press(k+'+z');await e.snap('undo')
  if(redo){await e.press(k+'+y');await e.snap('redo')}
  await e.type('2');let now=await e.snap('after-2'),expected='S'+(redo?ch:'')+'2oda'
  check(now.els.simple.str===expected,label+' caret',now.els.simple.str,expected)
  await e.a('#tool_select');let f=await e.saveAs(label)
  const o=await env(f);await o.text('simple');await o.press('Home');await o.type('k');await o.snap('fresh-'+label);await o.ctx.close()
 }
})
test('tools',async({env,check,record})=>{
 let e=await env();await e.hit('sheet');await e.hit('kite',true)
 record('controls',await e.p.evaluate(()=>Array.from(document.querySelectorAll('[id]')).filter(e=>e.getBoundingClientRect().width&&/(group|layer|multi)/i.test(e.id)).map(e=>[e.id,e.title])))
 await e.a('se-text#sidepanel_handle');await e.a('#layer_new');await e.settle()
 record('dialog',await e.p.evaluate(()=>[document.activeElement.id,document.body.innerText,Array.from(document.querySelectorAll('[id]')).filter(e=>e.getBoundingClientRect().width&&/(dialog|layer|ok|cancel)/i.test(e.id)).map(e=>[e.id,e.title])]))
 await e.press('Control+a');await e.type('Sprig');await e.press('Enter');await e.settle();await e.snap('after-layer')
})
test('baseline',async({env,check,record})=>{
 let e=await env()
 await e.text('one');await e.press('End');await e.snap('nav-words');await e.type('H');await e.snap('edit-words');await e.a('#tool_select');await e.saveAs('word-edit')
 await e.hit('sheet');await e.edit('rect_rx','2.624mm','Enter');await e.snap('units');await e.edit('rect_width','.427','ArrowDown');await e.snap('units-step');await e.saveAs('numeric')
})


test('middle',async({env,record,check})=>{
 for(let how of ['latin','phonetic','multiline']){
  let e=await env(),id=how==='multiline'?'one':'simple'
  await e.a('#svgcontent #'+id,{clickCount:2})
  await e.snap('entered');await e.press('Home');await e.press('ArrowRight');await e.snap('position')
  if(how==='phonetic')await e.ime(['ㄖ','ㄖㄨ'],'如');else await e.type('w')
  await e.snap('inserted')
  await e.press('Control+z');await e.snap('undo')
  await e.press('Control+y');await e.snap('redo')
  await e.type('2');await e.snap('after-2')
  await e.a('#tool_select');await e.saveAs(how)
 }
})
test('limits',async({env,record,check})=>{
 let r=await env()
 for(let [f,v,commit] of [['angle','178.63','ArrowUp'],['angle','-176.74','downButton'],['rect_rx','.088mm','downButton'],['rect_rx','999.56px','ArrowUp'],['rect_rx','0','Tab'],['rect_rx','-1.25','Enter'],['rect_rx','3.3mm','Escape'],['rect_height','0.38mm','ArrowDown']]){
  await r.hit('sheet');let b=await r.snap('start-'+v);let m=await r.edit(f,v,commit)
  let n=m.history[0]-b.history[0];record('limit',f,v,n,m.fields[f],m.els.sheet)
  if(n>0){await r.undo();await r.redo()}
 }
 let x=await r.saveAs('limits')
 let o=await env(x,'kite');await o.hit('kite');await o.press('ArrowDown');await o.snap('fresh')
})
test('newIME',async({env,record,check})=>{
 const e=await env()
 await e.a('#tool_text');await e.tap(60,65);await e.ime(['ㄇ','ㄇㄟ'],null);let start=await e.snap('new cancel');await e.ime(['ㄇ','ㄇㄟ'],'梅');let a=await e.snap('new first')
 let id=a.sel[0];await e.ime(['ㄏ','ㄏㄨ','ㄏㄨㄚ'],'花');let b=await e.snap('second')
 await e.press('Control+z');let u=await e.snap('undo second');check(u.els[id]?.str==='梅','new ime undo second',u.els[id]?.str)
 await e.press('Control+y');await e.type('3');let d=await e.snap('redo type');check(d.els[id]?.str==='梅花3','new ime redo',d.els[id]?.str)
 await e.a('#tool_select');await e.saveAs('new-IME')
})


test('repeat',async({env,record,check,mobile,w})=>{
 const r=await env('repeat.svg','simple')
 if(mobile)await r.text('simple');else await r.a('#svgcontent #simple',{clickCount:2})
 const capture=async label=>{
   let s=await r.snap(label)
   let v=await r.p.evaluate(()=>{
    let t=document.querySelector('#svgcontent #simple'), b=t.getBoundingClientRect(), m=t.getScreenCTM(), charEnds=[]
    let xy=p=>[p.x*m.a+m.e,p.y*m.d+m.f]
    for(let i=0;i<t.getNumberOfChars();i++)charEnds.push(xy(t.getEndPositionOfChar(i)))
    const marks=Array.from(document.querySelectorAll('line, [id*="ursor"], [id*="aret"]')).filter(el=>!el.closest('#svgcontent')).map(el=>{const a=el.getBoundingClientRect(),c=getComputedStyle(el);return [el.tagName,el.id,[a.x,a.y,a.width,a.height],el.getAttribute('x1'),el.getAttribute('x2'),c.visibility,c.display,c.opacity]})
    return {b:[b.x,b.y,b.width,b.height],charEnds,marks}
   })
   record('cursor',label,s.txt,s.els.simple.str,v)
   let clip={x:Math.floor(v.b[0])-8,y:Math.floor(v.b[1])-10,width:Math.ceil(v.b[2])+16,height:Math.ceil(v.b[3])+22}
   await r.p.screenshot({path:'traces/'+round+'-repeat-'+w+'-'+label+'.png',clip})
 }
 await r.press('Home');await r.press('ArrowRight');await r.press('ArrowRight');await capture('position')
 await r.type('o');await capture('inserted')
 await r.press('Control+z');await capture('undo')
 await r.press('Control+y');await capture('redo')
 await r.type('2');await capture('continued')
 await r.a('#tool_select');await r.saveAs('repeated')
})


test('newCJK',async({env,record,check})=>{
 const e=await env();await e.a('#tool_text');await e.tap(10,68);let t=await e.snap('new-target')
 await e.ime(['ㄇ','ㄇㄟ'],null);let start=await e.snap('new cancel');await e.ime(['ㄇ','ㄇㄟ'],'梅');let a=await e.snap('new first')
 let id=a.sel[0];await e.ime(['ㄏ','ㄏㄨ','ㄏㄨㄚ'],'花');let b=await e.snap('second')
 await e.press('Control+z');let u=await e.snap('undo second');check(u.els[id]?.str==='梅','new ime undo second',u.els[id]?.str)
 await e.press('Control+y');await e.type('3');let d=await e.snap('redo type');check(d.els[id]?.str==='梅花3','new ime redo',d.els[id]?.str)
 await e.a('#tool_select');let f=await e.saveAs('new-IME');let n=await env(f);await n.text(id);await n.press('End');await n.type('L');await n.snap('reopen')
})
test('explicit',async({env,record,check})=>{
 const e=await env('lines.svg','one');let file=await e.saveAs('lines')
 const r=await env(file,'one'), t=await r.text('two')
 for(const k of ['End','Home','ArrowRight','ArrowLeft','End'])await r.press(k)
 let q=await r.snap('nav');for(let id of ['one','two','words'])check(JSON.stringify(t.els[id])===JSON.stringify(q.els[id]),'navigate '+id)
 await r.type('W');await r.press('Control+z');let u=await r.snap('undo');for(let id of ['one','two','words'])check(JSON.stringify(t.els[id])===JSON.stringify(u.els[id]),'undo '+id)
 await r.a('#tool_select');await r.hit('one');await r.press('ArrowUp');await r.undo();await r.redo();await r.hit('one');await r.edit('selected_y','131.35','Enter')
 await r.undo();await r.redo();const moved=await r.saveAs('positioned','#tool_save')
 const n=await env(moved);await n.text('two');await n.press('End');await n.type('q');await n.snap('continued')
})
test('bound',async({env,check,record})=>{
 let r=await env()
 for(let [f,v,k] of [['rect_height','1.777','ArrowDown'],['rect_height','1.832px','downButton'],['rect_width','.2mm','ArrowDown'],['selected_x','0','Tab'],['selected_x','-2.752mm','ArrowDown'],['rect_rx','1.772','downButton']]){
  await r.hit('sheet');let b=await r.snap('step before');let after=await r.edit(f,v,k);record('step',f,v,k,after.fields[f],after.els.sheet);if(b.history[0]<after.history[0]){await r.undo();await r.redo()}
 }
 await r.saveAs('steps')
})

main()
