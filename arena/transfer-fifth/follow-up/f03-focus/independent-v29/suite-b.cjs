const {main,save,out,file,upstream,fixture}=require('./harness.cjs')
const fs=require('fs')
save('Quartz.svg',fixture().replace(/<g><title>DustIris.*?DawnIris<\/title>/,'').replace('</g></svg>','</svg>'))
const z='Control+z',y='Control+y',Y='Control+Shift+z',actfield=async(a,id,val,commit='Enter',mode='type')=>{
 await a.act('#'+id+' input');await a.key('Control+a');if(mode==='type')await a.type(val);else if(mode==='insert')await a.insert(val);else if(mode==='paste')await a.key('Control+v')
 if(commit==='click')await a.act('#arcIris');else if(commit==='up'||commit==='down'){let b=a.page.locator('#'+id+' button').nth(commit==='up'?0:1);if(a.mobile)await b.tap();else await b.click()}else if(commit)await a.key(commit)
}
const open=a=>a.open('Quartz.svg')
async function fileflow(a){
 let {act,open,svg,mark,key,state}=a
 await mark('blank')
 await open();let name=await svg('immediate');await key(z);await mark('undo-open',{name},true);await key(y);await mark('redo-open')
 await act('#main_button');await key('Escape');name=await svg('save','#tool_save');await key(z);await mark('undo-save',{name});await key(Y);await mark('redo-save')
 await open('Opal.svg','boxOpal');name=await svg('B','#tool_save');await key(z);await mark('backA',{name},true);await key(y);await mark('nextB');await key(z)
 name=await svg('A2');await mark('againA',{name});await open('cancel','',true);await mark('cancel')
}
async function gesture(a,id){
 let {act,key,tap,swipe,glyph,type,mark,svg,ime,insert}=a
 await open(a);let pt=await glyph(id,1,.25)
 await tap(pt);await act('#tool_select');await tap(pt);await key('ArrowRight');await mark('selectRight',{},true)
 pt=await glyph(id,1,.25);await tap(pt);await key('ArrowUp');await tap(pt);await key('ArrowDown');await mark('keyDown')
 pt=await glyph(id,1,.25);await tap(pt);await act('#tool_undo');await tap(pt);await key('ArrowLeft');await mark('undoLeft')
 pt=await glyph(id,1,.25);await tap(pt);await act('#tool_undo');await act('#tool_redo');await tap(pt);await key('ArrowRight');await mark('redoRight')
 pt=await glyph(id,1,.25);await tap(pt,2);await mark('double',{},true);await type('Koo');await mark('typed');await key(z);await mark('z');await key(Y);await type('Q');await mark('q')
 await key('Escape');await act('#tool_select')
 pt=await glyph(id,1,.25);await swipe(pt,[pt[0]+13,pt[1]+9]);await mark('drag')
 pt=await glyph(id,1,.25);await swipe(pt,pt,1,610);await mark('long')
 await act('#tool_select');await tap(pt);await tap(await glyph(id,id==='listIris'?4:3,.86));await mark('far')
 await mark('export',{name:await svg('gestures')})
}
async function docEdit(a,filename='Quartz.svg',id='wordIris',n=3){
 let {act,key,tap,swipe,glyph,type,mark,svg,ime,insert}=a
 await a.open(filename);await mark('begin');await tap(await glyph(id,n,.2),2);await mark('entry',{},true)
 for(let s of ['Home','End','ArrowLeft','ArrowRight'])await key(s);await mark('navigation')
 await key('Home');await key('ArrowRight');await key('ArrowRight');await type('oo');await mark('repeat')
 await key('ArrowLeft');await type('U');await mark('mid');await key('Backspace');await mark('delete');await key(z);await mark('delete-undo');await key(y);await mark('delete-redo');await type('X');await mark('continue-redo')
 await key('End');for(let i=0;i<4;i++)await key('Shift+ArrowLeft');await mark('reverse',{},true)
 await ime('ㄉ');await ime('ㄉㄧㄢ');await ime('');await mark('revoke',{},true)
 await type('L');await mark('after-revoke');await key(z);await mark('undo-revoke');await ime('ㄩ');await insert('雨');await mark('commit1');await ime('ㄏ');await insert('荷');await mark('commit2')
 for(let [label,k] of [['z1',z],['z2',z],['y1',y],['y2',Y]]){await key(k);await mark(label)}
 await type('J');await mark('after-redo');await key('Home');await key('Shift+ArrowRight');await key('Shift+ArrowRight');await mark('forward')
 await key('Control+x');await mark('cut');await key('Control+v');await mark('paste');await key(z);await key(z);await mark('uncut');await type('C');await key(y);await mark('branch')
 await key('Escape');await act('#tool_undo');await mark('tool-undo');await tap(await glyph(id,1,.3),2);await key(y);await type('W');await mark('new-entry-redo')
 await key('Escape');await act('#tool_undo');await act('#tool_redo');await mark('tool-redo');await mark('export',{name:await svg('edit')})
}
async function handwriting(a,id,fileName='Quartz.svg'){
 let {act,tap,swipe,glyph,key,type,mark,svg}=a
 await a.open(fileName);await mark('before')
 await tap(await glyph(id,2,.35),2);await mark('select-double1');await key('Escape');await act('#tool_select')
 let line2=id==='twinIris'?'bIris':'eIris'
 await tap(await glyph(line2,2,.72),2);await mark('select-double2',{},true)
 await key('Home');await key('End');await key('ArrowLeft');await key('ArrowRight');await mark('navigate');await key('Escape')
 await act('#tool_text');await tap(await glyph(line2,2,.15));await mark('text-left',{},true)
 await tap(await glyph(line2,3,.86));await mark('text-right')
 await type('Y');await mark('at-right');await key(z);await mark('restore')
 await swipe(await glyph(id,1,.25),await glyph(line2,4,.8));await mark('cross',{},true);await type('Ed');await mark('replace');await key(z);await mark('undo-replace');await key(z);await mark('undo-replace2')
 if(!(await a.state()).shapes[id]){await key(y);await mark('restore-file');await act('#tool_text');await tap(await glyph(line2,2,.15))}
 await key('Escape');await act('#tool_text');await tap(await glyph(line2,2,.24));await tap(await glyph(line2,3,.5),2);await mark('word',{},true);await type('N');await mark('new-word');await key(z);await mark('undo-word');await tap(await glyph(line2,2,.2),3);await mark('all')
 await key('End');await type('X');await mark('end');await key('Escape');await mark('export',{name:await svg('lines')})
}
async function list(a){
 let {tap,glyph,key,mark,act,svg,swipe}=a
 await open(a);await tap(await glyph('listIris',2));await mark('start')
 for(let [n,run] of [['arrow',async()=>await key('ArrowLeft')],['drag',async()=>{let [x,y]=await glyph('listIris',2);await swipe([x,y],[x+8,y-7])}],['editx',()=>actfield(a,'selected_x','27.5')],['edity',()=>actfield(a,'selected_y','191','Tab')]]){
 await run();await mark(n);await act('#tool_undo');await mark(n+'-undo');await act('#tool_redo');await mark(n+'-redo');if(!(await a.state()).sel.includes('listIris'))await tap(await glyph('listIris',2))
 }
 await mark('export',{name:await svg('positions')})
}
async function newText(a){
 let {act,tap,loc,type,key,mark,ime,insert,svg}=a
 await act('#tool_text');await tap(await loc('#workarea',.42,.52));await type('Duet-537');await mark('new',{},true);await key('ArrowLeft');await key('Shift+ArrowLeft');await ime('ㄧ');await insert('燕');await ime('ㄋ');await insert('泥');await mark('two')
 for(let [n,k] of [['undo',z],['redo',y],['undo2',z],['redo2',Y]]){await key(k);await mark(n)}
 await key('Escape');await key(z);await mark('escaped');await key(Y);await mark('return');await mark('export',{name:await svg('new')})
}
const reopen=async(a,name,id='wordIris',pos=2)=>{await a.open(name);await a.mark('reopen',{},true);await a.tap(await a.glyph(id,pos,.4),2);await a.key('End');await a.type('3');await a.mark('continued');await a.key('Escape');await a.mark('saved',{name:await a.svg('resaved')})}
const drive=async(work,s,name,fn,ext,which='wordIris')=>{let result=await work(name,s,fn),outname=s[0]+'-'+name+'-'+ext+'.svg';if(ext&&fs.existsSync(file(outname)))await work('continue-'+name,s,a=>reopen(a,outname,which));return result}
module.exports={main,save,file,open,upstream,actfield,drive,reopen,handwriting,z,y,Y,docEdit}
if(require.main===module)main(async(work,b,sizes)=>{for(let s of sizes){
 await work('files',s,fileflow)
 await work('upstream',s,async a=>{await open(a);await a.mark('up');await a.mark('export',{name:await a.svg('legacy')})},{site:upstream})
 await work('new',s,newText)
 for(let id of ['wordIris','twinIris','listIris'])await drive(work,s,'gesture-'+id,a=>gesture(a,id),'gestures',id)
 await drive(work,s,'letters',a=>docEdit(a),'edit')
 await drive(work,s,'multi',a=>docEdit(a,'Quartz.svg','twinIris',6),'edit','twinIris')
 await drive(work,s,'positions',list,'positions','listIris')
 for(let id of ['twinIris','dyIris']){
 let name='tight-'+id
 await drive(work,s,name,a=>handwriting(a,id),'lines',id)
 for(let [tag,filename] of [['old',s[0]+'-upstream-legacy.svg'],['native',s[0]+'-'+name+'-lines.svg']])if(fs.existsSync(file(filename)))await drive(work,s,tag+'-'+id,a=>handwriting(a,id,filename),'lines',id)
 }
}})
