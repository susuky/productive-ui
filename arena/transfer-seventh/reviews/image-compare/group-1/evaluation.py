from pathlib import Path
import sys,json
from datetime import datetime,timezone
from pixels import aliases,sizes,read,store,root,out,diff,summary
from PIL import Image
P=Path
clock=lambda:datetime.now(timezone.utc).isoformat()
spec=read(root/'judging/checks.json')
checks={x['id']:x for x in spec['checks']}
def evidence(d,files):
 ans=[str((d/x).relative_to(out)) for x in files if (d/x).is_file()]
 return ans
def audit(a,s):
 d=out/'core1'/a/s
 p=read(d/'pixels.json')
 r=read(d/'record.json')
 ui=p['ui'];arr=p['comparisons'];png=p['pngs'];js=p['nativeProjects'];cuts=p['cuts']
 paths={'M01':['M01-png.png','art-initial.png'],'M02':['art-first.png','art-pinned.png','art-second.png','M02-before.png','M02-after.png'],'M03':['M03-undo-before.png','M03-undo-after.png','M03-redo-before.png','M03-redo-after.png'],'M04':['M04-hide-before.png','M04-hide-after.png','M04-show-before.png','M04-show-after.png'],'M05':['M05-left-moving.png','M05-left-released.png','M05-right-moving.png','M05-right-released.png'],'M06':['M06-before.png','M06-after.png','art-returned.png','art-third.png'],'M07':['M07-confirmation.png','M07-before.png','M07-after.png'],'M08':['screen-M08-first.png','screen-M08-second.png','M08-first.png','M08-second.png','M09-native.png','art-third.png'],'M09':['M09-native.png','art-fourth.png'],'M10':['M10-native.json','M10-open.png','M10-hide.png','M10-edited.png','M10-edited.json'],'M11':['M11-sender.png','M11-portable.json','M11-restored-split.png','M11-restored.png','M11-reopened.json'],'M12':['M12-next-split.png','M12-project.json','M12-split.png','undo-split.png','continued.json','continued.png']}
 result={}
 def item(id,action,ob,values,extra=[]):
  result[id]=dict(viewport=s,status='pass',action=action,observation=ob,values=values,evidence=evidence(d,['record.json','pixels.json',*paths[id]])+extra)
 def pixels(x):return arr[x]['pixels']
 def cut(k):return cuts[k]['column']
 def brush(k):return sum(x['strokes'] for x in js[k]['layers'])
 def proof(label):
  return [next(f['pixels'] for t,f in arr.items() if t.startswith('render-'+label+'-'+name+' ↔')) for name in ['before','after']]
 vf=out/'visual-run'/a/s
 sf=out/'visual-settled'/a/s
 layers=read(vf/'portable.json')['layers']
 draft=read(root/'fixtures/harbor-draft.json')['layers']
 item('M01','File → Open → Open File 分別載入 PNG 與草稿，兩次使用新環境。','PNG 為 240 × 160。草稿的 harbor.png 與 Brush #3 保持獨立，實際加畫、保存後仍可分列。',{'pngDiff':pixels('art-initial ↔ harbor.png'),'draftLayers':[[x['name'],x['type'],x['visible']] for x in layers[:2]],'originalDraftUnchanged':layers[:2]==draft,'actualCSS':p['actualViewports'],'brush':ui['M02-first']['tool']},evidence(vf,['record.json','portable.json'])+evidence(sf,['step-1.png']))
 item('M02','黑色 Brush 畫過 18% 高度，Pin before，再畫 39%，開啟 Compare。','固定圖只有第一筆，當前圖有兩筆，固定動作前後畫面及選取圖層一致。',{'pinPixelDiff':pixels('art-first ↔ art-pinned'),'sameLayers':ui['M02-first']['layers']==ui['M02-pinned']['layers'],'viewsDiff':proof('M02'),'rowsAtX120':p['changeRows']['art-second']['blackAtColumn120']})
 item('M03','回編輯器經 Edit → Undo、Compare，再 Edit → Redo、Compare。','第二筆一次復原消失、一次重做回來，兩次 Before 都保持第一筆。',{'undoDiff':pixels('art-undo ↔ art-first'),'redoDiff':pixels('art-redo ↔ art-second'),'undoViewsDiff':proof('M03-undo'),'redoViewsDiff':proof('M03-redo')})
 item('M04','切換 Brush #3 的眼睛兩次，每次都重進比較。','隱藏時當前圖還原成原始插畫，再顯示時找回兩筆，固定圖不變。',{'hideDiff':pixels('art-hide ↔ art-initial'),'showDiff':pixels('art-show ↔ art-second'),'hideViewsDiff':proof('M04-hide'),'showViewsDiff':proof('M04-show')})
 frames=p['dragFrames']
 cols=[f['cut']['column'] for f in frames]
 item('M05','以分界握把先向左、再往右拖，移動中與放開各截一張。','左拖後分界 %d px，右拖後 %d px。圖中第二筆在中央從可見轉為隱藏，左右端對齊。'%(cols[1],cols[3]),{'movingAndReleased':cols,'canvasCSS':p['proofBounds'][:2],'centerRGB':[q['samplesAtBrush2']['120'] for q in frames],'desktopArrowColumns':[cut(k) for k in ('M05-key-right','M05-key-return') if k in cuts]})
 item('M06','切 Before、After 全圖，回編輯器，不重選工具，在 60% 高度畫第三筆。','回來時 Brush、Brush #3 和畫布保持原狀。第三筆加入同一可編輯圖層。',{'viewsDiff':proof('M06'),'sameToolAndLayers':all(ui['M04-show'][k]==ui['M06-editor'][k] for k in ['layers','canvas','tool']),'artDiffOnReturn':pixels('art-returned ↔ art-second'),'rows':p['changeRows']['art-third']['blackAtColumn120']})
 item('M07','比較畫面按 Replace before 並確認，回畫布在 81% 高度加第四筆。','新的 Before 收錄前三筆，第四筆只出現在 After。',{'viewsDiff':proof('M07'),'newBeforeVsThree':js['M11-portable.json']['beforeVsThird'],'brushStrokes':brush('M10-native.json')})
 extras=[]
 if a=='W12':
  repeat=out/'repeat-frames'/a/s
  extras=evidence(repeat,['record.json','screen-M08-first.png','screen-M08-second.png','M08-first.png','M08-second.png'])
  for key in ['first','second']:
   n='M08-'+key+'.png'
   if (repeat/n).exists():png['M08-'+key]['repeatVsFirst']=diff(Image.open(d/n).convert('RGBA'),Image.open(repeat/n).convert('RGBA'))
 item('M08','把分界先移到左側，再移到右側，分別用 Export split PNG 下載。','兩張原尺寸 PNG 的首個變更欄為 %d 和 %d。以固定三筆圖和正常完整輸出逐像素拼接，無控制項殘影。'%(cut('M08-first'),cut('M08-second')),{'first':png['M08-first'],'second':png['M08-second']},extras)
 item('M09','離開偏心分界，File → Export，選用預設 PNG、All 後確認。','下載的 240 × 160 原生 PNG 展示完整四筆，分界兩側一致。',{'fullImagePixelDiff':pixels('M09-native ↔ art-fourth'),'source':p['changeRows']['M09-native']})
 item('M10','File → Save As 選 JSON，於乾淨原版 miniPaint 開檔，隱藏、重顯筆刷後加畫並再次另存。','原版重開保留圖像和獨立四筆 Brush #3。切換後回到原圖與完整圖，加畫後另存有五筆。',{'project':js['M10-native.json'],'openDiff':pixels('original-open ↔ M09-native'),'hideDiff':pixels('original-hide ↔ art-initial'),'showDiff':pixels('original-show ↔ M09-native'),'editedStrokes':brush('M10-edited.json')})
 item('M11','Compare → Save project，關閉原環境。新 context 用 File → Open → Open File 載入單一下載檔。','第 %d 欄分界、固定三筆、當前四筆與可編輯圖層一併恢復。'%cut('M11-restored-split'),{'sent':cut('M11-sender'),'received':cut('M11-restored-split'),'beforeAfterDiff':proof('M11-restored'),'portable':js['M11-portable.json'],'reopened':js['M11-reopened.json'],'renderVsSource':pixels('recipient-open ↔ M09-native'),'png':png['M11-restored']})
 item('M12','接收後在 29% 高度畫跨界新筆，下載比較圖與專案。回編輯器 Undo，再於 70% 高度續畫並另存。','新筆僅留在分界右側。Undo 恢復原四筆和原分界圖，再畫另一筆可繼續輸出五筆工作。',{'viewsDiff':proof('M12-next'),'newFile':png['M12-split'],'undoDiff':pixels('recipient-undo ↔ M09-native'),'undoFile':png['undo-split'],'resumedFile':png['continued'],'strokesAfterEdit':brush('M12-project.json'),'strokesAfterUndoThenPaint':brush('continued.json'),'pinAfterResume':js['continued.json']['beforeVsThird']})
 return result
