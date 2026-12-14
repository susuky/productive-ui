const {aliases,sizes,wait,write,read,time,withBrowser,fs,path}=require('./common.cjs'),controls=require('./controls.cjs'),{execFileSync}=require('child_process');
const {A,B,C}=read('../../judging/queries.json'),expected=read('independent.json')
const D={name:'Notes — 回訪',rename:'Notes — 回訪 (105)',sql:'SELECT note FROM bookings WHERE booking_id = 105;'}
const verifySQL="SELECT booking_id,status,paid_twd,COALESCE(note,'[NULL]') AS note,(SELECT COUNT(*) FROM people) AS people,(SELECT COUNT(*) FROM workshops) AS workshops,(SELECT COUNT(*) FROM bookings) AS bookings,(SELECT COUNT(*) FROM confirmed_roster) AS confirmed,(SELECT SUM(paid_twd) FROM bookings) AS total FROM bookings WHERE booking_id=105;"
const selected='SELECT COUNT(*) AS workshop_count FROM workshops;',dual='SELECT * FROM absent_review_probe;\n'+selected,desc=B.currentSQL.replace('ORDER BY booking_id;','ORDER BY booking_id DESC;')
const alias=process.argv[2],dest=process.argv[3]||'core',first=Number(process.argv[4]||1),last=Number(process.argv[5]||12)
const cellRows=rows=>[Object.keys(rows[0]),...rows.map(r=>Object.values(r).map(x=>x==null?'[NULL]':String(x)))]
async function journey(fresh,v){
 const [width,height]=v,mobile=width<500,a=alias,size=v.join('x'),dir=dest+'/'+a+'/'+size+'/',H=dir+'H.json';
 fs.mkdirSync(dir,{recursive:true})
 let b,ui,id,ref,ev,checks=[],log=[],errors=[]
 const L=s=>b.L(s),K=k=>b.K(k),body=()=>L('body').innerText(),rows=()=>L('#result tr').evaluateAll(rr=>rr.map(tr=>Array.from(tr.cells,e=>e.textContent)))
 function check(test,description){if(!test)errors.push(description)}
 function same(x,y,description){check(JSON.stringify(x)===JSON.stringify(y),description+' Got '+JSON.stringify(x).slice(0,230))}
 async function screen(name){const f=dir+id+'-'+name+'.png';await b.snap(f);ev.evidence.push(f)}
 const output=(name,obj)=>{const f=dir+name;write(f,obj);ev.evidence.push(f)}
 async function use(url,ctx=null){log.push((ctx?'Reopen same origin, same browser context ':'Fresh browser context ')+url);b=await fresh(v,url,ctx);ui=controls(b,log);ev.views.push(await b.metrics())}
 async function end(){if(b){await b.close();b=null}}
 async function runCase(n,fn){
  if(n<first||n>last)return
  id='SW'+String(n).padStart(2,'0');ref=dir+id+'.json';if(fs.existsSync(ref))throw Error('Existing evidence '+ref)
  log=[];errors=[];ev={id,alias:a,size,viewport:v,configuredViewport:v,actualViewport:null,visualViewportScale:null,started:time(),views:[],actions:log,evidence:[ref],details:{},errors}
  if(b){ui=controls(b,log);ev.views.push(await b.metrics())}
  try{const note=await fn();ev.observation=errors.length?errors.join(' / '):note;ev.status=errors.length?'fail':'pass'}
  catch(e){
   ev.firstException=e.stack.replace(/\x1b\[[0-9;]*m/g,'').slice(0,1650);ev.observation=errors.concat([e.message.split('\n')[0]]).join(' / ');ev.status=errors.length?'fail':'blocked';
   console.log(a,size,id,'-----',ev.firstException.slice(0,460),log.slice(-3));
  }
  if(b&&!b.p.isClosed()){
   Object.assign(ev,await b.metrics())
   if(ev.status!=='pass'){ev.finalVisibleText=await body();await screen('first-blocked');console.log(ev.finalVisibleText.slice(-440))}
  }else if(ev.views.length)Object.assign(ev,ev.views[ev.views.length-1])
  ev.finished=time();write(ref,ev);checks.push(ev);console.log(a,size,id,ev.status,ev.observation.slice(0,180))
 }
 async function snapshot(name){ev.details[name]={editor:await ui.text(),result:await ui.result(),text:(await body()).slice(0,1700)}}
 async function inspect(file,stage){
  ev.evidence.push(file)
  const x=JSON.parse(execFileSync('python3',['verify.py',file,stage],{encoding:'utf8'}))
  output(path.basename(file)+'.parsed.json',x)
  if(stage==='sql'){check(x.sqlMatches&&x.rowsMatch,'A2 SQL 或查詢結果不符');return x}
  check(x.databaseMatches,stage+' 資料庫內容不符')
  if(stage!=='orig'){
   check(x.draftsMatch,stage+' 草稿欄位不符');check(x.currentMatches,stage+' 目前草稿不符 '+x.current)
  }
  return x
 }
 async function dump(name,stage){let f=dir+name+'.json';await ui.send(f);return inspect(f,stage)}
 async function sql(text,label,expectedRows){
  await ui.editor(text);same(await ui.text(),text,'編輯器文字不符');await ui.run();await wait(120)
  let rr=await rows();ev.details[label]={sql:text,rows:rr}
  if(expectedRows)same(rr,expectedRows,'原生結果不符 '+label)
  return rr
 }
 async function schema(label){
  await ui.hit('#show-tables');await wait(80);const tables=await rows()
  for(let t of ['people','bookings','workshops'])check(tables.some(y=>y.map(z=>z.trim()).includes(t)),'缺少 table '+t)
  await ui.hit(ui.by('#result button','workshops'));await wait(70)
  const cols=await rows();for(let col of ['workshop_id','title','starts_on','capacity','fee_twd'])check(cols.some(y=>y.includes(col)),'缺少欄位 '+col)
  ev.details[label]={tables,columns:cols}
 }
 async function choose(name,text){await ui.choose(name);if(text)same(await ui.text(),text,'切換後草稿不符 '+name)}
 async function remove(){
  if(a==='Y15'){await ui.hit('#edit-query');await ui.hit('#remove-query')}
  if(a==='Y01')await ui.hit('#remove-query')
  if(a==='Y06'){await ui.hit('#more');await ui.hit(ui.by('button:visible','Remove query'))}
  if(a==='Y34'){await ui.hit('#more');await ui.hit('#remove')}
  await wait(120)
 }
 async function verify(updated){
  await ui.add('Verification','',verifySQL)
  await ui.run();await wait(120);const out=await rows()
  ev.details.verification={sql:verifySQL,rows:out}
  same(out,[['booking_id','status','paid_twd','note','people','workshops','bookings','confirmed','total'],updated?['105','confirmed','900','已補款, café','8','5','17','12','10900']:['105','waitlisted','0','[NULL]','8','5','17','11','10000']],'Verification 原生查詢不符')
  await screen(updated?'verification-H':'before-update');await remove()
 }
 async function receive(file){await use('index.html');await ui.receive(file);ev.evidence.push(file)}
 async function filter(){
  await ui.browse();let f=L('input:visible[placeholder*="ind"],input:visible[type="search"],input:visible[placeholder*="earch"],input:visible[placeholder*="ilter"]').first()
  if(await f.isVisible()){await ui.enter(f,'Attendance');await wait(120);ev.details.filtered=(await body()).slice(0,1350);await screen('filter');check(!ev.details.filtered.includes(B.name)&&!ev.details.filtered.includes(C.name),'過濾後仍顯示其他草稿')}
  else ev.details.noVisibleFilter=(await body()).slice(0,1400)
  if(mobile&&!ev.details.filtered){await K('Escape');log.push('Esc close list')}else if(mobile){let close=L('button:visible[aria-label*="lose"],button:visible[title*="lose"]').last(); if(await close.isVisible())await ui.hit(close);else{await K('Escape');log.push('Esc close list')}}
 }
 async function downloadSQL(){
  let target=a==='Y15'?'#download':a==='Y01'?'#download-query':a==='Y34'?'#download-sql':'button[title="Download current query"]:visible'
  if(mobile&&(a==='Y06'||a==='Y34')){await ui.hit('#more');target=a==='Y34'?'#export-query':ui.by('button:visible','Download query')}
  const f=dir+'A2.sql',name=await ui.download(f,()=>ui.hit(target));check(name.endsWith('.sql'),'原生下載副檔名不符');return inspect(f,'sql')
 }

 await runCase(1,async()=>{
  for(const ext of ['sql','sqlite']){
   await use(mobile?'#fixtures/workshop.'+ext:'index.html')
   if(!mobile){await ui.upload('../../fixtures/workshop.'+ext,()=>ui.hit(L('label:visible').filter({hasText:/open file/i}).first()))}
   await snapshot(ext+'Opened')
   check((await body()).includes('workshop.'+ext),'檔名不符 '+ext)
   await schema(ext+'Schema')
   await ui.editor('SELECT * FROM absent_review_probe;');await ui.run();await wait(100)
   ev.details[ext+'Error']=(await body()).slice(-350);check(/no such table: absent_review_probe/i.test(ev.details[ext+'Error']),'原生錯誤訊息不符')
   for(let t of ['people','workshops','bookings','confirmed_roster']){
    const array=expected.original[t],fields=Object.keys(array[0]).map(k=>k==='note'?"COALESCE(note,'[NULL]') AS note":k)
    await sql('SELECT '+fields.join(', ')+' FROM '+t+';',ext+'_'+t,cellRows(array))
   }
   await screen(ext+'-view')
   if(mobile){log.push('Open site/settings.html');await b.go('settings.html')}
   else{await ui.hit(L('a:visible').filter({hasText:/settings/i}).first());await wait(150)}
   ev.details[ext+'Settings']={url:b.p.url(),title:(await body()).slice(0,65),views:await b.metrics()}
   if(!b.p.url().includes('settings.html')){log.push('Open site/settings.html directly');await b.go('settings.html');ev.details[ext+'DirectSettings']=b.p.url()}
   check((await body()).includes('Settings'),'Settings 未開啟')
   await ui.hit(L('a:visible').filter({hasText:/back/i}).first());await wait(150)
   await L('#editor').waitFor({state:'visible'});ev.details[ext+'Return']=b.p.url()
   await end()
  }
  return (mobile?'手機共同來源網址':'桌面原生選檔')+'開啟 .sql、.sqlite。原生表格逐格比對 8 / 5 / 17 列與 11 列檢視，含 Unicode、NULL。可查看欄位、SQL 錯誤與設定並返回。'
 })
 await runCase(2,async()=>{
  await end();await use('#fixtures/workshop.sqlite')
  await ui.editor(A.originalSQL);await ui.save(A.name,A.note)
  await snapshot('unexecuted');same(await ui.text(),A.originalSQL,'A 原始文字不符')
  check(!(await ui.result()).includes('paid_twd'),'儲存時已出現 A 結果')
  await dump('A-unexecuted','first')
  await ui.run();await wait(140);await snapshot('executed')
  same(await rows(),cellRows(expected.resultsOriginalA),'A 原生執行不符');await screen('A-run')
  return '未執行的 A 與雙行筆記已保存，儲存未出現 A 結果。按 Run 得 1 林若晴、2 Alex Lin、5 Alex Lin，各 900。'
 })
 await runCase(3,async()=>{
  await ui.add(B.originalName,B.note,B.currentSQL);await choose(A.name,A.originalSQL)
  await ui.editor(A.currentSQL);await choose(B.originalName,B.currentSQL);await snapshot('B')
  check(!(await ui.result()).includes('booking_id'),'切換執行 B')
  await choose(A.name,A.currentSQL);await snapshot('A2')
  check(!(await ui.result()).includes('1250'),'切換執行 A2')
  await dump('two-drafts','pair');await screen('A2')
  return 'B 保存獨立文字和筆記；A 的 workshop_id 改為 12 後來回切換，兩份 SQL 與筆記逐字相符。未出現兩者的查詢結果。'
 })
 await runCase(4,async()=>{
  await choose(B.originalName,B.currentSQL);await ui.save(B.name,B.note,true);await remove()
  await snapshot('removed');await screen('removed')
  check((await body()).includes('Undo'),'沒有 Undo');await ui.hit(ui.by('button:visible','Undo'));await wait(100)
  await snapshot('restored');if(await ui.text()!==B.currentSQL)await choose(B.name,B.currentSQL)
  await choose(A.name,A.currentSQL);await dump('restored','undo')
  return 'B 更名 Unpaid — review 後刪除並按 Undo，B 名稱、SQL、筆記復原，A2 和底層資料完整。'
 })
 await runCase(5,async()=>{
  await ui.add(C.name,C.note,dual);same(await ui.text(),dual,'雙語句原文不符')
  await K('Control+End');for(const ch of selected)await K('Shift+ArrowLeft')
  log.push('Ctrl+End, Shift+Left × '+selected.length)
  const selectionText=await b.p.evaluate(()=>String(getSelection()));ev.details.selectionBeforeExecution=selectionText
  if(selectionText!==selected)throw Error('Selection differs: '+selectionText)
  await K('Control+Enter');log.push('Ctrl+Enter');await wait(180)
  ev.details.selectedResult=await rows();same(ev.details.selectedResult,[['workshop_count'],['5']],'選取執行失敗');await screen('selected-run')
  await schema('workshops');await choose(A.name,A.currentSQL);await dump('after-selection','sw05')
  return '執行前原生選取範圍恰為第二句，Ctrl+Enter 得 workshop_count=5。Tables 可開 workshops 五個欄位，返回 A 保留原文與雙行筆記。'
 })
 await runCase(6,async()=>{
  await choose(C.name,dual);await ui.editor(C.currentSQL);await choose(A.name,A.currentSQL)
  await verify(false);await choose(C.name,C.currentSQL);await ui.run();await wait(160)
  await snapshot('explicitUpdate');same(await rows(),cellRows(expected.resultsAfter.C),'UPDATE 回傳第 105 筆不符');await screen('explicit-update')
  await choose(A.name,A.currentSQL);await dump('before-close','H')
  return '切換未觸發 UPDATE，105 維持 waitlisted / 0 / NULL。明確 Run 後僅 105 變成 confirmed / 900 / 已補款, café，檢視 12 列、總額 10900，A/B/C 與目前 A 正確。'
 })
 await runCase(7,async()=>{
  let ctx=b.c;await wait(420);log.push('Close H tab');await b.p.close();await use('index.html',ctx)
  await snapshot('reopen');same(await ui.text(),A.currentSQL,'重開時不是 A2');await screen('reopened')
  await verify(true);await choose(A.name,A.currentSQL);await dump('after-reopen','H')
  return '關閉頁籤後以同來源 index.html 重開，直接回到 A2。臨時 Verification 查得 105 已更新、8 / 5 / 17 / 12 及 10900。移除後三份草稿與資料完整。'
 })
 await runCase(8,async()=>{
  await filter();let x=await dump('H','H')
  return (ev.details.filtered?'以 Attendance 縮小查詢清單':'清單未提供可見篩選')+'後，下載的 JSON 包含完整三份 SQL／筆記、目前 A、SQLite 三表與檢視；每列均與獨立 H 相符。'
 })
 await runCase(9,async()=>{
  await snapshot('beforeSqlDownload');const q=await downloadSQL();await snapshot('afterSqlDownload')
  same(await ui.text(),A.currentSQL,'下載後 A 文字不同');same(ev.details.beforeSqlDownload.result,ev.details.afterSqlDownload.result,'下載後結果改變')
  return '原生 UTF-8 .sql 逐字保留 A2 註解及 workshop_id=12。Python sqlite3 在獨立 H 副本得 3、4、8，各 1250；畫面結果與草稿未變。'
 })

 await runCase(10,async()=>{
  await end();await receive(H);await snapshot('received');same(await ui.text(),A.currentSQL,'匯入目前草稿不是 A2')
  await choose(B.name,B.currentSQL);await ui.run();await wait(150);ev.details.unpaid=await rows()
  same(ev.details.unpaid,cellRows(expected.resultsAfter.B),'B 未付款名單不符');await screen('received-unpaid')
  await verify(true);await choose(A.name,A.currentSQL);await dump('received','H')
  return '乾淨環境直接匯入實際 H.json。B 原生查詢得 104、109、112、115、117，Verification 確認 105 更新與檢視 12 筆，再匯出保留全部原文、筆記、目前 A 與 H 資料。'
 })
 await runCase(11,async()=>{
  if(!b)await receive(process.argv[7] ? process.argv[7]+'/'+a+'/'+size+'/H.json':H)
  const nav=controls(b,log,true);await nav.add(D.name,'',D.sql)
  await nav.choose(A.name);same(await nav.text(),A.currentSQL,'鍵盤選回 A 有誤')
  await nav.choose(D.name);same(await nav.text(),D.sql,'鍵盤選回 D 有誤')
  await nav.reach(L('#editor'));await K('Control+Enter');log.push('Ctrl+Enter');await wait(100)
  ev.details.note=await rows();same(ev.details.note,[['note'],['已補款, café']],'D 查詢結果不符')
  await screen('keyboard-run')
  await nav.save(D.rename,'',true);await nav.choose(A.name);same(await nav.text(),A.currentSQL,'D 更名後 A 有誤')
  await snapshot('AafterKeyboard');await screen('keyboard-return')
  const states=log.filter(t=>t.focus);ev.details.tabCount=states.reduce((n,s)=>n+s.tabCount,0);ev.details.reachedControls=states.length;ev.details.focusAttention=states.filter(t=>!t.focus.visible||!t.focus.onScreen)
  log.push('End keyboard workflow. Inspect ordinary JSON export by visible control.');await dump('after-keyboard','keyboard')
  return '鍵盤新增及重選 D、Ctrl+Enter 得「已補款, café」、只改名 D，回到 A2。實際 Tab '+ev.details.tabCount+' 次，詳細到達位置與焦點見紀錄。'
 })
 await runCase(12,async()=>{
  await end();await receive(H)
  same(await ui.text(),A.currentSQL,'觸控初次匯入非 A2');await choose(B.name,B.currentSQL);await ui.editor(desc)
  await choose(A.name,A.currentSQL);await choose(B.name,desc);await snapshot('descendingDraft')
  check(!(await ui.result()).includes('booking_id'),'未執行的 B 出現結果')
  await dump('descending','touch');await end()
  await receive(dir+'descending.json');same(await ui.text(),desc,'再匯入 B 非降序')
  await choose(A.name,A.currentSQL);await choose(B.name,desc);await snapshot('receivedDescending');await screen('received-desc')
  await dump('after-touch','touch')
  return (mobile?'兩個全新觸控環境':'兩個全新桌面指標環境')+'用原生選檔、切換、修改 B 降序但不執行，再匯出匯入。B 降序與 A2 保留，全部筆記、資料和檢視相符。'
 })
 await end()
}
withBrowser(alias,async fresh=>{const subset=sizes.filter(v=>!process.argv[6]||process.argv[6].split(',').includes(String(v[0])));await Promise.all(subset.map(v=>journey(fresh,v)))})

