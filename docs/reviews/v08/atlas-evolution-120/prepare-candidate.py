from pathlib import Path
import shutil
P=Path('/home/nvidia/ping/productive-ui')
A=Path('/home/nvidia/ping/training-atlas')
E=P/'evidence/v08/atlas-evolution-120'
S=P/'.artifacts/atlas-evolution-120/source'
paths=['apps/web/src/pages/Training.tsx','apps/web/src/pages/Training.css','apps/web/src/components/SetLogger.css']
for rel in paths:
 dest=E/'preimages'/rel;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(A/rel,dest);assert dest.read_bytes()==(A/rel).read_bytes()
path=S/paths[0];src=path.read_text()
old="""    const [filter, setFilter] = React.useState<ExerciseFilter>(() => ({ ...emptyExerciseFilter, scope: catalog.lastUsed.size ? 'recent' : 'all' }));
    const filterChanged = React.useRef(false);
    const changeFilter = (next: ExerciseFilter) => { filterChanged.current = true; setFilter(next.query !== filter.query && next.query.trim() ? { ...next, scope: 'all' } : next); setVisibleCount(40); setPreview(''); };
    React.useEffect(() => {
        if (!filterChanged.current && recency.rows && catalog.lastUsed.size && !preview && !selected.length && !creating && !editing) setFilter(value => value.scope === 'recent' ? value : { ...value, scope: 'recent' });
    }, [recency.rows, catalog.lastUsed.size, preview, selected.length, creating, editing]);"""
new="""    const [filter, setFilter] = React.useState<ExerciseFilter>(() => ({ ...emptyExerciseFilter }));
    const changeFilter = (next: ExerciseFilter) => { setFilter(next.query !== filter.query && next.query.trim() ? { ...next, scope: 'all' } : next); setVisibleCount(40); setPreview(''); };"""
assert src.count(old)==1;src=src.replace(old,new)
src=src.replace('        <h1 ref={heading} id={titleId} title={title}>{title}</h1>\n','')
old='            onClick={() => setExpanded(value => !value)}><Icon name="arrow" size={18}/></button>\n    </div>;'
new='            onClick={() => setExpanded(value => !value)}><Icon name="arrow" size={18}/></button>\n        <h1 ref={heading} id={titleId} title={title}>{title}</h1>\n    </div>;'
assert src.count(old)==1;src=src.replace(old,new)
src=src.replace('planReference, noteAction, disabled }:','planReference, disabled }:').replace('noteAction: React.ReactNode; ','').replace('aria-label={t(\'訓練紀錄\')}>{noteAction}','aria-label={t(\'訓練紀錄\')}>')
noteLine=next(line for line in src.splitlines() if 'noteAction={<Button' in line)
note=noteLine.strip()[len('noteAction={'):-1]
src=src.replace(noteLine+'\n','')
recoveryLine=next(line for line in src.splitlines() if '<WorkoutRecovery compact key=' in line)
recovery=recoveryLine.strip()
src=src.replace(recoveryLine,'                '+note)
src=src.replace('more={<>{session.data.status', 'more={<>'+recovery+'{session.data.status')
src=src.replace('                <div className="session-top compact-session-top">','                <header className="workout-session-header"><div className="session-top compact-session-top">')
src=src.replace('                </WorkoutActions>}/></div>','                </WorkoutActions>}/></div></header>')
path.write_text(src)
css=r"""
/* Keep session context together and reserve the main column for recording. */
.workout-session-header { min-inline-size: 0; }
.workout-secondary-actions > .workout-recovery { flex: 1 1 100%; margin: 0; }
.workout-command-bar > .workout-settings-action { margin-inline-start: auto; }
.session-context .session-date-status { white-space: nowrap; }
@media (max-width: 600px) {
 .workout-editor .compact-session-top { display: flow-root; margin-block-end: 0; }
 .workout-editor .compact-session-top > .session-back { float: inline-start; margin-inline-end: 4px; }
 .workout-editor .compact-session-top > .grow { display: contents; }
 .workout-editor .session-title { display: block; }
 .workout-editor .session-title-toggle { float: inline-end; margin-inline-start: 4px; }
 .workout-editor .compact-session-top h1 { font-size: 1.125rem; line-height: 1.3; min-block-size: 44px; align-content: center; }
 .workout-editor .session-title[data-expanded="true"] h1 { display: block; overflow: visible; padding-block: 4px; }
 .workout-command-bar { flex-wrap: wrap; margin-block-end: 8px; padding-block: 0 4px; }
 .workout-command-bar .session-context { flex: 1 1 auto; }
 .workout-command-bar > .workout-settings-action { flex: 0 0 auto; }
 .workout-command-bar > .workout-tools { flex: 0 0 auto; }
 .workout-command-bar .workout-secondary-actions { max-block-size: min(70dvh, 32rem); overflow-y: auto; }
 .app-shell:has(.workout-editor) > .mobile-nav { padding-block: 3px max(3px, env(safe-area-inset-bottom)); }
 .app-shell:has(.workout-editor) > .mobile-nav :is(a, .mobile-more) { gap: 2px; padding-block: 2px; line-height: 1.1; }
}
"""
(S/paths[1]).write_text((S/paths[1]).read_text()+css)
css2=r"""
/* A weight/reps set keeps its three values together; actions use the number gutter. */
@container set-log (inline-size < 38rem) {
 .routine-block .routine-table-wrap .routine-set-table tr:has(> .metric-weight):has(> .metric-reps):not(:has(> .metric-seconds, > .metric-meters)) {
  display: grid; grid-template-columns: 44px minmax(0,1.1fr) minmax(0,.8fr) minmax(0,1.1fr); gap: 4px; align-items: end;
 }
 .routine-block .routine-table-wrap .routine-set-table tr:has(> .metric-weight):has(> .metric-reps) > .set-number { grid-column: 1; grid-row: 1; align-self: end; }
 .routine-block .routine-table-wrap .routine-set-table tr:has(> .metric-weight):has(> .metric-reps) > .row-options { grid-column: 1; grid-row: 1; align-self: start; }
 .routine-block .routine-table-wrap .routine-set-table tr:has(> .metric-weight):has(> .metric-reps) > .metric-weight { grid-column: 2; grid-row: 1; }
 .routine-block .routine-table-wrap .routine-set-table tr:has(> .metric-weight):has(> .metric-reps) > .metric-reps { grid-column: 3; grid-row: 1; }
 .routine-block .routine-table-wrap .routine-set-table tr:has(> .metric-weight):has(> .metric-reps) > .set-effort-cell { grid-column: 4; grid-row: 1; align-self: end; }
 .routine-block .routine-table-wrap .routine-set-table tr:has(> .metric-weight):has(> .metric-reps) > :is(.metric-cell,.set-effort-cell) { min-inline-size: 0; }
 .routine-block .routine-set-table .metric-cell input { min-inline-size: calc(4ch + 6px); }
 .routine-block .routine-set-table .metric-reps input { min-inline-size: calc(3ch + 4px); }
 .routine-block .set-effort-controls select { min-inline-size: calc(3ch + 20px); }
 .routine-block .routine-table-wrap .routine-set-table tr:has(> .metric-weight):has(> .metric-reps) .metric-label { min-block-size: 44px; align-content: end; }
 .routine-block .routine-table-wrap .routine-set-table tr:has(> .metric-weight):has(> .metric-reps) .inline-set-label { min-block-size: 44px; align-content: end; }
}
"""
(S/paths[2]).write_text((S/paths[2]).read_text()+css2)
print('Edited owned source:',paths)
