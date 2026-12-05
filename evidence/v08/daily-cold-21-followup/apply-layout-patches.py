from pathlib import Path
A=Path('/tmp/atlas-v08/daily-cold-21-isolated-source')
p=A/'apps/web/src/pages/Training.tsx';s=p.read_text()
activity="<SessionActivityButton key={ctx.user.id+':'+session.id+':'+ctx.privacyGeneration} ctx={ctx} session={session}/>"
assert s.count(activity)==1
s=s.replace('<div className="workout-command-bar">                '+activity,'<div className="workout-command-bar">')
s=s.replace('more={<>{session.data.status === "active"','more={<>'+activity+'{session.data.status === "active"',1)
p.write_text(s)
p=A/'apps/web/src/components/SetLogger.tsx';s=p.read_text()
a="{[equipment ?? exercise?.data.equipment, c(rows.length + ' 組', rows.length + ' sets', rows.length + ' セット'), referenceSets.length ? t('前次') + ' ' + history!.session.data.date : ''].filter(Boolean).join(' · ')}"
b="<span className=\"set-block-metadata\">{[equipment ?? exercise?.data.equipment, recordedCount ? '' : c(rows.length + ' 組', rows.length + ' sets', rows.length + ' セット'), referenceSets.length ? t('前次') + ' ' + history!.session.data.date : ''].filter(Boolean).join(' · ')}</span>"
assert a in s;s=s.replace(a,b,1);p.write_text(s)
p=A/'apps/web/src/pages/Training.css';p.write_text(p.read_text()+'''
/* The active set owns the phone viewport; completed work stays expandable. */
.workout-command-bar > .workout-recovery { flex: 1 1 0; min-inline-size: 0; }
.workout-command-bar > .workout-recovery > summary { white-space: normal; overflow-wrap: anywhere; }
.workout-command-bar > .workout-tools { flex: none; }
.workout-secondary-actions .session-activity-control { display: contents; }
.workout-secondary-actions .session-activity-control > .btn { min-block-size: 44px; justify-content: flex-start; flex: 1 1 9rem; }
@media (max-width: 600px) {
  .workout-editor .routine-block.is-recorded-block { padding-block: 0; margin-block: 4px; }
  .workout-editor .routine-block.is-recorded-block > header { padding-block: 4px; align-items: center; }
  .workout-editor .routine-block.is-recorded-block .exercise-thumbnail,
  .workout-editor .routine-block.is-recorded-block > header > .training-reorder-handle,
  .workout-editor .routine-block.is-recorded-block .set-block-metadata { display: none; }
  .workout-editor .routine-block.is-recorded-block .set-block-title { display: flex; flex-wrap: wrap; align-items: center; gap: 0 10px; inline-size: 100%; }
  .workout-editor .routine-block.is-recorded-block .set-block-title h3 { flex: 1 1 auto; }
  .workout-editor .routine-block.is-recorded-block .block-context { margin: 0; }
  .workout-editor .routine-block.is-recorded-block .set-completed-toggle { min-block-size: 44px; }
  .workout-exercises > .training-exercise-block:has(.is-recorded-block) { margin-block-end: 8px; }
}
''')
print('Atlas isolated patch applied')
