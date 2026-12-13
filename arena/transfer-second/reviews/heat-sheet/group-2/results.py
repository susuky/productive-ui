from parse import *
from datetime import datetime,timezone
defs=read(base/'checks.json')['checks']
frozen=read('first-judgments.json')
result={'task':'heat-sheet','group':2,'reviewer':frozen['reviewer'],'testedAt':datetime.now(timezone.utc).isoformat(),'tokens':None,'cost':None,'products':{}}
for q in qs:
 f='acceptance/'+q+'/'
 d=read(f+'parsed.json')
 a=read(f+'intake.json')
 w=read(f+'draft.json')
 cases=[]
 def add(status,why,*ev):
  n=len(cases)+1
  cases.append(dict(number=n,check=defs[n-1],status=status,actual=why,evidence=list(ev)))
 def verified(*keys):
  return 'passed' if all(not d[k]['errors'] for k in keys) else 'failed'
 rejection={'Q18':'要求有效的 Riverside Club Meet JSON','Q35':'提示 Invalid file，要求 Heat Sheet 匯出的 JSON','Q09':'要求 Heat Sheet 匯出的完整 Riverside Club Meet JSON','Q14':'顯示 Could not import meet，要求 Heat Sheet 匯出的 JSON'}[q]
 add('failed','在全新情境透過 Import meet 實送 original/entries.csv，'+rejection+'。另送原始 meet.json 亦被拒絕。內附 20 筆、兩項賽事及 14 位選手核對一致，含 S001、S007、兩個空白時間與 North, Masters。原始 CSV 未載入。',f+'intake.json',f+'intake-entries.csv.png',f+'intake-meet.json.png',f+'intake-original.json',f+'intake-after.json',f+'parsed.json')
 add(verified('intake-original'),'依原始資料獨立排道，逐筆符合。50 公尺第一組依道次為 010、006、003、011、007、012；第二組為 008、002、004、009、001、005。100 公尺第一組僅第三、四道有 006、014，第二組為 013、001、004、002、005、003。畫面均先顯示第一組。',f+'intake-original.json',f+'edit-e100.png','visual/'+q+'-1440x900-initial.png',f+'parsed.json')
 add(verified('edit-time'),'E50-S001 改為 00:31.95，留在第二組第五道。S007 仍為第一組第五道 00:36.15。20 筆泳道不變，100 公尺八筆全數維持原樣。',f+'edit-time.json',f+'parsed.json',f+'edit.json')
 lane='退賽者的 heat 和 lane 清空，prior_heat、prior_lane 保留 1、2。' if q=='Q18' else '退賽者保留 heat 1、lane 2，status 為 scratched。'
 add(verified('edit-scratch','edit-undo-scratch'),'第一組第二道空出。'+lane+'Undo 後 S006 在原位恢復 00:35.60，20 筆與改時後相同。',f+'edit-scratch.json',f+'edit-undo-scratch.json','visual/'+q+'-1440x900-edited.png',f+'parsed.json')
 add(verified('edit-swap','edit-undo-swap','downloaded'),'S001 到第一組第三道、S003 到第二組第五道，各出現一次。Undo 後兩人回到原位，保留 00:31.95 及 S006 退賽記錄。另在新環境匯入後重做撤回。',f+'edit-swap.json',f+'edit-undo-swap.json','transfer/'+q+'.json',f+'parsed.json')
 add(verified('edit-reseed'),'先更正、退賽與手動互換，再從 Reseed 確認重排。50 公尺第一組為 012、007、003、011、010、空道，第二組最快六人。排除 S006，原退賽位置有記錄。100 公尺八筆不變。',f+'edit-reseed-confirm.png',f+'edit-reseeded.png',f+'edit-reseed.json',f+'parsed.json')
 draft={'Q18':'泳道標示 Draft，點選後讀回草稿','Q35':'重開直接帶回原編輯視窗','Q09':'點有 Draft 標示的 S001 重讀草稿','Q14':'有 Resume 入口，S001 列也保留 Draft'}[q]
 s=verified('draft-draft','downloaded') if w['resumedTime']=='01:11.72' and d['draft-draft']['event']=='E100' else 'failed'
 add(s,'完成 50 公尺換道後關閉頁面再開，改時與換道均保留。另在 100 公尺輸入 01:11.72，未按 Save 即關頁，重開仍在 100 公尺。'+draft+'。', 'continue/'+q+'-reopened.png',f+'draft-reopened.png',f+'draft-resumed.png',f+'draft-draft.json',f+'draft.json')
 s=verified('downloaded','draft-draft','draft-continued','draft-undone') if w['transferredTime']=='01:11.72' else 'failed'
 add(s,'在乾淨情境匯入實際下載的 JSON，讀回 E100-S001 草稿 01:11.72。儲存後撤回至 01:12.30，E50 的改時、退賽及互換均保留。20 筆原始身分逐欄相符。','continue/'+q+'-meet.json','transfer/'+q+'.json',f+'draft-draft.json',f+'draft-transferred.png',f+'draft-continued.json',f+'draft-undone.json',f+'parsed.json')
 add(verified('csv'),'以 Python csv.DictReader 解析實際下載。20 筆與 14 位選手逐一比對，兩筆 North, Masters、兩筆空白時間均保留。S001 為 00:31.95，S003 在第二組第五道。'+lane,'continue/'+q+'.csv',f+'parsed.json','parse.py')
 printnote={'Q18':'退賽者列在組表後，標有 H1 L2。','Q35':'第一組第二道分列 Vacant 和 Scratched。','Q09':'第二道標 Vacant (scratch)，表末有原組道與退賽者，另有 Finish 欄。','Q14':'第一組第二道用刪除線、Open 與 SCRATCH 保留退賽姓名。'}[q]
 add(verified('pdf'),'兩頁各一項賽事、兩組六道。檢閱逐頁圖，並從 PDF 文字逐筆核對姓名、泳道、隊別、時間及退賽狀態。'+printnote,'continue/'+q+'.pdf','print/'+q+'-1.png','print/'+q+'-2.png','print/'+q+'.txt',f+'parsed.json')
 evidence=[]
 status='passed'
 for dim in ['1440x900','390x844','320x568','390x640','320x480']:
  stem=q+'-'+dim
  r=read('reach/'+stem+'.json')
  if r.get('error') or '31.95' not in r['ui'] or any(r[z]['overflow'] for z in ['initial','edited']):status='failed'
  evidence.extend(['visual/'+stem+'-initial.png','visual/'+stem+'-edited.png','reach/'+stem+'.json'])
 touches={'Q18':'小螢幕浮動訊息暫覆列尾。','Q35':'交換結果列在底端，保留兩位選手編號。','Q09':'手機提示的 Undo 會換行並暫蓋部分泳道列，主資料欄寬足夠。','Q14':'320×480 首屏只露出一道完整資料，向下滑可讀其餘各道。'}[q]
 add(status,'桌面以 Tab 導覽和 Enter 觸發，四個手機尺寸均實際觸控改時、退賽與互換。主資料和識別碼沒有水平裁切。'+touches,*evidence)
 add('failed','新情境直接開啟固定名單。Entries 只提供既有名單，沒有開空白賽事或新增報名入口。Import meet 拒收原始 CSV 和 meet.json，只能讀回既有名單的完整存檔。以先前匯出的原始賽事 JSON 還原 20 筆成功。',f+'intake-entries.png',f+'intake-entries.csv.png',f+'intake.json',q+'-files.txt',f+'draft-restored.json',f+'parsed.json')
 result['products'][q]={'checks':cases}
 print(q,len(cases),[c['number'] for c in cases if c['status']!='passed'])
write('functions.json',result)
