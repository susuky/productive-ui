from pathlib import Path
import json,difflib,shutil
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/atlas-evolution-167';E=R/'evidence/v08/atlas-evolution-167';W=R/'.artifacts/atlas-evolution-167';S=R/'.artifacts/atlas-evolution-166/current-source'
assert shutil.disk_usage('/').used/shutil.disk_usage('/').total<.80
changes={}
def read(rel):return (S/rel).read_text()
def replace(rel,old,new):
 t=changes.get(rel,read(rel));assert t.count(old)==1,(rel,old[:100],t.count(old));changes[rel]=t.replace(old,new)
def append(rel,extra):changes[rel]=changes.get(rel,read(rel))+extra
append('apps/web/src/components/TodayOverview.css','''
/* Empty Today gives the date its own content width and keeps tools in the header. */
.main-content .today-overview.is-first-day {grid-template-columns:max-content minmax(0,1fr);gap:clamp(24px,4vw,48px)}
.main-content .today-overview.is-first-day .today-heading {min-inline-size:0}
.main-content .today-overview.is-first-day .today-heading-actions {flex-wrap:wrap;max-inline-size:100%}
@media(max-width:760px) {
 .main-content .today-overview.is-first-day {display:block}
 .main-content .today-overview.is-first-day .today-heading {display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px;margin-block-end:16px}
 .main-content .today-overview.is-first-day .today-heading-identity {display:flex;gap:4px;min-inline-size:0}
 .main-content .today-overview.is-first-day .today-heading-actions {gap:0;flex-wrap:nowrap}
 .main-content .today-overview.is-first-day .today-heading-actions :is(.today-tool-label,.page-coach-label) {display:none}
 .main-content .today-overview.is-first-day .today-heading-actions :is(.today-device-action,.page-coach-button) {inline-size:44px;min-inline-size:44px;block-size:44px;padding:8px}
 .main-content .today-overview.is-first-day .training-date {display:block;min-inline-size:0}
 .main-content .today-overview.is-first-day .training-date>strong,
 .main-content .today-overview.is-first-day .training-date>.training-date-long {display:none}
 .main-content .today-overview.is-first-day .training-date>.training-date-compact {display:block;font-size:.8125rem;line-height:1.5;white-space:normal;overflow-wrap:normal}
}
''')
append('apps/web/src/components/FirstDaySetup.css','''
/* A large label may wrap; its action still fits the available column. */
.main-content .is-first-day .first-day {min-inline-size:0}
.main-content .is-first-day .first-day .btn.primary {min-inline-size:0;max-inline-size:100%;inline-size:100%;white-space:normal;text-align:start}
.main-content .is-first-day .first-day .btn.primary>svg {flex:none}
@media(max-width:760px) {
 .main-content .is-first-day .first-day h2 {font-size:clamp(2rem,8cqi,2.8rem);overflow-wrap:normal}
 .main-content .is-first-day .first-day-workout {min-block-size:175px;gap:20px}
 .main-content .is-first-day .first-day-options {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
}
''')
append('apps/web/src/styles/shell.css','''
/* Whole destination words share space according to their content. */
@media(max-width:760px) {
 .mobile-nav {display:flex;gap:0;padding-inline:4px}
 .mobile-nav a,.mobile-nav .mobile-more {flex:1 1 auto;min-inline-size:max-content;padding-inline:1px;white-space:nowrap;overflow-wrap:normal;word-break:normal}
 .mobile-nav span {white-space:nowrap;overflow-wrap:normal;word-break:normal}
}
''')
replace('apps/web/src/App.tsx','<Icon name={icon} size={20}/><span>{t(label)}</span></a>','<Icon name={icon} size={20}/><span>{url === \'/train\' ? coachText(\'訓練\', \'Train\', \'記録\') : t(label)}</span></a>')
# The full destination remains available as the native accessible name.
replace('apps/web/src/App.tsx',"{mobileNav.map(([url, icon, label]) => <a key={url} href={'#' + url}","{mobileNav.map(([url, icon, label]) => <a key={url} aria-label={t(label)} href={'#' + url}")
replace('apps/web/src/pages/Plans.tsx','<div className="form-actions plan-heading-actions">','<div className="form-actions plan-heading-actions"><select className="plan-mobile-view" aria-label={c(\'課表檢視\', \'Plan view\', \'プランの表示\')} value={view} onChange={event => { const next = event.target.value as typeof view; setView(next); ctx.goto(next === \'library\' ? \'/plans\' : \'/plans?view=\' + next); }}><option value="library">{c(\'課表庫\', \'Plan library\', \'プラン一覧\')}</option><option value="schedule">{c(\'日曆\', \'Calendar\', \'カレンダー\')}</option><option value="templates">{c(\'單日模板\', \'Day templates\', \'1日テンプレート\')}</option></select>')
append('apps/web/src/pages/Plans.css','''
.plan-mobile-view {display:none}
@media(max-width:760px) {
 .main-content .plans-page>.page-heading {margin-block-end:12px}
 .main-content .plans-page>.page-heading>div:first-child {position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
 .main-content .plans-page>.page-heading .plan-heading-actions {inline-size:100%;display:flex;align-items:center;gap:8px;flex-wrap:nowrap}
 .main-content .plans-page .plan-mobile-view {display:block;flex:1;min-inline-size:0;max-inline-size:100%;font-size:1rem;min-block-size:44px;margin:0}
 .main-content .plans-page>.plan-views {display:none}
 .main-content .plans-page .plan-heading-actions>.btn.primary {min-inline-size:44px;padding:8px}
}
''')
replace('apps/web/src/components/PlanSchedule.tsx',"<Button kind=\"text small\" onClick={() => navigate(today().slice(0, 7))}>{c('本月', 'This month', '今月')}</Button>","{month !== today().slice(0, 7) && <Button className=\"schedule-current-month\" kind=\"text small\" onClick={() => navigate(today().slice(0, 7))}>{c('本月', 'This month', '今月')}</Button>}")
replace('apps/web/src/components/PlanSchedule.tsx','<Button kind="primary" onClick={available.length ? showAdd : onCreateTemplate}><Icon name="plus"/>{available.length ?', '<Button className="schedule-add" kind="primary" aria-label={available.length ? c(\'新增排程\', \'Schedule workouts\', \'予定を追加\') : c(\'新增單日模板\', \'New day template\', \'1日テンプレートを追加\')} onClick={available.length ? showAdd : onCreateTemplate}><Icon name="plus"/><span>{available.length ?')
replace('apps/web/src/components/PlanSchedule.tsx',"c('新增單日模板', 'New day template', '1日テンプレートを追加')}</Button></div>","c('新增單日模板', 'New day template', '1日テンプレートを追加')}</span></Button></div>")
append('apps/web/src/components/PlanSchedule.css','''
/* The month is one row; status and add share the existing toolbar below it. */
@media(max-width:760px) {
 .main-content .plan-schedule .schedule-toolbar {display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin-block-end:16px}
 .main-content .plan-schedule .schedule-month {grid-column:1/-1;grid-template-columns:44px minmax(0,1fr) 44px;inline-size:100%;gap:6px}
 .main-content .plan-schedule .schedule-month-fields {grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px}
 .main-content .plan-schedule .schedule-month-fields :is(input,select) {min-inline-size:0;padding-inline:4px}
 .main-content .plan-schedule .schedule-month>.btn:last-child:not(.schedule-current-month) {grid-column:auto;justify-self:stretch}
 .main-content .plan-schedule .schedule-current-month {grid-column:1/-1;justify-self:start;margin:0}
 .main-content .plan-schedule .schedule-filter select {max-inline-size:100%;min-inline-size:0}
 .main-content .plan-schedule .schedule-add {inline-size:44px;min-inline-size:44px;min-block-size:44px;padding:8px;margin:0}
 .main-content .plan-schedule .schedule-add>span {display:none}
 .main-content .plan-schedule .schedule-days {gap:20px}
 .main-content .plan-schedule .schedule-day {gap:6px}
}
''')
replace('apps/web/src/lib/training-history.ts',"            const value = summary(row.data.sessionId);\n            if (row.data.nameSnapshot && value.names.size < 4) value.names.add(row.data.nameSnapshot);",'')
replace('apps/web/src/lib/training-history.ts','    for (const row of setRows) {',"    for (const [sessionId, blocks] of blocksBySession) {\n        const value = summary(sessionId);\n        for (const block of [...blocks].sort((a, b) => (a.data.position ?? 0) - (b.data.position ?? 0) || a.id.localeCompare(b.id))) {\n            if (block.data.nameSnapshot && value.names.size < 4) value.names.add(block.data.nameSnapshot);\n        }\n    }\n    for (const row of setRows) {")
replace('apps/web/src/lib/exercise-names.ts','    if (names) add(exercise.name, names[0], names[1]);',"    if (names) add(exercise.name, names[0], names[1], exercise.id === '0327' ? ['Chest-supported dumbbell row', 'Chest supported row', '胸靠椅啞鈴划船'] : []);")
replace('apps/web/src/lib/exercises.ts',"import { exerciseSearchNames, normalizeExerciseSearch } from './exercise-names.ts';","import { exerciseSearchNames, normalizeExerciseSearch } from './exercise-names.ts';\nimport { t } from './i18n.ts';")
replace('apps/web/src/lib/exercises.ts',"equipment: text(row.data.equipment) || text(fallback?.equipment), primaryMuscles: muscles(row).length ? muscles(row) : [...(fallback?.primaryMuscles || [])]", "equipment: t(text(row.data.equipment) || text(fallback?.equipment)), primaryMuscles: (muscles(row).length ? muscles(row) : [...(fallback?.primaryMuscles || [])]).map(t)")
replace('apps/web/src/lib/exercises.ts',"data.equipment, ...data.primaryMuscles].join(' ')","data.equipment, ...data.primaryMuscles, row.data.equipment, ...muscles(row)].join(' ')")
copy={'建立':'Create','建立課表':'Create plan','離線':'Offline','待同步':'Pending sync','重試':'Retry','需處理':'Needs attention','衝突':'Conflict','詳細設定':'Advanced settings','公斤':'kg','公分':'cm','槓鈴':'Barbell','啞鈴':'Dumbbell','自重':'Bodyweight','滑輪':'Cable','器械':'Machine','壺鈴':'Kettlebell','彈力帶':'Resistance band','上背':'Upper back','下背':'Lower back','胸肌':'Chest','胸':'Chest','背':'Back','肩':'Shoulders','肱二頭肌':'Biceps','肱三頭肌':'Triceps','股四頭肌':'Quadriceps','腿後肌群':'Hamstrings','臀肌':'Glutes','小腿':'Calves','腹肌':'Abdominals','核心':'Core','前臂':'Forearms','後三角肌':'Rear deltoids','斜方肌':'Trapezius','背闊肌':'Latissimus dorsi','手臂':'Arms','腿':'Legs','全身':'Full body'}
replace('apps/web/src/lib/translations/en.ts','    "WHOOP 匯出": "WHOOP export",', "    'WHOOP 匯出': 'WHOOP export',\n"+'\n'.join('    '+json.dumps(k,ensure_ascii=False)+': '+json.dumps(v)+',' for k,v in copy.items()))
manifest=[];patch=[]
for rel,after in changes.items():
 before=read(rel)
 for folder,t in [('source-before',before),('source-after',after)]:
  p=D/folder/rel;p.parent.mkdir(parents=True,exist_ok=True);assert not p.exists();p.write_text(t)
 manifest.append({'path':rel,'before':str(D/'source-before'/rel),'after':str(D/'source-after'/rel),'beforeBytes':len(before.encode()),'afterBytes':len(after.encode())})
 patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='before/'+rel,tofile='after/'+rel))
(D/'source.patch').write_text(''.join(patch));(D/'source-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(json.dumps({'changedFiles':[r['path'] for r in manifest],'actualSourceEdited':False,'baseline':'166 frozen current-source plus four source-after overrides','score':'161 sealed 86/100 remains unchanged'},indent=2))
