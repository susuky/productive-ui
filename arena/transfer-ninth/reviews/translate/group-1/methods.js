const fsRead=f=>JSON.parse(fs.readFileSync(f,'utf8')), zh=fsRead(input('catalogs/zh-Hant.json')),fr=fsRead(input('catalogs/fr.json'))
const source=k=>zh.entries.find(e=>e.key===k),greet='午安，{guest}！',progress='共 {total} 站，目前第 {index} 站',card='冬港明信片',intro='港口的三件藏品。',changes={'guide.hello':greet,'tour.progress':progress,'card.title':card},queue=['guide.hello','tour.progress','visit.hint']
const pathFor=()=>stage+'/'+alias+'/'+size, comboL=()=>p.getByRole('combobox'),searchL=()=>p.getByRole('searchbox'),tb=()=>p.getByRole('textbox'),any=l=>l.first().isVisible(),dialog=()=>p.getByRole('dialog'),origEdit=()=>p.getByRole('listitem').filter({hasText:'guide.intro'}).getByRole('button',{name:'Edit'})
const out=()=>pathFor()+'/records.json',get=()=>fs.existsSync(out())?fsRead(out()):{},put=(k,a)=>{const j=get();j[k]=a;save(out(),j)}
async function seen(name,shotNeeded=false){await delay(100);let x={time:utc(),url:p.url(),viewport:await vp(),focus:await focus(),visible:await aria()};if(shotNeeded){await shot(name);x.image=dir+'/'+name+'.png'}save(dir+'/'+name+'.json',x);return x.visible}
const check=(id,ok,note,ev=[])=>{let x={status:ok?'passed':'failed',observation:note,evidence:ev.map(f=>f.startsWith('functional/')?f:dir+'/'+f)};put(id,x);echo(id,x.status,note)}
async function swipe(startY,endY,x=160){const ses=await c.newCDPSession(p);rec('swipe',x,startY,endY);let ev=async(type,y)=>ses.send('Input.dispatchTouchEvent',{type,touchPoints:y===null?[]:[{x,y}]});await ev('touchStart',startY);for(let i=1;i<=10;i++){await ev('touchMove',Math.round(startY+(endY-startY)*i/10));await delay(21)}await delay(70);await ev('touchEnd',null);await ses.detach();await delay(180)}
async function touch(l){if(!m)return;for(let n=0;n<9;n++){let r=await l.evaluate(el=>{const b=el.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2,h=innerHeight;return {x,y,h,hit:el.contains(document.elementFromPoint(x,y))}});if(r.hit)return;let y0=Math.round(r.h*.74),y1=Math.round(r.h*.45);if(r.y<r.h*.5)await swipe(y1,y0,Math.round(r.x));else await swipe(y0,y1,Math.round(r.x))}throw Error('需捲動至可點區 '+l)}
async function act(l,k='Enter',back=false){if(typeof l==='string'||l instanceof RegExp)l=B(l);await l.waitFor({state:'visible'});await touch(l);if(m){await go(l,k,back);return}rec("target",l.toString());for(let j=0;j<65;j++){if(await l.evaluate(e=>e===document.activeElement||e.contains(document.activeElement))){if(k)await key(k);await delay(80);return}await key(back?"Shift+Tab":"Tab")}throw Error("Tab 不可達 "+l)}
async function textIn(l,t){await act(l,null);await type(t)}
async function list(){if(m&&!await any(comboL())){if(alias==='Z25')await act('Catalog');else if(alias==='Z01')await act(/^List/);else if(alias==='Z07')await act(/^Catalog/);else if(await any(B('Cancel')))await act('Cancel')}}
async function filter(label){await list();let l=comboL();await act(l,null);if(m){let option=(await l.getByRole('option').allTextContents()).find(t=>t.startsWith(label));rec('native option',option);await l.selectOption({label:option});rec('close native menu');await p.keyboard.press('Escape')}else{let n=(await l.getByRole('option').allTextContents()).findIndex(s=>s.startsWith(label));if(n<0)throw Error('缺少選項 '+label);await key('Home');await delay(90);for(let i=0;i<n;i++){await act(l,null);await key('ArrowDown');await delay(80)}}await delay(100);if(!await l.evaluate((e,k)=>e.selectedOptions[0].label.startsWith(k),label))throw Error('選單值 '+label)}
async function search(t){await list();let s=searchL();await act(s,null);if(t)await type(t);else{await key('Control+a');await key('Backspace');await delay(140)}}
async function pick(keyName){await list();let l=B(new RegExp('^(Edit )?'+keyName+' '));if(m||alias==='Z14')return act(l);await act(comboL(),null);await key('Tab');for(let n=0;n<22;n++){let d=await l.evaluate(el=>el===document.activeElement?0:el.compareDocumentPosition(document.activeElement)&4?-1:1);if(!d){rec('row',keyName);await key('Enter');await delay(110);return}await key(d===1?'ArrowDown':'ArrowUp')}throw Error('Row unreachable '+keyName)}
async function files(l){if(!await any(B(l))&&m)await act(/^(Files|Catalog files and shortcuts)/);if(!await any(B(l))&&await any(p.getByRole('menuitem',{name:l})))return p.getByRole('menuitem',{name:l});return B(l)}
async function chooseUI(f,l=/^Open catalog/){let item=await files(l);let [chooser]=await Promise.all([p.waitForEvent('filechooser',{timeout:5000}),act(item)]);rec('file',f);await chooser.setFiles(f);await delay(380);if(await any(dialog())){await seen('open-dialog');echo((await aria()).slice(-800))}}
async function down(l){let item=await files(l);let i=downloads.length;await act(item);for(let k=0;k<14&&downloads.length===i;k++)await delay(75);if(downloads.length===i&&await any(dialog())){await seen('download-dialog');echo((await aria()).slice(-800))}if(downloads.length===i)throw Error('未取得下載 '+l);await delay(100);return downloads[i]}
const cat=()=>down(/^Save copy/),pack=()=>down(/^Language pack/),approve=()=>act(/^Approve/),draft=()=>act(/^Save draft/),history=async undo=>{let l=B(undo?/^Undo/:/^Redo/);await act(l.last())}
function differences(file,name,changes={},src=zh,kind='catalog'){
 let obj=fsRead(file),rows=[],record=(k,w,r)=>rows.push({field:k,expected:w,actual:r,match:JSON.stringify(w)===JSON.stringify(r)})
 let entries=src.entries.map(e=>e.key in changes?{...e,target:changes[e.key],status:'approved'}:e);
 if(kind==='catalog'){
 for(const k of ['format','project','locale','edition'])record(k,src[k],obj[k]);record('entryCount',entries.length,obj.entries?.length);
 record('keys',entries.map(e=>e.key).sort(),obj.entries?.map(e=>e.key).sort());for(const e of entries){let found=obj.entries?.find(z=>z.key===e.key);for(let k of ['key','source','note','target','status'])record(e.key+'.'+k,e[k],found?.[k])}
 }else{record('locale',src.locale,obj.locale);record('keys',entries.map(e=>e.key).sort(),Object.keys(obj.strings||{}).sort());for(let e of entries)record(e.key,e.status==='approved'?e.target:e.source,obj.strings?.[e.key])}
 let counts=kind==='catalog'?['approved','draft','empty'].map(s=>obj.entries.filter(e=>e.status===s).length):null,bad=rows.filter(x=>!x.match);save(dir+'/'+name+'.json',{file,kind,counts,bad,rows});echo(name,counts,bad.slice(0,3));return bad.length===0
}
async function legacy(a,i,first=false){
 if(!first){await start(a,i,'/legacy','original');await act(origEdit());await textIn(tb(),'館員的備註');await draft();await seen('T01-saved',true);await reopen()}
 let snapBefore=await seen('T01-open');await pick('guide.intro');let snapAfter=await seen('T01-inherited',true),retained=await tb().inputValue();await act(tb(),null);await key('End');await key('!');let edited=await tb().inputValue();await seen('T01-can-edit');let ok=retained==='館員的備註'&&edited==='館員的備註!'&&/Draft/i.test(snapAfter)
 check('T01',ok,'同來源先用原版存導言草稿。成品接手讀到「'+retained+'」，在編輯欄末按 ! 後為「'+edited+'」。全新環境原始目錄另見 T02。',['T01-saved.png','T01-open.json','T01-inherited.png','T01-can-edit.json','actions.jsonl'])
}
async function fresh(a,i){await start(a,i,'/main');confirmAnswer=true;await chooseUI(input('catalogs/zh-Hant.json'));await seen('T02-start');const initial=await cat();let same=differences(initial,'T02-fields');put('initial',initial);await filter('Draft');let drafts=await seen('T02-drafts',true);let count=await p.getByRole('listitem').count();await search('Welcome');let rowCount=await p.getByRole('listitem').count();await pick('guide.hello');let hello=await seen('T02-hello',true);let old=await tb().inputValue();check('T02',same&&count===5&&rowCount===1&&old===source('guide.hello').target&&hello.includes('Welcome')&&hello.includes('{guest}')&&hello.includes('guest supplies a first name'),'繁中原卡 20 筆逐欄差異 '+(same?'0':'見明細')+'。草稿篩選 '+count+' 筆，Welcome 搜尋 '+rowCount+' 筆，舊譯「'+old+'」，用途在原文下方。',['T02-start.json','T02-fields.json',initial,'T02-drafts.png','T02-hello.json','T02-hello.png'])}
async function greeting(){
 await textIn(tb(),'午安！');await approve();let bad=await seen('T03-missing',true),kept=await tb().inputValue();await textIn(tb(),greet);await approve();await list();let x=await seen('T03-approved',true);let rowCount=await p.getByRole('listitem').count();
 const match13=x=>/13 (?:of|\/) ?20 approved|13\/20 approved/i.test(x)
 let missing=/Missing \{guest\}/i.test(bad)
 check('T03',missing&&kept==='午安！'&&match13(x)&&!rowCount,'缺少 {guest} 嘗試核准後保留「'+kept+'」，Missing 訊息 '+missing+'。修正後核准數 '+match13(x)+'（13/20），該搜尋草稿剩 '+rowCount+'。',['T03-missing.png','T03-missing.json','T03-approved.json'])
}
async function undoRedo(){
 await history(true);await list();let x=await seen('T04-undo',true),r=await p.getByRole('listitem').count();let y=x.includes('嗨，{guest}！')&&r===1&&/12 of 20 approved/.test(x);
 await history(false);await list();let z=await seen('T04-redo',true),n=await p.getByRole('listitem').count();await search('');await filter('All');let a=await seen('T04-restored');let row=(await p.getByRole('listitem').filter({hasText:'guide.hello'}).innerText()).replaceAll('\n',' ');check('T04',y&&/13 of 20 approved/.test(z)&&n===0&&row.includes(greet)&&/Approved/i.test(row),'復原後 Welcome 草稿 '+r+' 筆，重做後 '+n+' 筆。全清單讀到 '+row+'。',['T04-undo.json','T04-redo.json','T04-restored.json'])
}
async function cards(){await filter('Empty');let count=await p.getByRole('listitem').count();await pick('card.title');await textIn(tb(),card);await draft();await list();let after=await seen('T05-empties');let n=await p.getByRole('listitem').count();await filter('Draft');await seen('T05-drafts');let r=await p.getByRole('listitem').filter({hasText:'card.title'}).innerText();await pick('card.title');await approve();await list();let a=await seen('T05-approved');check('T05',count===3&&n===2&&r.includes(card)&&/13 of 20 approved/.test(after)&&/14 of 20 approved/.test(a),'空白 '+count+' → '+n+'。草稿列「'+r.replaceAll('\n',' ')+'」，核准前後數量及內容見清單與 T06 欄位比對。',['T05-empties.json','T05-drafts.json','T05-approved.json','T06-fields.json'])}
async function rearrange(){await pick('tour.progress');await textIn(tb(),progress);await seen('T06-order',true);await approve();await list();let t=await seen('T06-approved');let file=await cat(),ok=differences(file,'T06-fields',changes);check('T06',ok,'調換兩變數並核准，下載交接稿逐欄對照原卡及三筆指定變更，差異 '+(ok?'0，15 核准、3 草稿、2 空白。':'見明細。'),['T06-order.png','T06-approved.json',file,'T06-fields.json'])}
async function undoClear(){
 await filter('All');if(m)await search('card.title');await pick('card.title');confirmAnswer=true;await act(/^Clear/);await list();let x=await seen('T07-clear'),clear=await p.getByRole('listitem').filter({hasText:'card.title'}).innerText();await history(true);await list();let y=await seen('T07-undo'),restored=await p.getByRole('listitem').filter({hasText:'card.title'}).innerText();if(m)await search('guide.title');await pick('guide.title');await textIn(tb(),'temporary');await seen('T07-temporary');await act(/^Cancel/);await seen('T07-cancel');await reopen();await seen('T07-reopen',true);put('clear',{clear,restored})
}
async function handoff(){
 let file=await cat(),ok=differences(file,'T07-fields',changes);put('catalog',file);let {clear,restored}=get().clear;check('T07',ok&&/Empty/.test(clear)&&restored.includes(card)&&/Approved/.test(restored),'清除後 '+clear.replaceAll('\n',' ')+'；復原 '+restored.replaceAll('\n',' ')+'。暫改館名取消、關頁重開後核對交接稿 '+(ok?'全部一致。':'有差異。'),['T07-clear.json','T07-undo.json','T07-temporary.json','T07-cancel.json','T07-reopen.png',file,'T07-fields.json'])
}
async function receive(){
 let file=get().catalog;await start(alias,v,'/receiver','original');let good=differences(file,'T08-fields',changes);confirmAnswer=true;await chooseUI(path.resolve(file));let x=await seen('T08-open');await act(origEdit());await textIn(tb(),intro);await approve();let y=await seen('T08-edited',true);let outFile=await cat();let ok=differences(outFile,'T08-continued',{...changes,'guide.intro':intro});check('T08',ok&&good&&/16 of 20 approved/.test(y),'原版全新工作階段由選檔器接手，核准導言「'+intro+'」，再下載核對 20 組欄位。'+(ok?'16 條核准，全部一致。':'見欄位差異。'),[file,'T08-open.json','T08-edited.png','T08-fields.json',outFile,'T08-continued.json'])
}
async function visitor(){let file=await pack();put('pack',file);let ok=differences(file,'T09-fields',changes,zh,'pack');check('T09',ok,'在 T07 原分頁輸出語言包，locale、鍵集合及 20 值逐項檢查，'+(ok?'15 筆核准譯文與 5 筆原文均一致。':'存在差異。'),[file,'T09-fields.json','actions.jsonl'])}

