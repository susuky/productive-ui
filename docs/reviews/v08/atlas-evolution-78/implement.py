from pathlib import Path
root=Path('.artifacts/atlas-evolution-78/source')
def edit(name,old,new):
 p=root/name;s=p.read_text()
 if old not in s:raise RuntimeError('Missing edit anchor: '+name+' '+old[:60])
 p.write_text(s.replace(old,new,1))
edit('apps/web/src/styles/shell.css',
 '.brand { display: flex; align-items: center; gap: .625rem;',
 '.brand { display: flex; flex-wrap: wrap; align-items: center; gap: .625rem;')
edit('apps/web/src/styles/shell.css',
 '.brand strong { font-size: 1rem; font-weight: 700; white-space: nowrap; }',
 '.brand strong { flex: 1 1 min-content; min-inline-size: 0; font-size: 1rem; font-weight: 700; white-space: normal; overflow-wrap: normal; }')

edit('apps/web/src/lib/meal-totals.ts',
 '    return {\n        ...(previous || {}), id:',
 '''    // A note, date or status edit reuses the authored food snapshot unchanged.
    if (previous && isMealTotalItem(previous) && previous.food.name === name
        && JSON.stringify(previous.food.nutrients) === JSON.stringify(nutrients)) return previous;
    return {
        ...(previous || {}), id:''')
p=root/'tests/meal-totals.test.ts'
p.write_text(p.read_text()+'''
test('Saving a meal note retains the complete unchanged embedded food reference and versions', () => {
    const original = mealTotalItem('meal-1', 'food-v1', '完整午餐', nutrients);
    original.food.source.reference = 'https://example.test/original-food';
    const reused = mealTotalItem('meal-1', 'note-draft-v2', '完整午餐', structuredClone(nutrients), original);
    assert.strictEqual(reused, original);
    assert.deepEqual(calculateMealNutrition({ items: [reused] }), calculateMealNutrition({ items: [original] }));
    const changed = mealTotalItem('meal-1', 'food-v3', '完整午餐', nutrients.map(row =>
        row.nutrientId === 'protein' ? { ...row, value: '49.1' } : row), original);
    assert.equal(changed.food.version, 'food-v3');
    assert.equal(changed.food.source.version, 'food-v3');
    assert.equal(changed.food.source.reference, original.food.source.reference);
    assert.equal(original.food.version, 'food-v1');
});
''')

edit('apps/web/src/components/TodayOverview.tsx',
 '''            <h2 data-long-title={workoutName.length>48||undefined}><a href={workout?'#/train?session='+encodeURIComponent(workout.id):'#/plans?view=schedule&date='+date} title={workoutName}>{workoutName}</a></h2>''',
 '''            {workoutName.length>48?<details className="today-workout-name"><summary><h2>{workoutName}</h2></summary></details>:<h2><a href={workout?'#/train?session='+encodeURIComponent(workout.id):'#/plans?view=schedule&date='+date}>{workoutName}</a></h2>}''')
edit('apps/web/src/components/TodayOverview.tsx',
 '        {core.map(m=>{',
 "        {core.filter(m=>m.value!=='—').map(m=>{")
edit('apps/web/src/components/TodayOverview.tsx',
 '        <OverviewBlock blockId="hrv-trend"',
 '        {trend.points.some(point=>point.value!=null)&&<OverviewBlock blockId="hrv-trend"')
edit('apps/web/src/components/TodayOverview.tsx',
 '        </section></OverviewBlock>\n        <OverviewBlock blockId="timeline"',
 '        </section></OverviewBlock>}\n        <OverviewBlock blockId="timeline"')
# Existing personal choices remain in OverviewBlocks; absent values remain reachable in Health.
edit('apps/web/src/pages/Overview.tsx',
 '        const metricCards=details.map(code=>{',
 "        const metricCards=details.filter(code=>customized||overviewCardReading(healthView,code,to)!=null).map(code=>{")
