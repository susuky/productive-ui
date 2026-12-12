const run=require('./runner.cjs'),fs=require('fs'),assert=require('assert').strict
const HOLD='HOLD\n先留一張便箋。\n還在等下一位。', EXT=HOLD+'\n第二次接手。', PAD='  首行多兩格。  \n\n中行\n  最末行。  \n  ', ORIG='Elliot will bring two clamps. Keep the oak stool for the 13:15 collection.'
const out=process.argv[2]||'run'
fs.mkdirSync(out)
const observations={cases:{},issues:[],downloads:[],actions:[]}
const record=(...args)=>{observations.actions.push(args);fs.writeFileSync(out+'/observations.json',JSON.stringify(observations,null,2));console.log(...args)}
const role=(p,name)=>p.getByRole('button',{name}), note=p=>role(p,/^Edit notes for Chairs/), main=p=>role(p,/^(Edit Chairs|Resume draft for Chairs)/), header=p=>role(p,/^Resume [12] draft/), undo=p=>role(p,/^Undo last/), hand=p=>p.getByRole('textbox',{name:'Handover notes'}), starts=p=>p.getByRole('textbox',{name:'Starts'}), ends=p=>p.getByRole('textbox',{name:'Ends'}), close=p=>role(p,/^Close (editor|notes)/), row=p=>p.getByRole('article').filter({has:p.getByRole('heading',{name:/^Chairs/})}), files=p=>p.getByText('Files',{exact:true}).first(), dlg=p=>p.getByRole('dialog')
const value=async(loc,v)=>assert.equal(await loc.inputValue(),v)
const selection=(j)=>j.sessions.find(s=>s.id==='s4')
const check=(test,reason)=>{if(!test){observations.issues.push(reason);record('ISSUE',reason)}}
const eq=(x,y,msg)=>{try{assert.deepEqual(x,y)}catch(e){check(false,msg+' '+String(e.message).slice(0,460))}}
const drafts=(j,s='',n='',m='drafts')=>{eq(j.noteDrafts,n?[['s4',n]]:[],m+' note');eq(j.sessionDrafts,s?[['s4',{start:s}]]:[],m+' time')}
const count=async(p,n)=>{const text=await p.getByRole('banner').getByRole('status').innerText();check(n?text.includes(String(n)):/Saved/.test(text),'header '+text+' expected '+n);record('count',text)}
const exportW=async(p,name)=>{
 await files(p).click();const [dl]=await Promise.all([p.waitForEvent('download'),role(p,/^Save workspace/).click()]);const file=out+'/'+name+'.json';await dl.saveAs(file)
 const data=JSON.parse(fs.readFileSync(file));observations.downloads.push({name,suggested:dl.suggestedFilename()});record('file',name,[data.history.length,selection(data).start,selection(data).notes,data.sessionDrafts,data.noteDrafts])
 if(await role(p,/^Save workspace/).isVisible())await files(p).click()
 return data
}
const importW=async(p,name)=>{
 await files(p).click();const [chooser]=await Promise.all([p.waitForEvent('filechooser'),role(p,/Open workspace/).click()]);await chooser.setFiles(out+'/'+name+'.json');await dlg(p).getByRole('button',{name:'Open workspace',exact:true}).click();await dlg(p).waitFor({state:'hidden'})
}
run(async({page,context,ss,errors})=>{
 let base,both,last,ctx
 const fresh=async(...args)=>{ctx=await context(...args);last=await page(ctx);return last}
 const shot=async(p,key)=>ss(p,out+'/'+key)
 const job=async(id,fn)=>{let n=observations.issues.length; record('START',id)
 try{await fn();observations.cases[id]=n===observations.issues.length?'pass':'issue'}
 catch(e){observations.cases[id]='error';observations.issues.push(id+' '+String(e.stack));console.error(e.stack);if(last){await shot(last,id+'-failure').catch(()=>{});fs.writeFileSync(out+'/'+id+'-failure.txt',await last.locator('body').ariaSnapshot().catch(()=>''))}}
 finally{await ctx?.close();record('END',id,observations.cases[id])}}
 const checkBase=(j,id)=>{eq(j.sessions,base.sessions,id+' sessions');eq(j.history,base.history,id+' history')}
 const verifyState=(j,start,notes,id)=>{let all=structuredClone(base.sessions);Object.assign(all[3],{start,notes});eq(j.sessions,all,id+' sessions')}
 const inspect=async(l,id,p)=>{
 const geo=await l.evaluate(el=>{const r=el.getBoundingClientRect(), hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {label:el.getAttribute('aria-label')||el.innerText||el.value,rect:[r.x,r.y,r.width,r.height].map(Math.round),visible:r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,clickable:el.contains(hit),focused:document.activeElement===el,width:[document.documentElement.scrollWidth,innerWidth]}})
 record('hit',id,geo);check(geo.visible&&geo.clickable&&geo.width[0]<=geo.width[1],id+' '+JSON.stringify(geo));return geo
 }
 const kb=async(p,key)=>p.keyboard.press(key)
 const focused=async loc=>await loc.count()>0&&await loc.evaluate(el=>document.activeElement===el)
 const via=async(p,loc,id,k='Tab')=>{let j=0,passed=[];while(j++<40&&!await focused(loc)){await kb(p,k);passed.push(await p.evaluate(()=>document.activeElement.getAttribute('aria-label')||document.activeElement.innerText?.slice(0,35)||document.activeElement.value))}record('tab',id,passed);assert(await focused(loc),'tab '+id)}
 await job('keyboard',async()=>{
 const p=await fresh(); await via(p,note(p),'note');await shot(p,'kb-pencil');await kb(p,'Enter');await via(p,hand(p),'note input');await kb(p,'Control+a');await p.keyboard.insertText(HOLD);await kb(p,'Escape')
 await p.waitForTimeout(260);record('focus-after-esc',await focused(note(p)));await count(p,1);await via(p,main(p),'time','Shift+Tab');await kb(p,'Enter');await via(p,starts(p),'Starts');await shot(p,'kb-time')
 await kb(p,'ArrowRight');await kb(p,'3');await kb(p,'8');record('typed Starts',await starts(p).inputValue());await value(starts(p),'12:38');await via(p,close(p),'close','Shift+Tab');await kb(p,'Enter');await count(p,2);record('focus-after-X',await focused(main(p)));await shot(p,'kb-dual')
 await via(p,main(p),'Resume');await kb(p,'Enter');await value(starts(p),'12:38');await via(p,role(p,/^Move session/),'Move','Shift+Tab');await kb(p,'Enter');await value(starts(p),'12:23');await value(ends(p),'13:30');await shot(p,'kb-suggestion');await kb(p,'Escape')
 await via(p,note(p),'pencil again');await kb(p,'Enter');await value(hand(p),HOLD);await kb(p,'Escape');await p.waitForTimeout(260)
 await via(p,main(p),'return time','Shift+Tab');await kb(p,'Enter');await value(starts(p),'12:23');await via(p,role(p,/^Save$/),'save');await kb(p,'Enter');await count(p,1)
 await via(p,header(p),'resume note','Shift+Tab');await kb(p,'Enter');await value(hand(p),HOLD);await via(p,role(p,/^Save note$/),'save note');await kb(p,'Enter');await count(p,0)
 let j=await exportW(p,'kb-twosaves');eq(selection(j).notes,HOLD,'keyboard note');eq(selection(j).start,'12:23','keyboard time');drafts(j)
 })
 for(const [w,h] of [[390,844],[320,480]])await job('touch-'+w,async()=>{
 const p=await fresh(w,h,true),tap=async(l,id)=>{await p.waitForTimeout(240);let {rect:[x,y,xw,yh],clickable}=await inspect(l,w+'-'+id,p);record(id,'scroll',await p.evaluate(()=>scrollY));if(!clickable){await screen(id+'-before');await row(p).evaluate(el=>el.scrollIntoView({block:'center'}));record(id,'rescrolled');[x,y,xw,yh]=(await inspect(l,w+'-'+id+'-scroll',p)).rect}await p.touchscreen.tap(x+xw/2,y+yh/2);await p.waitForTimeout(150)},move=role(p,/^Move session/),toggle=role(p,/^Notes for Chairs/),save=role(p,/^Save$/),saveN=role(p,/^Save note$/);
 const screen=async(id)=>shot(p,w+'-'+id)
 await row(p).evaluate(el=>el.scrollIntoView({block:'center'}));await screen('row')
 await tap(toggle,'toggle');await screen('expanded');await tap(note(p),'pencil');await hand(p).tap();await hand(p).fill(HOLD);await screen('note');await inspect(saveN,w+'-saveN',p);await tap(close(p),'note-close');await count(p,1);await screen('only-note')
 await tap(header(p),'header-note');await value(hand(p),HOLD);await tap(close(p),'header-note-close');await screen('after-header')
 await tap(main(p),'edit');await screen('edit');await inspect(move,w+'-suggest',p);await inspect(save,w+'-save',p);await starts(p).tap();await starts(p).fill('12:38');await tap(close(p),'time-close');await count(p,2);await screen('dual')
 await tap(main(p),'Resume');await value(starts(p),'12:38');await screen('before-move');await tap(move,'move');await value(starts(p),'12:23');await value(ends(p),'13:30');await screen('moved')
 await tap(close(p),'moved-close');await screen('after-move-close');await tap(note(p),'pencil-again');await value(hand(p),HOLD);await tap(close(p),'second-note-close');await tap(header(p),'header-time');await value(starts(p),'12:23');await tap(save,'save-time');await count(p,1);await screen('time-saved')
 await tap(header(p),'remaining-note');await value(hand(p),HOLD);await tap(saveN,'save-note');await count(p,0);await screen('both-saved')
 const j=await exportW(p,'touch-'+w+'-both');eq(selection(j).notes,HOLD,'touch note');eq(selection(j).start,'12:23','touch time');drafts(j)
 await undo(p).tap();await undo(p).tap();await screen('undo');const restored=await exportW(p,'touch-'+w+'-undo');eq(selection(restored).notes,ORIG,'restored notes');eq(selection(restored).start,'12:30','restored time');eq(restored.history.length,1,'history')
 })
 observations.errors=errors;record('review-end',observations.issues)
})

