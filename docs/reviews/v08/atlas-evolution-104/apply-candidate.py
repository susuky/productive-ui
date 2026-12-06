from pathlib import Path
import json,difflib
ROOT=Path('/home/nvidia/ping/productive-ui')
DOC=ROOT/'docs/reviews/v08/atlas-evolution-104'
STAGE=ROOT/'.artifacts/atlas-evolution-104/source'
changes=[]
def change(path,replacements,append=''):
 p=STAGE/path
 text=(DOC/'preimages'/path).read_text()
 for old,new in replacements:
  assert text.count(old)==1,(path,old[:90],text.count(old))
  text=text.replace(old,new)
 text+=append
 p.write_text(text)
 changes.append(path)
change('apps/web/src/components/TodayOverview.tsx',[
 ("const value=(v:number|null|undefined)=>", "const eventTime=(row:UIContext['rows'][number])=>String(row.kind==='sessions'?(row.data.recordedAt||row.data.startAt||row.createdAt):(row.data.occurredAt||row.data.startAt||row.createdAt));\nconst value=(v:number|null|undefined)=>"),
 (".sort((a,b)=>String(b.data.recordedAt||b.updatedAt).localeCompare(String(a.data.recordedAt||a.updatedAt)))[0]", ".sort((a,b)=>eventTime(b).localeCompare(eventTime(a)))[0]"),
 (".sort((a,b)=>String(b.data.occurredAt||b.data.startAt||b.updatedAt).localeCompare(String(a.data.occurredAt||a.data.startAt||a.updatedAt))).slice(0,6)", ".sort((a,b)=>eventTime(b).localeCompare(eventTime(a))).slice(0,6)"),
 ('<a href={workout?\'#/train?session=\'+encodeURIComponent(workout.id):\'#/plans?view=schedule&date=\'+date} aria-label={workout?c(\'查看訓練\',\'View workout\',\'トレーニングを見る\'):c(\'查看課表\',\'View plan\',\'プランを見る\')}><Icon name="arrow" size={18}/></a></div>', '{!completed&&<a href={workout?\'#/train?session=\'+encodeURIComponent(workout.id):\'#/plans?view=schedule&date=\'+date} aria-label={workout?c(\'查看訓練\',\'View workout\',\'トレーニングを見る\'):c(\'查看課表\',\'View plan\',\'プランを見る\')}><Icon name="arrow" size={18}/></a>}</div>'),
 ("{workoutName.length>48?<details className=\"today-workout-name\"><summary>", "{completed||workoutName.length>48?<details className=\"today-workout-name\"><summary aria-label={c('完整訓練名稱','Full workout name','トレーニング名の全文')+': '+workoutName}>"),
 ("<Button kind=\"primary\" onClick={()=>completed?ctx.goto('/train?session='+encodeURIComponent(recorded.id)):void start(plan)}><Icon name=\"train\" size={19}/>{active?c('繼續訓練','Continue workout','トレーニングを続ける'):completed?c('查看訓練','View workout','トレーニングを見る'):c('開始訓練','Start workout','トレーニングを開始')}</Button>", "<div className=\"today-workout-actions\">{completed?<><Button kind=\"primary\" onClick={()=>void start(plan)}><Icon name=\"plus\" size={18}/>{c('新增訓練','New workout','新しい記録')}</Button><Button kind=\"text\" aria-label={c('查看訓練','View workout','トレーニングを見る')} onClick={()=>ctx.goto('/train?session='+encodeURIComponent(recorded.id))}>{c('查看','View','表示')}</Button></>:<Button kind=\"primary\" onClick={()=>void start(plan)}><Icon name=\"train\" size={19}/>{active?c('繼續訓練','Continue workout','トレーニングを続ける'):c('開始訓練','Start workout','トレーニングを開始')}</Button>}</div>"),
 ("<time>{dateTime(row.data.occurredAt||row.data.startAt||row.updatedAt,{dateStyle:undefined,timeStyle:'short'})}</time>", "<time dateTime={eventTime(row)}>{dateTime(eventTime(row),{dateStyle:undefined,timeStyle:'short'})}</time>")
])
change('apps/web/src/components/TodayOverview.css',[
 ('.today-workout>.btn.primary { min-block-size:3.1rem;','.today-workout-actions>.btn.primary { min-block-size:3.1rem;'),
 ('.today-workout>.btn.primary:hover {','.today-workout-actions>.btn.primary:hover {')
],'''
/* Completed work keeps its name and next action in the existing action area. */
.today-workout-actions { display:flex; flex-wrap:wrap; align-items:center; gap:.5rem; order:2; margin-block:4px 12px; }
.today-workout-actions>.btn.primary { flex:1 1 auto; inline-size:auto; margin:0; min-inline-size:0; }
.today-workout-actions>.btn.text { flex:0 0 auto; color:var(--workout-ink); min-block-size:44px; padding-inline:.5rem; }
.today-workout.is-recorded .today-workout-actions { grid-column:2; grid-row:2; align-self:center; margin:0; }
.today-workout.is-recorded { padding:1rem 1.25rem; }
.today-workout.is-recorded .today-workout-name h2 { font-size:1.5rem; line-height:1.3; }
@container workspace (max-width:52rem) {
 .today-workout.is-recorded { padding:12px 16px; }
 .today-workout.is-recorded .today-workout-actions { align-self:stretch; }
 .today-workout.is-recorded .today-workout-name h2 { font-size:1.125rem; line-height:1.35; }
 .today-workout.is-recorded .today-workout-name { margin-block:4px 8px; }
 .today-workout-actions>.btn.primary { inline-size:auto; padding:10px 12px; min-block-size:44px; }
}
''')
change('apps/web/src/pages/Overview.tsx',[
 ("const to = today(), from = dayMove(to, -27), recent = sessions.filter(row => row.data.date >= from && row.data.date <= to);", "const to = today(), from = dayMove(to, -27), recent = sessions.filter(row => row.data.date >= from && row.data.date <= to);\n        const recentTraining = sessions.filter(row => row.data.date !== to);"),
 ("{sessions.length > 0 && <OverviewBlock blockId=\"recent-training\"", "{recentTraining.length > 0 && <OverviewBlock blockId=\"recent-training\""),
 ("{sessions.slice(0, 3).map(row => <button className=\"overview-session\"", "{recentTraining.slice(0, 3).map(row => <button className=\"overview-session\"")
])
change('apps/web/src/components/SetLogger.tsx',[
 ("const foldedBlock=session.data.status==='active'&&recordedCount", "const foldedBlock=recordedCount"),
 ("hidden={session.data.status==='active'&&!showRecorded", "hidden={!showRecorded"),
 ("aria-label={recordedCount+' / '+rows.length+' '+t('組')+' '+c('已記錄','recorded','記録済み')}", "aria-label={(showRecorded?c('收合已記錄','Hide recorded sets','記録済みを閉じる'):c('查看已記錄','Show recorded sets','記録済みを表示'))+' '+recordedCount+' / '+rows.length+' '+t('組')}"),
 ("<span>{recordedCount} / {rows.length}</span><span className=\"set-completed-label\">{c('已記錄','recorded','記録済み')}</span>", "<span className=\"set-completed-label\">{showRecorded?c('收合','Hide','閉じる'):c('查看','Show','表示')}</span><span>{recordedCount} / {rows.length}</span>")
])
change('apps/web/src/components/SetLogger.css',[],'''
/* Align entered values when a metric label needs another line. */
.routine-block .routine-table-wrap .routine-set-table .metric-cell { align-self:flex-end; vertical-align:bottom; }
''')
change('apps/web/src/pages/Training.css',[
 ('.workout-recovery-short, .set-completed-unit { display:none; }','.workout-recovery-short { display:none; }'),
 (' .workout-editor .set-completed-label { display:none; }',' .workout-editor .set-completed-label { display:inline; }'),
 (' .workout-command-bar .workout-settings-action { inline-size:44px; min-inline-size:44px; padding:0; gap:0; }',' .workout-command-bar .workout-settings-action { inline-size:auto; min-inline-size:44px; padding:0 6px; gap:4px; }'),
 (' .workout-command-bar .workout-settings-action > span { display:none; }',' .workout-command-bar .workout-settings-action > span { display:inline; white-space:nowrap; }')
])
patch=''.join(''.join(difflib.unified_diff((DOC/'preimages'/p).read_text().splitlines(keepends=True),(STAGE/p).read_text().splitlines(keepends=True),fromfile='a/'+p,tofile='b/'+p)) for p in changes)
(DOC/'source.patch').write_text(patch)
(DOC/'manifest.json').write_text(json.dumps({'sourceRoot':'/home/nvidia/ping/training-atlas','candidateRoot':str(STAGE),'changedFiles':changes,'preimageRoot':str(DOC/'preimages'),'baselineDist':str(ROOT/'.artifacts/atlas-evolution-96/dist-frozen'),'candidateDist':str(ROOT/'.artifacts/atlas-evolution-104/dist-frozen'),'sourceWritesOutside104':False,'backendChanges':False},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'changed':changes,'patch_bytes':len(patch.encode())}))
