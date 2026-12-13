const {main,fresh,aliases,V,write,json,fs,D,F,path}=require('./base.cjs');
const {inspect}=require('./matched.cjs');
const {download,utf}=require('./resume.cjs');
const {edit}=require('./history.cjs');
const sample=utf('../../../original/announcement.md');
const upstream='original/app';
const alias=a=>a===upstream?'original':a;
const sel=(s,id)=>s.p.locator('#'+id).first();
async function snapshot(s,stage){
 let result=await s.p.evaluate(()=>{
 const inBox=document.querySelector('#in'),out=document.querySelector('#out'),cm=document.querySelector('.CodeMirror')?.CodeMirror;
 const btn=id=>{let b=document.getElementById(id);return {selected:b.classList.contains('selected'),pressed:b.getAttribute('aria-pressed')}};
 const spell=document.querySelector('.cm-spell-error'),styl=spell?getComputedStyle(spell):null;
 return {title:document.title,value:cm?.getValue(),editorCount:document.querySelectorAll('.CodeMirror').length,preview:out.innerHTML,headers:Array.from(out.querySelectorAll('h1,h2')).map(e=>e.textContent),input:getComputedStyle(inBox).display,read:btn('readbutton'),focused:out.classList.contains('focused'),night:btn('nightbutton'),isNight:document.body.classList.contains('nightmode'),spell:btn('spellbutton'),noSpell:document.body.classList.contains('no-spellcheck'),markStyle:styl&&[styl.backgroundColor,styl.textDecoration,styl.borderBottom],readStyle:getComputedStyle(out).filter,background:getComputedStyle(out).backgroundColor,menu:getComputedStyle(document.getElementById('menu')).display}
 });s.log(stage,result);return result
}
async function basic(a){
 const s=await fresh(a,V[0],'upstream/'+alias(a)),{p}=s;
 const check={a};
 try{
 await s.choose(sel(s,'openbutton'),'../../../original/announcement.md');await s.wait(340);await inspect(s,'opened');
 const initial=await snapshot(s,'initial');check.open=initial.value===sample&&initial.title==='North Quay release'&&initial.editorCount===1&&initial.headers.join('|')==='North Quay release|What changes|Notes|Notes';
 await p.mouse.click(101,99);await s.key('Control+End');await p.keyboard.type('Review');await s.wait(220);let editstate=await snapshot(s,'first-key');await inspect(s,'first-input');
 check.input=editstate.value===sample+'Review'&&editstate.preview.includes('Review');
 await s.key('Control+z');await s.wait();check.undo=(await snapshot(s,'undo')).value===sample;
 for(let [id,tag] of [['readbutton','read'],['nightbutton','night'],['spellbutton','spell']]){
   const t=sel(s,id);await s.act(t,'mouse');const x=await snapshot(s,tag+'-toggle');await inspect(s,tag);
   await s.act(t,'mouse');const y=await snapshot(s,tag+'-return');
   check[tag]=tag==='read'?x.input==='none'&&x.focused&&y.input!=='none'&&!y.focused:tag==='night'?x.isNight&&!y.isNight:x.noSpell&&!y.noSpell;
   check[tag+'Selection']=x[tag].selected!==y[tag].selected&&y[tag].selected===initial[tag].selected
 }
 await s.act(sel(s,'savebutton'),'mouse');await s.key('Escape');await s.wait(180);check.close=(await snapshot(s,'dismissed')).menu==='none';
 for(let [tag,id] of [['markdown','saveas-markdown'],['html','saveas-html']]){
   await s.act(sel(s,'savebutton'),'mouse');await s.shot('download-'+tag);
   const f=await download(s,sel(s,id),tag);const raw=utf(f);check[tag+'File']=f;
   check[tag]=raw===(tag==='markdown'?sample:initial.preview);
   if(tag==='html'){
     const html=await s.ctx.newPage();await html.setContent(raw);
     const headings=await html.locator('h1,h2').allTextContents();
     const content=await html.locator('body').innerText();s.log('opened-html',{headings,content});
     check.render=headings.join('|')===initial.headers.join('|')&&content.includes('Contact Mei for the final headcount.')&&content.includes('This line is an example');
     await html.close()
   }
 }
 await s.act(sel(s,'browsersavebutton'),'mouse');await s.wait(280);await inspect(s,'browser-save');
 if(await s.btn('OK').isVisible())await s.act(s.btn('OK'),'mouse');await s.wait(320);
 await p.mouse.click(101,104);await s.key('Control+End');await p.keyboard.type('Unsaved');await s.key('Control+s');await s.wait(360);await inspect(s,'overwrite');
 check.overwrite=await s.btn('Cancel').isVisible();if(check.overwrite)await s.act(s.btn('Cancel'),'mouse');await s.wait(360);
 await p.reload();await s.wait(400);await inspect(s,'reloaded');check.browserSave=(await snapshot(s,'after-reload')).value===sample;
 await s.act(sel(s,'sharebutton'),'mouse');await s.wait(250);await inspect(s,'share');let link=p.url();s.log('local-share-url',link);
 const received=await fresh(a,V[0],s.dir+'/share-context',link);
 try{
   await inspect(received,'received-first');const state=await snapshot(received,'shared-document');
   check.share=link.includes('#')&&state.value===sample&&state.preview===initial.preview&&state.title===initial.title;
   const {p:rp}=received;
   if(state.focused)await received.act(sel(received,'readbutton'),'mouse');
   await rp.mouse.click(115,100);await received.key('Control+End');await rp.keyboard.insertText('Review');await received.key('Shift+Home');await received.key('Control+b');
   await received.wait(280);const bold=await snapshot(received,'bold');check.bold=bold.value.endsWith('**Review**')&&bold.preview.includes('<strong>Review</strong>');
   await received.key('Control+End');await rp.keyboard.insertText('\n\n- Cargo');await received.key('Enter');await received.wait(225);check.continueList=(await snapshot(received,'continue-list')).value.endsWith('- Cargo\n- ');
 }finally{await received.close()}
 }catch(e){check.error=e.message.slice(0,290);s.log('error',e.stack);await inspect(s,'halt')}
 finally{check.offline=s.events.filter(r=>r.type==='offline').length;write(s.dir+'/result.json',check);console.log(JSON.stringify(check));await s.close()}
}
async function smallOriginal(dim){
 const s=await fresh(upstream,dim,'upstream/original/'+dim.join('x'),undefined,{isMobile:false,hasTouch:true}),{p}=s;
 const hit=async()=>p.evaluate(()=>['saveas-markdown','saveas-html'].map(id=>{let b=document.getElementById(id),r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y);return {id,x,y,hit:h?.tagName,inside:b.contains(h),inEditor:!!h?.closest('#in')}}));
 const result={dim};
 try{
 await s.choose(sel(s,'openbutton'),'../../../original/announcement.md');await s.act(sel(s,'savebutton'));await s.shot('edit-menu');result.edit=await hit();
 if(!result.edit[0].inside){let {x,y}=result.edit[0];await p.touchscreen.tap(x,y);await s.wait(215);await s.shot('tap-in-edit');result.afterTap=(await snapshot(s,'first-tap')).menu}
 await s.key('Escape');await s.act(sel(s,'readbutton'));await s.act(sel(s,'savebutton'));await s.shot('read-menu');result.read=await hit();
 if(result.read[0].inside){const f=await download(s,sel(s,'saveas-markdown'),'read-mode');result.readDownload=utf(f)===sample}
 }catch(e){result.error=e.message.slice(0,240);s.log('error',e.stack)}
 finally{write(s.dir+'/result.json',result);console.log(JSON.stringify(result));await s.close()}
}
module.exports={basic,snapshot,smallOriginal};
if(require.main===module)main(async()=>{for(const a of [upstream,...aliases])await basic(a);for(const i of [1,4])await smallOriginal(V[i])})