async function inIndependent(fn){
 let prev=[c,p,m,alias,size,dir,obs,log,confirmAnswer,v,downloads];c=null
 try{await fn()}finally{if(c)await c.close();[c,p,m,alias,size,dir,obs,log,confirmAnswer,v,downloads]=prev}
}
async function runPhase(name,fn){rec('phase',name);try{await fn();rec('completed',name)}catch(e){let mark='stopped-'+name+'-'+Date.now();rec('stopped',name,e.message);await seen(mark,true);echo(name,alias,v,e.message,await focus(),(await aria()).slice(0,1250),(await aria()).slice(-550));throw e}}
const phases={legacy:()=>legacy(alias,v,true),fresh:()=>fresh(alias,v),greeting,undoRedo,cards,rearrange,undoClear,handoff,receiver:()=>inIndependent(receive),visitor}
async function run(from,to){let keys=Object.keys(phases);for(let k of keys.slice(keys.indexOf(from),to?keys.indexOf(to)+1:undefined))await runPhase(k,phases[k])}

async function guide(){
 let file=get().pack;await start(alias,v,'/visitor','original/guide');await chooseUI(path.resolve(file),'Language pack');await textIn(tb(),'Mina');await act('閱讀故事');let one=await seen('T10-first',true);await act('下一件');let two=await seen('T10-second',true);await act('下一件');let three=await seen('T10-third',true);await act('上一件');let back=await seen('T10-back',true);let readings=[one,two,three,back],samples=[['午安，Mina！','The keeper lit this lantern for the last ferry home.'],[card,'共 3 站，目前第 2 站','紙上的墨與鹽。'],['黃銅鐘','End of tour'],[card,'共 3 站，目前第 2 站','紙上的墨與鹽。']],absent=samples.map((arr,i)=>arr.filter(x=>!readings[i].includes(x)));save(dir+'/T10-read.json',{file,readings,samples,absent});check('T10',!absent.flat().length,'原版導覽載入實際語言包，改名 Mina，第一站展開故事，讀第二站、第三站再返回第二站，'+(absent.flat().length?'缺少 '+absent.flat().join('、'):'指定字串完整。'),[file,'T10-read.json','T10-first.png','T10-second.png','T10-third.png','T10-back.png','actions.jsonl'])
}
async function french(){
 confirmAnswer=true;await chooseUI(input('catalogs/fr.json'));await seen('T11-loaded');let file=await cat(),ok=differences(file,'T11-fields',{},fr);await filter('All');await search('Welcome');let n=await p.getByRole('listitem').count(),a=await seen('T11-search',true);await pick('guide.hello');let r=await tb().inputValue(),b=await seen('T11-hello',true);check('T11',ok&&n===1&&r==='Bienvenue, {guest} !'&&!/[\u4e00-\u9fff]/.test(a+b)&&/fr\b/i.test(a+b),'同一成品從繁中切到法文原卡，20 筆逐欄對照 '+(ok?'一致（15 已核准、3 草稿、2 空白）':'有差異')+'。Welcome 找到 '+n+' 筆，譯文為 '+r,[file,'T11-loaded.json','T11-fields.json','T11-search.json','T11-hello.png'])
}
phases.guide=()=>inIndependent(guide);phases.french=french
async function summary(){echo('checks',alias,v,Object.entries(get()).filter(([k,z])=>k.startsWith('T')&&z.status!=='passed'))}



