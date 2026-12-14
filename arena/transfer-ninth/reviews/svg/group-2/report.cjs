const fs=require('node:fs'),path=require('node:path')
const rd=p=>JSON.parse(fs.readFileSync(p,'utf8')),save=(p,x)=>fs.writeFileSync(p,JSON.stringify(x,null,2)+'\n')
const vf=rd('visual.json'),aList=vf.actualOrder,sizeList=[[1440,900],[390,640],[320,480]]
const now=()=>new Date().toISOString(),working='functional/'
function partial(a,i){
 let sub=working+a+'/'+sizeList[i].join('x')+'/',r=rd(sub+'run.json')
 let records=fs.readFileSync(sub+'actions.jsonl','utf8').trimEnd().split('\n').map(s=>JSON.parse(s))
 let count=(rows,p)=>rows.filter(p).length
 function actions(rows){
  return {tab:count(rows,row=>row[1]==='key'&&row[2].endsWith('Tab')),enter:count(rows,row=>row[1]==='key'&&row[2]==='Enter'),touch:count(rows,row=>row[1]==='touch'),mouse:count(rows,row=>row[1]==='click'),touchDrag:count(rows,row=>row[1]==='touchDrag'),key:count(rows,row=>row[1]==='key'),mouseDrag:count(rows,row=>row[1]==='mouseDrag'),download:count(rows,row=>row[1]==='download')}
 }
 let all=actions(records)
 let tasks={},pairs=[['first',e=>e[1]==='screenshot'&&e[2]==='drawing',e=>e[1]==='download'&&e[2]==='extended'],['toSvg',e=>e[1]==='result'&&e[2]==='S03',e=>e[1]==='download'&&e[2]==='extended'],['basic',e=>e[1]==='S07 rendered',e=>e[1]==='download'&&e[2]==='basic'],['document',e=>e[1]==='result'&&e[2]==='S09',e=>e[1]==='result'&&e[2]==='S11'],['receive',e=>e[1]==='result'&&e[2]==='S11',e=>e[1]==='result'&&e[2]==='S12']]
 for(let [name,f,g]of pairs){let start=records.findIndex(f),stop=records.findIndex(g);tasks[name]=start>=0&&stop>=start?actions(records.slice(start+1,stop+1)):null}
 let failed=Object.entries(r.tests).filter(([n,t])=>t.status==='failed').map(x=>x[0])
 return {sub,r,records,stats:{alias:a,viewport:sizeList[i],startedAt:r.startedAt,finishedAt:r.finishedAt,actualViewport:r.actualViewport,firstFailures:failed,recoveryS02:r.recoveryS02,all,tasks}}
}
let list=aList.flatMap(a=>sizeList.flatMap((s,i)=>fs.existsSync(working+a+'/'+s.join('x')+'/run.json')?[partial(a,i)]:[]))
let stats=list.map(x=>x.stats)
save('operations.json',stats)
if(!process.argv.includes('finish')){
 for(let s of stats)console.log(s.alias,s.viewport[0],s.finishedAt||'…',s.firstFailures.join(','),s.recoveryS02?.gone?'recovered':'',s.all.download,JSON.stringify([s.tasks.toSvg?.tab,s.tasks.toSvg?.touch,s.tasks.basic?.tab,s.tasks.basic?.touch]))
 process.exit()
}

