const {play,scene,order,viewports,save,path,root}=require('./base.cjs'),{audit}=require('./audit.cjs')
async function direct(o){
 const {a,p,d,w,h,log,act,shot,btn,key,txt,touch,type,add}=o,{edit,change,wait,mode,expand,list,choose,go,note,current,raw,search,hist,surface,controls,firstTap,receive,focus,describe,titles}=audit(o)
 await receive(path.join(root,a,'1440x900-send','09-work.json'))
 const tapGlyph=async(n,name)=>{
 const l=edit(n),box=await l.evaluate(e=>{const r=document.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect(),x=b.left+b.width*.8,y=b.top+b.height/2;return {x,y,inside:e.contains(document.elementFromPoint(x,y))}})
 log(name+' glyph',box);if(!box.inside)return false
 if(touch)await p.touchscreen.tap(box.x,box.y);else await p.mouse.click(box.x,box.y)
 const initial=await focus();await wait(175);const stable=await focus(),real=await describe(l)
 log(name+' first touch',{initial,stable,real});return !!real[0]?.focused&&stable.editable}
 if(await tapGlyph(7,'import')){
 await type('9');await wait(225);log('ordinary input 9',await focus());await shot('insert');await key('Backspace');await wait(160);log('ordinary correction',await focus());await key('Tab');await wait(270);await shot('correction');await surface('corrected')
 }else {console.log(d,'initial loss');await shot('lost')}
 await go('西')
 let l=p.getByRole('textbox',{name:/搜尋/});if(!await l.isVisible())await act(btn('搜尋'));await act(l);await key('Control+a');await add('夜班手記');await wait(850)
 for(const [i,k] of ['Enter','Enter'].entries()){
 await key(k);await wait(1520);await shot('search-settled-'+i)
 const x=await surface('settled '+i);console.log(d,i,x.titles.map(q=>[Math.round(q.y),q.inside]),x.area.match(/[東西]區[^\n]*/)?.[0])}
 if(await tapGlyph(1,'east')){await wait(370);await shot('east-tap');const t=await surface('east tap');console.log(d,'after tap',t.area.match(/[東西]區[^\n]*/)?.[0]);await type('6');await wait(210);log('first east input 6',await focus());await shot('east-typed');await key('Backspace');await key('Tab');await wait(275);await surface('east corrected');await raw('after-correction',7)}
 else {console.log(d,'east glyph not focused');await shot('east-lost');await surface('east focus lost')}
}
play(async b=>{await Promise.all(viewports.map(async v=>{for(const a of order)await scene(b,a,v,'-direct',direct)}))})
