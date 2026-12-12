const {run,snapshot,shot,write,btn,log,dest,rev,assert,hold,temp,final,spaced,time,dlg,start,field,note,details,openS,openN,wait,press,xS,xN,saveS,saveN,discard,undo,expand,edit,jot,files,download,loadFile,record,shared,expected,check,verify,reload,checkS,checkN,allchecks}=require('./helpers.cjs')
run(async via=>{
const c=await via.context(),p=await via.page(c),base=await download(p,'base');await c.close()
const touch=async(p,n)=>{
let i=0
async function tap(l,label,portion=.5){
await l.scrollIntoViewIfNeeded();await wait(p,100)
const r=await l.boundingBox(),x=Math.floor(r.x+r.width/2),y=Math.floor(r.y+r.height*portion)
const bounds=await l.evaluate(el=>{const r=el.getBoundingClientRect(),el2=el.ownerDocument.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return {target:el2?.innerText?.slice(0,70),fits:el.scrollWidth<=el.clientWidth+2,width:el.ownerDocument.documentElement.scrollWidth}})
log('tap',{id:n,step:++i,label,x,y,r,bounds});await p.touchscreen.tap(x,y);await wait(p,220)
}
await snapshot(p,n+'-schedule')
const pencil=async()=>{if(!await openN(p).isVisible()) await tap(btn(p,/^Notes for Chairs/),'show notes');if(!await note(p).isVisible())await tap(openN(p),'pencil')}
await pencil()
await tap(note(p),'text');await p.keyboard.press('Control+a');await p.keyboard.insertText(hold);await snapshot(p,n+'-note')
await tap(btn(p,'Close notes'),'close')
await tap(openS(p),'row edit')
await snapshot(p,n+'-edit')
await tap(start(p),'Starts',.5);await start(p).fill(time);await wait(p,300)
await snapshot(p,n+'-time');check(n+'-time-visible',[await start(p).inputValue(),await btn(p,/^Move session/).innerText()],['12:38','Move 12:23\u00a0PM'])
await tap(btn(p,'Close editor and keep draft'),'close')
await verify(p,n+'-both',base,[],{start:time},hold)
await reload(p)
await tap(openS(p),'resume')
await tap(details(p),'details')
await tap(field(p),'notes',.28);await p.keyboard.press('Control+a');await p.keyboard.insertText(temp)
check(n+'-typed',await field(p).inputValue(),temp);await snapshot(p,n+'-temp')
await tap(btn(p,'Discard'),'discard')
await verify(p,n+'-discard',base,[],undefined,hold)
await pencil();check(n+'-resume',await note(p).inputValue(),hold);await tap(btn(p,'Save note'),'save note')
await verify(p,n+'-saved',base,[{notes:hold}]);await tap(btn(p,'Undo last change'),'undo');await verify(p,n+'-undo',base)
await tap(openS(p),'open Move');await tap(btn(p,/^Move session/),'Move')
check(n+'-move',[await start(p).inputValue(),await p.getByRole('textbox',{name:'Ends'}).inputValue()],['12:15','13:30']);await snapshot(p,n+'-moved')
await tap(btn(p,'Save'),'save')
await verify(p,n+'-move-saved',base,[{start:'12:15',end:'13:30'}]);await snapshot(p,n+'-move-closed')
}
const keyboard=async(p,n)=>{
async function key(k){await p.keyboard.press(k);log('key',{id:n,key:k,focus:await p.locator(':focus').first().getAttribute('aria-label',{timeout:100}).catch(()=>null)})}
async function to(l,label){for(let i=0;i<65;i++){if(await l.evaluate(el=>el===el.ownerDocument.activeElement)){log('focused',{label,tabsteps:i});return}await key('Tab')}throw Error('keyboard focus failed: '+label)}
await to(openN(p),'pencil');await key('Enter');await to(note(p),'note');await key('Control+a');await p.keyboard.insertText(hold);await snapshot(p,n+'-note');await key('Escape')
await to(openS(p),'edit');await key('Enter');await to(start(p),'start');await key('ArrowRight');for(let i=0;i<8;i++)await key('ArrowUp')
await snapshot(p,n+'-time');check(n+'-time',await start(p).inputValue(),time)
await key('Escape');await verify(p,n+'-drafts',base,[],{start:time},hold)
await to(openS(p),'resume');await key('Enter');await to(details(p),'details');await key('Enter')
await to(field(p),'text');await key('Control+a');await p.keyboard.insertText(temp);await snapshot(p,n+'-temp')
await to(btn(p,'Save'),'save');await key('Enter');await verify(p,n+'-save',base,[{start:time,notes:temp}],undefined,hold)
await to(btn(p,'Undo last change'),'undo');await key('Enter');await verify(p,n+'-undo',base,[],undefined,hold)
}
await allchecks(via,[['desktop',keyboard,1440,900],['phone390',touch,390,844],['phone320',touch,320,480]],3)
})