function inputSeg(events){return events.filter(x=>['key','tap','swipe','native option','text'].includes(x.action[0])).map(x=>x.action)}
async function saw(k){
 const note=source(k),n=queue.indexOf(k)+1,q=p.getByRole('blockquote').last();let a=await q.innerText(),t=await tb().inputValue(),positions=await Promise.all([q.boundingBox(),tb().boundingBox()]),vp0=await vp();let b=await seen('T12-reading-'+n,true);let equal=a.replace(/\s+/g,'')===note.source.replace(/\s+/g,'')&&t===note.target,visible=positions.every(z=>z.x>=0&&z.y>=0&&z.x+z.width<=vp0.width+1&&z.y+z.height<=vp0.height+1)
 let x={k,source:a,target:t,positions,equal,visible,focus:await focus()};echo('核閱',x);rec('read draft',x);if(!equal||!visible)throw Error('未能完整讀取 '+k)
}
async function repeatClose(){
 if(!log.some(x=>x.action[0]==='end approvals'))rec('end approvals');let split=log.findIndex(e=>e.action[0]==='entered'),entry=inputSeg(log.slice(0,split)),review=inputSeg(log.slice(split,log.findIndex(e=>e.action[0]==='end approvals'))),total=entry.length+review.length,base=m?8:24,records=log.filter(x=>x.action[0]==='read draft').map(x=>x.action[1]);if(!fs.existsSync(dir+'/T12-done.png'))await seen('T12-done',true)
 if(alias==='Z07'&&m)await list();if(alias==='Z14'&&await any(B('Catalog')))await act('Catalog')
 let file=await cat(),correct=differences(file,'T12-fields',Object.fromEntries(queue.map(k=>[k,source(k).target])));let j={entry,review,total,base,saving:base-total,correct,records}
 save(dir+'/T12-actions.json',j);put('cost',j)
 let ok=correct&&records.filter(r=>r.equal&&r.visible).length===3&&total<base
 check('T12',ok,'進入 '+entry.length+'，連續校閱 '+review.length+'，合計 '+total+'，同尺寸原版 '+base+'，'+(total<base?'減少 '+(base-total)+' 次':total===base?'維持':'增加 '+(total-base)+' 次')+'。'+(correct?'下載逐欄核對僅三筆狀態變更，15 筆核准、2 草稿。':'檔案有差異。'),['T12-actions.json','actions.jsonl','T12-reading-1.png','T12-reading-2.png','T12-reading-3.png','T12-done.png',file,'T12-fields.json'])
}
async function step25(start=0){
 if(start===0)rec('entered')
 for(let n=start;n<3;n++){
 await saw(queue[n]);if(m)await approve();else {await key('Control+Enter');await delay(170)}
 if(n<2){if(m)await act('Next translation');else {await key('Control+ArrowDown');await delay(170)}}}
 await repeatClose()
}

