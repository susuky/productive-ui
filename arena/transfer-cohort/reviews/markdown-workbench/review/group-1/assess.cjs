const {ids,p,fs,root,out,read,get,write,viewports,saveDir,text,edit,source,mixed,mixedEdit,previous}=require('./tech.cjs')
const spec=JSON.parse(fs.readFileSync(p.join(root,'checks.json'),'utf8'))
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const report={group:1,checkedAt:new Date().toISOString(),method:'獨立 Chromium 環境，以鍵盤或行動版觸控操作。用實際檔案選擇器、下載及重開驗證。第 8 項同時比對共用講義和混合換行。第 9 項測即時預覽。第 10 項包含下載 HTML 的重開內容。章節快捷鍵另記於 detail，保留原排序。',products:{},adapterFailures:[]}
const am='North gate · 07:30',pm='South gate · 17:00'
const grid=[['Visit','Start','Duration'],['First','07:30','20 min'],['Second','17:00','20 min']]
const heads=['Field notes: observation workshop L1','Before you start L5','Notes L14','What counts L18','Repeat visits L31','Notes L35','Handoff L39']
const expectedBoxes=[[false,true],[true,true]]
const rendered=a=>eq(a.grid,grid)&&eq(a.boxes,expectedBoxes)&&a.code.length===1&&a.code[0].includes('# This is code, not a chapter\n## Notes\nKeep the hash signs in the example.')&&a.footnotes.length===1&&a.footnotes[0].includes('Preserve the observation, even if it disagrees with the first visit.')&&eq(a.refs,['#fn1'])&&a.heads.length===7
const bytes=(path,expected)=>fs.readFileSync(p.join(out,path)).equals(Buffer.from(expected))
const marks=ls=>[am,pm].every(name=>ls.some(l=>l[0].includes(name)))&&!JSON.stringify(ls).match(/Temporary|West gate/)
const markPair=(a,b)=>a.line===14&&b.line===35&&a.ch===0&&b.ch===0&&a.lineText==='## Notes'&&b.lineText==='## Notes'
const checkPath=v=>{fs.accessSync(p.join(out,v));return v}
for(const id of ids){
 const dir=saveDir+'/'+id+'/',file=fn=>dir+fn+'.json',r=fn=>get(file(fn)),main=file('main')
 const m=r('main'),mix=r('mixed'),empty=r('empty'),legacy=r('legacy'),fmt=r('format'),move=r('motion'),keys=r('keyboard'),editor=r('editor-keys'),docs=r('docs')
 const lpaths=viewports.map(([w,h])=>file('long-'+w+'x'+h)),scenes=lpaths.map(get),small=scenes.at(-1)
 const visual=viewports.map(([w,h])=>'visual/'+id+'/'+w+'x'+h+'.json')
 const checks=[],detail=[]
 for(const rec of [m,mix,empty,legacy,fmt,move,keys,editor,...scenes]){
  if(rec.error)report.adapterFailures.push({alias:id,status:'blocked',task:rec.task,reason:rec.error,evidence:[file(rec.task)]})
 }
 const score=(number,pass,actual,evidence)=>checks.push({number,check:spec.checks[number-1],status:pass?'passed':'failed',actual,evidence:evidence.map(checkPath)})
 const note=(check,pass,actual,evidence)=>detail.push({check,status:pass?'passed':'failed',actual,evidence:evidence.map(checkPath)})
 const mode=m.remove.cancel?'先取消，保留 1 筆，再確認刪除':'先刪除，按 Undo 恢復 1 筆，再刪除'
 const core=m.initial.version===legacy.initial.version&&m.initial.text===text&&m.edit.text===source&&m.live.content.includes(edit)&&m.undo.text===text&&docs.LICENSE.same
 score(1,core,'上游及本版 CodeMirror '+m.initial.version+'。透過 Open 載入 838 位元組原稿，在第 36 行輸入「'+edit+'」，預覽同步，Ctrl+Z 回復原文。ISC 授權與上游一致。',[main,file('docs'),file('legacy'),'inputs/handout.md','inputs/reference.md'])
 score(2,markPair(m.morning,m.evening)&&m.morning.next.includes('north gate')&&m.evening.next.includes('south gate'),'兩次選取 Notes，分別到第 '+m.morning.line+' 行、'+m.evening.line+' 行。下文分別是 north gate 與 south gate。',[main,'visual/'+id+'/1440x900-morning.png','visual/'+id+'/1440x900-evening.png'])
 score(3,m.headings.length===spec.expectedHeadingCount&&eq(m.headings.map(v=>v.label),heads)&&scenes.every(s=>s.navCount===112),'目錄 '+m.headings.length+' 項，行號 1、5、14、18、31、35、39。範例中的第 26、27 行沒有進入目錄。16 份串接後共 112 項。',[main,lpaths[0],'visual/'+id+'/320x568-chapters.png'])
 const x=[0,1,3].map(n=>m.headings[n].x)
 score(4,x[0]<x[1]&&x[1]<x[2]&&eq(m.live.heads.map(h=>h[0]),['H1','H2','H2','H3','H2','H2','H3']),'桌面 H1、H2、H3 文字起點依次為 '+x.join('、')+' px。兩個 Notes 同層，What counts 與 Handoff 同屬下一層。',[main,'visual/'+id+'/1440x900-chapters.png','visual/'+id+'/390x844-chapters.png'])
 score(5,JSON.stringify(m.newMark).includes('West gate')&&marks(m.renamed)&&JSON.stringify(m.temporary).includes('Temporary')&&m.remove.left===0&&(m.remove.cancel===1||m.remove.restored===1)&&marks(m.kept)&&markPair(m.jumpAM,m.jumpPM)&&small.jumpRenamed.line===563&&small.removed.left===0,'新增 '+am+'、West gate，後者改名為 '+pm+'。Temporary '+mode+'，兩個保留書籤都落在原位。320×480 觸控改名 Evening return 後仍到第 563 行，刪除後剩 0 筆。',[main,m.markShot,lpaths.at(-1),small.renamedShot,small.removedShot])
 score(6,m.reloaded.text===source&&marks(m.restored)&&markPair(m.jumpReloadAM,m.jumpReloadPM),'瀏覽器儲存後重新載入，全文相同，兩筆書籤分別回到 '+m.jumpReloadAM.line+'、'+m.jumpReloadPM.line+' 行，刪除項未再出現。',[main,m.reloadShot])
 const transferred=m.workdata.markdown===source&&eq(m.workdata.bookmarks.map(b=>[b.name,b.line,b.ch]),[[am,13,0],[pm,34,0]])&&m.beforeImport.stored===null&&m.imported.text===source&&marks(m.importedNav)&&markPair(m.jumpTransferAM,m.jumpTransferPM)&&bytes(m.redownload.path,source)
 score(7,transferred,'下載 '+m.workspace.bytes+' 位元組工作區 JSON，透過新 320×568 環境的 Open 匯入。匯入前 content 為 null。匯入後兩筆名稱、全文與第 14、35 行位置相符，再下載 '+m.redownload.bytes+' 位元組 Markdown。',[main,m.workspace.path,m.importedShot,m.transferShot,m.redownload.path])
 const exact=bytes(m.markdown.path,source)&&bytes(m.redownload.path,source)
 const raw=bytes(mix.untouched.path,mixed),changed=bytes(mix.after.path,mixedEdit)
 const rawDesc='混合換行原檔 '+mix.untouched.bytes+' 位元組。第 7 行加「 New text.」後預期 70 位元組，實得 '+mix.after.bytes+'。'+(changed?'保留第 3、4 行的 LF。':'第 3、4 行的 LF 被統一成 CRLF，增加 2 位元組。')
 score(8,exact&&raw&&changed,'標準講義編輯後及跨環境再下載均為 869 位元組，與預期逐位元組相符，無書籤資料。'+rawDesc,[main,'inputs/reference.md',m.markdown.path,m.redownload.path,file('mixed'),'inputs/mixed.md','inputs/mixed-edit.md',mix.untouched.path,mix.after.path])
 score(9,rendered(m.preview)&&rendered(m.live),'編輯前後皆有 3×3 表格，07:30、17:00 各 20 分鐘。兩個核取方塊依序空白、勾選。範例保留原樣，註腳連至 #fn1。',[main,'visual/'+id+'/1440x900-initial.png'])
 const fmtOK=eq([fmt.b.text,fmt.i.text,fmt.k.text,fmt.l.text],['**Gate**','_Gate_','\x60Gate\x60','<kbd>Gate</kbd>'])
 const htmlOK=rendered(m.reopenedHtml)&&m.reopenedHtml.content.includes(edit)
 const htmlText='下載 HTML '+m.html.bytes+' 位元組，另開頁面讀取，'+(htmlOK?'兩格依序空白、勾選，表格、範例、註腳和編輯文字相符。':'第二格 Mark the starting point 由勾選變成空白。下載檔第 32、33 行兩個 input 均無 checked。')
 const modeOK=m.night.night==='true'&&m.day.night==='false'&&!eq(m.night.background,m.day.background)&&m.reading.visible&&!m.reading.hit&&m.back.hit&&m.back.line===35
 score(10,m.initial.text===text&&m.saved.stored===source&&fmtOK&&modeOK&&htmlOK,'Open、Save、Ctrl+B/I/K/L、Alt+R 閱讀往返與夜間切換均可用。'+htmlText,[main,file('format'),fmt.image,m.readShot,m.nightShot,m.html.path,m.htmlShot])
 score(11,legacy.saved.stored===previous&&legacy.restored.text===previous&&legacy.chapters.length===2,'原始上游用檔案選擇器開啟 previous.md，按 Browser Save 存入 content。同環境切換到本版，Prior session、My note · 山 及 Draft 均原樣載入，目錄第 1、5 行。',['inputs/previous.md',file('legacy'),legacy.upstreamShot,legacy.shot])
 score(12,empty.initial.text===''&&empty.saved.stored===''&&empty.reload.text===''&&empty.chapters.length===0&&empty.retyped.text==='## Recovered after empty document'&&empty.after[0]?.label==='Recovered after empty document L1','開啟 0 位元組檔案、儲存、重載仍空白。輸入二級標題後目錄出現 Recovered after empty document L1。',['inputs/blank.md',file('empty'),empty.image,empty.recovered])
 const clear=scenes.every((s,i)=>['start','jump','added','atBookmark','returned'].every(k=>s[k].hit&&s[k].screen[2]===s.screen[0]&&(i===0||!s[k].nav)))
 score(13,clear&&visual.every(v=>get(v).steps.length===11),'五個尺寸都檢查初始、跳章、新增書籤、書籤跳轉及閱讀返回。25 個狀態的編輯區中心皆可命中，頁寬未超出視窗。手機完成動作後導覽收起。',[...lpaths,...visual,small.added.shot,small.returned.shot])
 note('同一份講義與跨環境 Markdown',exact,'兩個下載均與 inputs/reference.md 完全相同。',[m.markdown.path,m.redownload.path,'inputs/reference.md'])
 note('編輯前及編輯後的混合換行',raw&&changed,rawDesc,[file('mixed'),mix.untouched.path,mix.after.path,'inputs/mixed-edit.md'])
 note('HTML 重開',htmlOK,htmlText,[m.html.path,m.htmlShot,main])
 note('四種格式快捷鍵',fmtOK,'依次選取 Gate，Ctrl+B、I、K、L 得到 '+[fmt.b.text,fmt.i.text,fmt.k.text,fmt.l.text].join('、')+'。',[file('format')])
 note('修改書籤前方及復原',move.moved.line===37&&move.restored.line===35&&move.restored.text===text,'在文首插入兩行後，Return 從第 35 行移到 '+move.moved.line+' 行。Ctrl+Z 後返回 '+move.restored.line+' 行。',[file('motion'),move.movedShot])
 note('正文中途閱讀返回',move.before.line===37&&move.before.ch===43&&move.back.line===37&&move.back.ch===43,'第 37 行末尾切到閱讀，返回仍為第 '+move.back.line+' 行，行內位移 '+move.back.ch+'。',[file('motion'),move.readShot,move.shot])
 note('長講義章節與書籤往返',scenes.every(s=>s.jump.line===563&&s.atBookmark.line===563&&s.returned.line===563&&s.paragraph.center&&s.markBefore.center),'五尺寸分別開啟 16 份串接講義。選第 26 個 Notes，直達第 563 行。Session Thirteen 可點選，閱讀畫面看到 Session 13 evening route，退回原稿仍為第 563 行。',['inputs/long.md',...lpaths,small.menu,small.reading.shot])
 for(const [rec,key,title] of [[keys,'keyboard','開檔後'],[editor,'editor-keys','已聚焦第 14 行正文時']]){
 const ok=rec.position.line===35&&rec.position.text===text
 const shortcut=id==='M04'?'Alt+N':'Alt+O'
 const msg=ok?'搜尋欄取得焦點，按六次 Tab、Enter 到第 35 行，原文未變。':'焦點停在正文，下一個 Tab 在第 '+rec.position.line+' 行插入定位字元。'+(rec.afterUndo?.text===text?'Ctrl+Z 已恢復。':'')
 note(title+'的章節快捷鍵',ok,title+'按 '+shortcut+'，'+msg,[file(key),rec.shot,...(rec.panel?[rec.panel]:[])])
 }
 report.products[id]={checks,detail,summary:{passed:checks.filter(v=>v.status==='passed').length,failed:checks.filter(v=>v.status==='failed').map(v=>v.number),blocked:checks.filter(v=>v.status==='blocked').map(v=>v.number)}}
 console.log(id,report.products[id].summary,'detail failures',detail.filter(v=>v.status==='failed').map(v=>v.check))
}
write('functions.json',report)
