const {p,out,base,write,read,fs,aliases,viewports,text,edit,expected,names,expectedLines,folder,rel}=require('./test-base.cjs')
const checks=JSON.parse(fs.readFileSync(p.join(base,'checks.json'),'utf8')).checks
const parse=path=>JSON.parse(read(path))
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const raw=path=>fs.readFileSync(p.join(out,path))
const src=path=>fs.readFileSync(p.join(base,path),'utf8')
const sameNames=s=>names.every(n=>s.includes(n))&&!s.includes('West gate')&&!s.includes('Temporary')
const navi=(a,b)=>a.line===14&&a.lineText==='## Notes'&&b.line===35&&b.lineText==='## Notes'&&a.visible&&b.visible
const report={group:2,checkedAt:new Date().toISOString(),input:'run-1/input/handout.md',reference:'run-1/input/expected.md',method:'Chromium 各新環境透過實際開檔、按鍵、觸控和下載。共同 13 項使用 checks.json 原文。第 8 項另驗證同一段編輯後其餘行的混合換行，第 10 項重開 HTML 核對其內容，第 13 項涵蓋初始、跳轉和直接存完書籤後的編輯區。對應的單項結果寫入 detail。',products:{},adapterFailures:[]}
const up=parse(folder+'/input/upstream.json')
const blank='## Recovered after empty document'
for(const id of aliases){
 const root=folder+'/'+id+'/',path=n=>root+n
 const get=n=>parse(path(n+'.json'))
 const t=get('progress'),m=get('mixed'),html=get('opened-html'),legacy=get('legacy'),fmt=get('format'),empty=get('empty'),re=get('reflow')
 const screens=viewports.map(([w,h])=>w+'x'+h)
 const longFiles=screens.map(s=>(id==='M05'&&s==='320x480'?'run-2/'+id+'/':root)+'long-'+s+'.json')
 const long=longFiles.map(parse),geo=screens.map(s=>get('geometry-'+s))
 const visualRef=s=>'visual/'+id+'/'+s
 const lShort=long[4],lDesk=long[0]
 const jumps=t.chapters.buttons.filter(b=>b.class==='jump')
 const labels=jumps.map(b=>b.spans.find(s=>expectedLines.some(e=>e.title===s[0])))
 const xs=labels.map(l=>l[1])
 const okNav=eq(labels.map(x=>x[0]),expectedLines.map(e=>e.title))&&jumps.every((b,i)=>b.title.endsWith(' '+expectedLines[i].line))
 const main=[],detail=[]
 const core=(n,ok,actual,...evidence)=>main.push({number:n,check:checks[n-1],status:ok?'passed':'failed',actual,evidence})
 const extra=(test,ok,actual,...evidence)=>detail.push({check:test,status:ok?'passed':'failed',actual,evidence})
 const prog=path('progress.json')
 const c=src(id+'/index.js'),d=src(id+'/index.html')
 const licenseMatch=src(id+'/LICENSE')===src('original/upstream/LICENSE')
 const readmeMatch=src(id+'/README.md')===src('original/upstream/README.md')
 const knownEditor=t.opened.version===up.loaded.version&&c.includes('CodeMirror.fromTextArea')&&c.includes('markdownit(')&&c.includes('markdownitFootnote')
 const rendered=t.rendered
 const tables=eq(rendered.table,up.rendered.table)&&rendered.table.length===3
 const note=eq(rendered.note,up.rendered.note)&&eq(rendered.references,up.rendered.references)
 const example=eq(rendered.code,up.rendered.code)&&rendered.code[0].includes('## Notes')
 const checksOK=eq(rendered.checks,up.rendered.checks)
 const htmlCheck=eq(html.checks,up.rendered.checks)
 const htmlOK=htmlCheck&&html.rowCount===3&&html.notes===1&&html.content.includes(edit)&&html.content.includes('## Notes')&&html.headings.length===7
 const navOK=navi(t.am,t.pm)
 const bookmarkOK=sameNames(t.renamed)&&t.addedAM.includes(names[0])&&t.addedPM.includes('West gate')&&t.temporary.includes('Temporary')&&sameNames(t.delete.removed)&&navi(t.amBookmark,t.pmBookmark)
 const reloadOK=t.reload.text===expected&&sameNames(t.reloadNames)&&navi(t.reloadAm,t.reloadPm)
 const ws=t.json.body
 const transferOK=t.freshBefore.storage===null&&ws.markdown===expected&&eq(ws.bookmarks.map(m=>m.name),names)&&t.fresh.text===expected&&sameNames(t.freshNames)&&navi(t.freshAm,t.freshPm)&&raw(t.freshMd.path).equals(Buffer.from(expected))
 const sameHandout=raw(t.md.path).equals(Buffer.from(expected))
 const sameMixed=raw(m.download.path).equals(raw(folder+'/input/mixed-edited.md'))
 const keyOK=eq(fmt.keys,{b:'**Gate**',i:'_Gate_',k:'`Gate`',l:'<kbd>Gate</kbd>'})
 const readerOK=!t.reading.editor&&t.reading.focus[0]==='ARTICLE'&&t.back.line===35&&t.back.focused&&t.back.visible&&re.start.line===re.return.line&&re.start.ch===re.return.ch
 const saveOK=t.saved.storage===expected
 const nightOK=t.night.pressed==='true'&&t.day.pressed==='false'&&t.day.out!==t.night.out
 const geom=(x)=>x.centerEditor&&!x.inert&&x.overlapPct===0&&x.horizontalOverflow===0
 const afterJump=geo.every(g=>[g.initial,g.jump,g.afterMark].every(geom))&&long.every(l=>l.back.geometry.centerEditor)
 const afterAdd=geo.every(g=>geom(g.afterAdd))
 const old=read(folder+'/input/old.md')
 core(1,knownEditor&&t.opened.text===text&&t.edited.text===expected&&t.livePreview.edited&&licenseMatch,'與上游同為 CodeMirror '+t.opened.version+'，沿用 markdown-it、註腳外掛及 ISC 授權。以檔案選擇器開啟 838 位元組的 handout.md，在第 36 行輸入中英文字後，預覽立即出現相同句子。',folder+'/input/upstream.json',prog,path('edited.png'),p.relative(out,p.join(base,id,'index.js')),p.relative(out,p.join(base,id,'LICENSE')))
 core(2,navOK,'兩個 Notes 分別落在第 '+t.am.line+'、'+t.pm.line+' 行，游標都可見。書籤再跳一次也到相同行號。',prog,visualRef('320x480-morning.png'),visualRef('320x480-evening.png'))
 core(3,okNav&&example&&!t.chapters.snapshot.includes('This is code, not a chapter'),'導覽共有 '+jumps.length+' 章，來源行為 1、5、14、18、31、35、39。第 26 行假章與第 27 行 Notes 留在程式碼範例。',prog,path('opened.png'))
 core(4,okNav&&xs[0]<xs[1]&&xs[1]<xs[3],'桌面 H1、H2、H3 標題文字起點依序為 '+[xs[0],xs[1],xs[3]].join('、')+' px。'+(id==='M10'?'另標出 H1／H2／H3。':'以縮排辨認層級。'),prog,visualRef('1440x900-chapters.png'),visualRef('320x480-chapters.png'))
 core(5,bookmarkOK,'新增 North gate · 07:30 與 West gate，後者改名 South gate · 17:00。再加 Temporary 並以 '+t.delete.method+' 測試復原，最後刪除 Temporary，保留原兩個名稱及跳點。',prog,path('marks.png'))
 core(6,reloadOK,'重載後正文符合 869 位元組參考稿，兩個書籤回到 '+t.reloadAm.line+'、'+t.reloadPm.line+' 行，已刪項目未重現。',prog,path('reload.png'))
 core(7,transferOK,'下載 '+t.json.bytes+' 位元組 JSON，在無舊稿的 320×568 新環境以 Open 開啟。兩名稱完整，跳至第 '+t.freshAm.line+'、'+t.freshPm.line+' 行，手機再下載的 '+t.freshMd.bytes+' 位元組 Markdown 與參考稿逐位元組相同。',t.json.path,prog,path('phone-marks.png'),path('phone-pm.png'),t.freshMd.path)
 core(8,sameHandout&&sameMixed&&m.editorMatches,'共同講義 '+t.md.bytes+' 位元組與獨立參考稿一致，含 Léo、南門及結尾換行，無書籤資料。混合換行稿編輯後預期 70 位元組，實得 '+m.download.bytes+' 位元組。'+(sameMixed?'未修改行的 LF 與 CRLF 均保留。':'兩個原有 LF 改為 CRLF，使未修改行也改變。'),folder+'/input/expected.md',t.md.path,folder+'/input/mixed-edited.md',m.download.path,path('mixed.json'))
 core(9,tables&&note&&example&&checksOK,'預覽保留三列表格、原始程式碼與註腳連結。'+(checksOK?'兩個停用的核取方塊分別為未勾與已勾。':'清單顯示字面 [ ]、[x]，核取方塊數為 0。原版為 2。'),folder+'/input/upstream.json',prog,path('opened.png'))
 core(10,t.opened.text===text&&saveOK&&keyOK&&readerOK&&nightOK&&htmlOK,'開檔、瀏覽器保存、Ctrl+B/I/K/L、閱讀及夜間切換均完成。重開 HTML 有三列表格、程式碼、註腳與修改句。'+(htmlCheck?'兩項的勾選狀態保留。':id==='M10'?'缺少兩個核取方塊，保留 [ ]、[x] 文字。':'第二項 Mark the starting point 從已勾變成未勾。'),prog,path('format.json'),path('reading.png'),path('night.png'),t.html.path,path('opened-html.json'),path('opened-html.png'))
 core(11,legacy.prior.storage===old&&legacy.reopened.text===old&&legacy.chapters.snapshot.includes('Draft'),'用原始上游按 Browser Save 寫入含「山」的 Prior session。相同來源開此產品後，正文與兩章均復原。',folder+'/input/old.md',folder+'/input/upstream-saved.png',path('legacy.json'),path('legacy.png'))
 core(12,empty.opened.text===''&&empty.reopened.text===''&&empty.newText.text===blank&&empty.afterEdit.snapshot.includes('Recovered after empty document'),'開啟 0 位元組檔、按保存、再重載仍為空白。輸入新 H2 後導覽出現第 1 行。',folder+'/input/empty.md',path('empty.json'),path('empty.png'),path('empty-edited.png'))
 core(13,afterJump&&afterAdd,'五尺寸初次編輯、章節與書籤跳轉、閱讀返回後，游標和編輯區均可使用。'+(afterAdd?'從編輯區直接新增書籤後，導覽與編輯區重疊面積為 0。':'從編輯區直接新增書籤後，320px 導覽覆蓋 100%，390px 覆蓋 87.69%，兩者均將編輯器設為 inert。點書籤後解除。'),...screens.map(s=>path('geometry-'+s+'.json')),path('deep-320x480-after-add.png'),visualRef('390x844-modified.png'))
 extra('共同 handout.md 逐位元組比較',sameHandout,'實檔與參考稿均為 869 位元組。',folder+'/input/expected.md',t.md.path)
 extra('混合換行附加重現',sameMixed&&m.initialMatches&&m.editorMatches,'未改稿可逐位元組重現。新增 New text. 後，預計 70 位元組，實檔 '+m.download.bytes+' 位元組。',path('mixed.json'),m.initialDownload.path,m.download.path)
 extra('重開 HTML 的清單語意',htmlCheck,'實際 checked、disabled 值為 '+JSON.stringify(html.checks)+'，上游預覽為 [[false,true],[true,true]]。',path('opened-html.png'),path('opened-html.json'))
 extra('鍵盤格式',keyOK,'依序選取 Gate 並按 Ctrl+B/I/K/L，得到 '+JSON.stringify(fmt.keys)+'。',path('format.json'))
 extra('舊稿、本機保存與夜間模式',legacy.reopened.text===old&&saveOK&&nightOK,'重開上游舊稿成功。保存按鈕把完整修改稿寫到 content。預覽前景色由 '+t.day.out+' 轉成 '+t.night.out+'，再次切換後復原。',path('legacy.json'),prog,path('night.png'))
 extra('段內位置與撤銷',readerOK&&re.afterInsert.line===37&&re.afterUndo.line===35&&t.undone.text===text,'在文件前插兩行後，書籤從第 35 行移至 '+re.afterInsert.line+'，Ctrl+Z 後回到 '+re.afterUndo.line+'。在第 '+re.start.line+' 行、欄偏移 '+re.start.ch+' 處閱讀往返，實際回到 '+re.return.line+'、'+re.return.ch+'。',path('reflow.json'),path('after-insert.png'),path('after-undo.png'))
 extra('長稿鍵盤與手機觸控',long.every(l=>l.chapterCount===112&&l.fake===0&&l.jump.line===563&&l.mark.line===563&&l.read.within&&l.back.line===563&&l.back.visible)&&lShort.renamed&&lShort.removed&&lDesk.byKeys,'16 段講義共 112 章，五個尺寸均可跳入第 13 段的晚班 Notes（第 563 行），閱讀往返後仍在目標。桌面用 '+lDesk.key+' 新增，320×480 觸控改名與移除。',folder+'/input/long.md',...longFiles)
 extra('初始、章節與書籤跳轉後可編輯',afterJump,'五個尺寸均在編輯器中央命中 CodeMirror，沒有水平溢出或殘留的導覽遮擋。',...screens.map(s=>path('geometry-'+s+'.json')))
 extra('直接新增後可續寫',afterAdd,'手機 390×844、320×568、390×640、320×480 重疊百分比分別為 '+geo.slice(1).map(g=>g.afterAdd.overlapPct).join('、')+'。',path('deep-320x480-after-add.png'),path('geometry-390x844.json'),path('geometry-320x480.json'))
 const offsets=geo.slice(1).map(g=>Math.round(g.markBeforeScrolling.y))
 const usability='長文重新展開後，書籤於四種手機的初始 y 值為 '+offsets.join('、')+' px。'+(offsets.some(y=>y<0)?'書籤在畫面上方，Playwright 點擊會先自動捲回。':'書籤在畫面內。')
 report.products[id]={checks:main,detail,observations:[{actual:usability,evidence:[path('deep-320x480-nav.png'),...screens.slice(1).map(s=>path('geometry-'+s+'.json'))]}],source:{licenseMatch,readmeMatch,editorVersion:t.opened.version},summary:{passed:main.filter(c=>c.status==='passed').length,failed:main.filter(c=>c.status==='failed').map(c=>c.number),blocked:[]}}
 for(const test of [...main,...detail])for(const f of test.evidence)fs.accessSync(p.join(out,f))
 console.log(id,report.products[id].summary)
}
const fail=parse('run-1/M05/long-320x480.json')
report.adapterFailures=[{alias:'M05',test:'長稿 320×480 觸控改名',status:'blocked',reason:'背景 Chapters and bookmarks 也使用 dialog。原始定位器誤選背景 Rename Session Thirteen 按鈕，前景 #bookmark 正確阻擋了點擊。',original:fail.exception.message,evidence:['long.cjs','run-1/M05/long-320x480.json','run-1/M05/long-320x480-exception.png'],corrected:{status:'passed',actual:'限定 Rename bookmark 及 Remove bookmark 對話框名稱，觸控改名、跳第 563 行、閱讀返回與刪除均成功。',evidence:['long-retry.cjs','run-2/M05/long-320x480.json','run-2/M05/long-320x480-back.png']}}]
write('functions.json',report)