async function firstPhase(a,i){
 await start(a,i,'/legacy','original');await runPhase('legacy-edit',async()=>{await act(origEdit());await textIn(tb(),'館員的備註');await draft();await seen('T01-saved',true);await reopen()})
}
async function restMain(from){await run(from);await summary();if(!m&&await B('Keyboard shortcuts').isVisible()){await act('Keyboard shortcuts');echo('shortcuts',(await aria()).slice(-1150))}await start(alias,v,'/repeat');echo('T12 start',alias,v,await focus())}
async function nextMain(a,i){await firstPhase(a,i);await restMain('legacy')}
async function next25(from=1){for(let i=from;i<=2;i++){await nextMain('Z25',i);await runPhase('continuous',step25)}}

async function repeatSimple(arrow,first=true){
 if(m&&first)await pick('guide.hello');rec('entered')
 for(let n=0;n<3;n++){
 await saw(queue[n]);if(m)await approve();else {await key('Control+Enter');await delay(160)}
 if(n<2){if(m)await act('Next entry');else {await key(arrow);await delay(160)}}}
 await repeatClose()
}
async function afterRepeat(arrow,follow){
 await runPhase('continuous',()=>repeatSimple(arrow));await mobiles(arrow,follow,v+1)
}
async function mobiles(arrow,follow,from=1){
 for(let i=from;i<=2;i++){await nextMain(alias,i);await runPhase('continuous',()=>repeatSimple(arrow))}
 if(follow)await nextMain(follow,0)
}
async function repeat14(){
 if(m){await filter('Draft');await act(/^Review [0-9]/)}else{
 await key('/');await delay(120);await filter('Draft');await key('Control+Enter');await delay(180)
 if(!await any(tb()))await act(/^Review [0-9]/,'Enter',true)
 }
 rec('entered')
 for(let n=0;n<3;n++){
 if(!await any(tb())){if(m)await act(/^Review [0-9]/);else{await key('Control+Enter');await delay(150)}}
 await saw(queue[n]);if(m)await approve();else {await key('Control+Enter');await delay(160)}
 }
 await repeatClose()
}
async function finishLast(){await runPhase('continuous',repeat14);for(let i=v+1;i<=2;i++){await nextMain('Z14',i);await runPhase('continuous',repeat14)}}