p=root/'apps/web/src/components/TodayOverview.css'
p.write_text(p.read_text()+'''
/* The full authored title opens in its own footprint; the useful action stays in view. */
.today-workout-name { order:1; min-inline-size:0; margin:8px 0; }
.today-workout .today-workout-name summary { align-items:flex-start; gap:.5rem; }
.today-workout .today-workout-name summary::after { margin-block-start:.7em; color:currentColor; border-color:currentColor; }
.today-workout .today-workout-name h2 { display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden; margin:0; min-inline-size:0; flex:1; font-size:clamp(1.4rem,2.1cqi,1.9rem); line-height:1.28; letter-spacing:normal; }
.today-workout .today-workout-name[open] h2 { display:block; overflow:visible; -webkit-line-clamp:unset; }
.today-workout.is-recorded > .btn.primary { order:2; margin-block:4px 12px; }
.today-workout.is-recorded .today-workout-progress { order:3; }
.today-workout.is-recorded .today-workout-preview { order:4; }
''')
# Let the field's own text size determine minimum width; the surrounding flex row can wrap.
p=root/'apps/web/src/components/SetLogger.css'
p.write_text(p.read_text()+'''
/* Native values own their measure, including text-only enlargement. */
.routine-block .set-effort-controls select { appearance:auto; background-image:none; min-inline-size:calc(3ch + 1.75em); }
.routine-block .routine-set-table .metric-cell input { min-inline-size:calc(4ch + .5em); }
.routine-block .routine-set-table .metric-reps input { min-inline-size:calc(3ch + .5em); }
@container set-log (inline-size < 54rem) {
 .routine-block .routine-table-wrap .routine-set-table .metric-cell,
 .routine-block .routine-table-wrap .routine-set-table .set-effort-cell { flex:1 1 min-content; min-inline-size:min-content; }
}
''')
p=root/'apps/web/src/pages/Nutrition.css'
p.write_text(p.read_text()+'''
/* The native date text and calendar affordance determine the field's width. */
.nutrition-page .nutrition-date-navigation > input[type=date] {
 appearance:auto; field-sizing:content; flex:1 0 auto; inline-size:auto;
 min-inline-size:min(100%,calc(10ch + 2.75em)); max-inline-size:100%;
}
.nutrition-page .nutrition-date-navigation { flex-wrap:wrap; }
@media (max-width:420px) {
 .nutrition-page .nutrition-date-navigation { grid-template-columns:44px minmax(0,1fr) 44px; }
 .nutrition-page .nutrition-date-navigation > input[type=date] { inline-size:100%; }
}
''')
edit('apps/web/src/pages/Training.tsx',
 '''            if (action === 'progress' || action === 'save' && hasPlanned && !this.returnPath()) {
                owner.toast(action === 'progress' ? c('訓練進度已儲存', 'Workout progress saved', 'トレーニングの進捗を保存しました')
                    : c('已儲存，' + plannedCount + ' 組待記錄', 'Saved, ' + plannedCount + ' sets remaining', '保存済み・残り ' + plannedCount + ' セット'));
                return;
            }''',
 '''            if (action === 'progress' || action === 'save') {
                owner.toast(hasPlanned ? c('已儲存，' + plannedCount + ' 組待記錄', 'Saved, ' + plannedCount + ' sets remaining', '保存済み・残り ' + plannedCount + ' セット') : t('整次訓練已儲存'));
                requestAnimationFrame(() => {
                    if (current()) document.querySelector<HTMLElement>('.session-save-state')?.focus({ preventScroll:true });
                });
                return;
            }''')
edit('apps/web/src/pages/Training.tsx',
 '''<span className="session-save-state" role="status">{hasPending ? c('待儲存', 'Unsaved changes', '未保存') : c('已存本機', 'Saved locally', '端末に保存済み')}</span>''',
 '''<span className="session-save-state" role="status" tabIndex={-1}>{hasPending ? <Button className="session-save-inline" kind="primary small" disabled={disabled || activityBusy} aria-label={c('儲存修改', 'Save changes', '変更を保存')} data-ux-action="save_workout_progress" onClick={()=>this.saveSession(session,session.data.status==='active'?'progress':'save')}>{this.state.saving?t('儲存中'):t('儲存')}</Button> : c('已存本機', 'Saved locally', '端末に保存済み')}</span>''')
edit('apps/web/src/pages/Training.tsx',
 '''{(hasPending || linkedActivity || readyToFinish) && <div''',
 '''{(linkedActivity || readyToFinish) && <div''')
edit('apps/web/src/pages/Training.tsx',
 '''                    {hasPending && <Button disabled={disabled || activityBusy} data-ux-action="save_workout_progress" onClick={() => this.saveSession(session, 'progress')}>{c('儲存修改', 'Save changes', '変更を保存')}</Button>}
''',
 '')
p=root/'apps/web/src/pages/Training.css'
p.write_text(p.read_text()+'''
/* Replace the existing pending label with its action; saving preserves the open record. */
.session-save-state { display:inline-flex; align-items:center; min-inline-size:0; }
.session-save-state:focus { outline:2px solid var(--accent); outline-offset:3px; border-radius:.25rem; }
.session-save-inline { min-block-size:44px; padding:.35rem .75rem; }
''')
print('Patched candidate frontend and the affected meal-reference test.')