const embed=rd('embedding-notes.json')
const links={
 S01:['drawing.png','drawing.txt','extended-text.png'],
 S02:['undo.txt','extended.txt','undo-canvas.txt','redo-canvas.txt','undo-control.txt','redo-control.txt','S02-first-failed.png'],
 S03:['extended.txt','extended-clipboard.txt','extended-text.png'],
 S04:['extended-svg.png','extended-preview-glyphs.json','extended-recovery-svg.png','extended-recovery-preview-glyphs.json'],
 S05:['extended-file.png','extended-file-glyphs.json','extended.txt'],
 S06:['selection.txt','selection-clipboard.txt','selected-1.png','selected-2.png','selected-3.png','receive.json','native-longpress.json','native-longpress.png','screen-longpress.json','screen-longpress.png'],
 S07:['embedded.png','receive.json','extended.txt'],
 S08:['basic.txt','basic-clipboard.txt','basic-text.png','basic-svg.png','basic-preview-glyphs.json','correct-basic-svg.png','correct-basic-preview-glyphs.json'],
 S09:['basic-file.png','basic-file-glyphs.json','first-again-file-glyphs.json','basic.txt','extended.txt'],
 S10:['marked.txt','back.txt','marked-svg.png','back-svg.png','marked-file-glyphs.json','back-file-glyphs.json','marked-preview-glyphs.json','back-preview-glyphs.json','correct-marked-svg.png','correct-back-svg.png','correct-marked-preview-glyphs.json','correct-back-preview-glyphs.json','correct-marked-file-glyphs.json','correct-back-file-glyphs.json'],
 S11:['reopened.txt','reopened-preview-glyphs.json','default.txt','empty-ui.txt','default-empty.png','desk.txt','desk-svg.png','desk-file-glyphs.json','desk-preview-glyphs.json'],
 S12:['share-list.png','share.txt','received.png','received.txt','fork.txt','fork-svg.png','fork-file-glyphs.json','recipient-change.txt','recipient-change-svg.png','recipient-change-file-glyphs.json']
}
const outputs={S05:['extended'],S06:['extended'],S07:['extended'],S09:['extended','basic'],S10:['marked','back','correct-marked','correct-back'],S11:['desk'],S12:['fork','recipient-change']}
const notes=(a,w,id,r)=>{
 let t=r.tests[id]
 let sep=w===390?'箭頭接在框底':'框與箭頭之間有一空白行'
 if(id==='S07')return {status:r.embedReview.rendered&&embed[a]?'passed':'unobserved',observation:embed[a]+' '+sep+'，同檔以 img 插入空白文件，接收器 1440 × 1220。'}
 if(!t)return {status:'unobserved',observation:'受阻後未有可觀察的結果。'}
 let suffix=''
 if(id==='S01')suffix='。'+sep+'，11 行各 20 格。'
 if(id==='S02'&&r.recoveryS02)suffix='。關閉匯出時焦點在工具列，直接 Ctrl+Z 後箭頭還在。回畫布後驗證復原 '+r.recoveryS02.gone+'、重做 '+r.recoveryS02.restored+'。首筆保留。'
 if(id==='S05')suffix='。讀回單一實體檔，原生文字符號與座標另見字元記錄。'
 if(id==='S06'&&w!==1440)suffix='。手機下載原檔以桌面接收器複製。'
 if(id==='S09')suffix='。第二份 11 行，每行 22 格，包含空格。'
 if(id==='S11')suffix='。同來源、同工作階段，關閉原分頁後另開，再切換檔案。'
 return {status:t.status,observation:t.observation+suffix,observedAt:t.at}
}
const trimStatus=(xs)=>xs.includes('failed')?'failed':xs.every(x=>x==='passed')?'passed':xs.includes('blocked')?'blocked':'unobserved'
const config=rd('functional-environment.json')
const target=rd('../../review-format.json')
let subject={...target,group:2,requestedModel:null,requestedReasoning:null,environment:{...config,visual:rd('visual-environment.json'),firstRead:fs.readFileSync('start.utc','utf8').trim(),judgingRead:fs.readFileSync('functional-start.utc','utf8').trim(),headless:true,disabledGPU:true,locale:'en-US',deviceScaleFactor:1,serviceWorkers:'block',network:'同一個 127.0.0.1 來源，封鎖其他來源。接收 SVG 的工作階段僅以原下載檔回應 image/svg+xml。',actionDetails:'actions.jsonl 逐步記錄，桌面 Tab、Enter、文字及快捷鍵，滑鼠作圖。手機觸控點選、八段拖曳與外接鍵盤。Z26 手機點觸原生選單以方向鍵輸入。',readback:'各尺寸獨立開檔。S06、S07 在 1440 × 1220 桌面另開下載原檔，拖選與 Ctrl+C、img 兩寬，另保留手機長按選字紀錄。',viewportRecords:stats.map(s=>({alias:s.alias,viewport:s.viewport,actual:s.actualViewport})),order:aList},products:[]}
let retained=[]
for(let a of aList){
 let product={alias:a,majorDataLoss:{observed:false,evidence:[]},checks:[]}
 for(let test of target.products[0].checks){
  const id=test.id
  let data=sizeList.map(viewport=>{
   let x=list.find(l=>l.stats.alias===a&&l.stats.viewport[0]===viewport[0])
   const {sub,r}=x
   let obs=notes(a,viewport[0],id,r)
   let evidence=['run.json','replay.json','actions.jsonl',...(id>='S04'?['xml-readback.json']:[]),...links[id]].map(k=>sub+k).filter(f=>fs.existsSync(f))
   for(let k of outputs[id]||[])if(r.outputs[k+'-file']?.file)evidence.push(r.outputs[k+'-file'].file)
   if(r.reviewCorrection?.[id]!==undefined){
    if(id==='S04')evidence.push(r.outputs['extended-recovery-file'].file)
    if(id==='S08')evidence.push(r.outputs['correct-basic-file'].file)
    evidence.push(sub+'before-correction.json',sub+'correction.json',sub+id+'-first-failed.png')
    retained.push({alias:a,viewport,id,firstInstrumentReading:{...obs},firstActualSVGView:r.reviewCorrection[id],evidence,reason:'Z31 文字頁也有下載，首筆未切換至 SVG，原畫面與儀器讀數保留，另記同一 Desk 上首次點選 SVG preview 後的實測。'})
    obs={status:r.reviewCorrection[id]?'passed':'failed',observation:'首筆自動檢測停在文字模式。首次切換 SVG preview 後，'+({S04:'實際 extended 預覽與下載完整相符。',S08:'basic、# hash 之文字與剪貼簿、逐行預覽及原檔一致。',S10:'X7 出現在預覽與檔案，復原後均消失，原圖完整。'})[id],reviewerCorrection:sub+'correction.json',initialInstrumentStatus:r.tests[id].status}
   }
   return {viewport,...obs,evidence}
  })
  const status=trimStatus(data.map(t=>t.status))
  let summary=data.map(x=>x.viewport[0]+' '+x.status).join('、')
  product.checks.push({id,status,observation:summary,evidence:data.map(x=>x.evidence[0]),designatedViewportObservations:data})
 }
 subject.products.push(product)
}
save('first-instrument-observations.json',retained)
subject.savedAt=now()
subject.order=aList
subject.reviewerCorrections='first-instrument-observations.json'
subject.originalFocusComparison='supplement/stock-focus/run.json'
let attempts=structuredClone(subject)
for (const hit of retained){
 const pc=attempts.products.find(p=>p.alias===hit.alias).checks.find(c=>c.id===hit.id)
 const k=pc.designatedViewportObservations.findIndex(o=>o.viewport[0]===hit.viewport[0])
 pc.designatedViewportObservations[k]={viewport:hit.viewport,...hit.firstInstrumentReading,evidence:hit.evidence}
 pc.status=trimStatus(pc.designatedViewportObservations.map(q=>q.status))
 pc.observation='首筆儀器觀察。含停在純文字頁的定位錯誤。'
}
attempts.scope='儀器首筆值。Z31 桌面 S04、S08、S10 當時停在純文字頁，實際 SVG 操作依 results.json。'
save('instrument-first.json',attempts)
save('results.json',subject)
for(let product of subject.products)console.log(product.alias,product.checks.map(c=>c.id+':'+c.status).join(' '))

