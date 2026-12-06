#!/usr/bin/env python3
"""Stage the four cold107 fixes against the exact actual frontend preimages."""
from pathlib import Path
import json,difflib,shutil
R=Path('/home/nvidia/ping/productive-ui')
A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/atlas-evolution-112'
E=R/'evidence/v08/atlas-evolution-112'
S=R/'.artifacts/atlas-evolution-112/source'
manifest=json.loads((D/'manifest.json').read_text())
extra='apps/web/src/components/AthleteProgress.tsx'
if extra not in manifest['changedFiles']:
    manifest['changedFiles'].append(extra)
    p=E/'preimages'/extra;p.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(A/extra,p)
def change(path,replacements,append=''):
    value=(E/'preimages'/path).read_text()
    for old,new in replacements:
        assert value.count(old)==1,(path,old[:80],value.count(old))
        value=value.replace(old,new)
    value+=append
    (S/path).write_text(value)
change('apps/web/src/components/WorkoutForm.tsx',[
("import { pendingTrainingWrite }", "import { pendingTrainingWrite, persistTrainingValue }"),
("type PendingPlan = ", "type SessionNoteDraft = { userId: string; generation: number; baseNote?: string; note: string };\ntype PendingPlan = "),
("const [ready, setReady] = React.useState(true)", "const [ready, setReady] = React.useState(!row)"),
("readyRef = React.useRef(true)", "readyRef = React.useRef(!row)"),
("    const plans = ctx.rows.filter", """    const noteDraftKey = 'session-note:v1:' + scope.current.userId + ':' + entityId.current;
    const noteDraftFailure = () => { if (current()) setError(c('筆記草稿尚未儲存，請再次儲存。', 'Note draft has not been saved. Save again.', 'メモの下書きは未保存です。もう一度保存してください。')); };
    const updateNote = (value: string) => {
        setNote(value);
        if (!row || !readyRef.current || !current()) return;
        const draft: SessionNoteDraft | null = value === initialInputs.current.note ? null : {
            userId: scope.current.userId, generation: scope.current.generation, baseNote: editBase.current?.note, note: value
        };
        void persistTrainingValue(ctx.repo, noteDraftKey, draft).catch(noteDraftFailure);
    };
    React.useEffect(() => {
        if (!row) return;
        let active = true;
        (async () => {
            await pendingTrainingWrite(ctx.repo, noteDraftKey);
            const draft = await ctx.repo.meta<SessionNoteDraft | null>(noteDraftKey);
            if (!active || !current()) return;
            if (draft && draft.userId === scope.current.userId && draft.generation === scope.current.generation && typeof draft.note === 'string') {
                if (draft.note === String(row.data.note || '')) await persistTrainingValue(ctx.repo, noteDraftKey, null);
                else {
                    initialInputs.current.note = String(draft.baseNote || '');
                    editBase.current = { ...editBase.current, note: draft.baseNote };
                    setNote(draft.note);
                }
            }
            if (!active || !current()) return;
            readyRef.current = true; setReady(true);
            if (focusNote) requestAnimationFrame(() => { if (current()) noteRef.current?.focus({ preventScroll: true }); });
        })().catch(noteDraftFailure);
        return () => { active = false; };
    }, [ctx.repo, ctx.user.id, row?.id]);
    const plans = ctx.rows.filter"""),
("if (!planId) { if (current())", "if (!planId) { if (!row && current())"),
("            let sessionId = createdSessionId.current;", "            if (row) await pendingTrainingWrite(owner.repo, noteDraftKey);\n            let sessionId = createdSessionId.current;"),
("            owner.close(); onCreated?.(saved);", "            if (row) await persistTrainingValue(owner.repo, noteDraftKey, null);\n            if (!current()) return;\n            owner.close(); onCreated?.(saved);"),
("value={note} onChange={event => setNote(event.target.value)}", "value={note} onChange={event => updateNote(event.target.value)}")
])
change('apps/web/src/components/SetLogger.css',[
("text-align: center; font-weight: 500; font-size: .75rem; padding-block: .5rem;", "text-align: center; font-weight: 500; font-size: .875rem; line-height: 1.5; padding-block: .5rem;")
])
change('apps/web/src/pages/Plans.tsx',[
(": t(saving ? '儲存中…' : row ? '儲存新版本' : '儲存課表')", ": saving ? t('儲存中…') : row ? row.revision > 0 ? t('儲存新版本') : c('建立模板', 'Create template', 'テンプレートを作成') : t('儲存課表')")
])
change('apps/web/src/components/OverviewStrength.tsx',[
("const AthleteProgress=React.lazy(()=>import('./AthleteProgress.tsx').then(m=>({default:m.AthleteProgress})));", "const RecentExerciseProgress=React.lazy(()=>import('./AthleteProgress.tsx').then(m=>({default:m.RecentExerciseProgress})));"),
("<AthleteProgress ctx={{...ctx,rows:scoped.rows||ctx.rows}} compact/>", "<RecentExerciseProgress ctx={{...ctx,rows:scoped.rows||ctx.rows}}/>")
])
change('apps/web/src/components/TodayOverview.tsx',[
('title={c("三項力量","Powerlifting","三種目")}', 'title={c("動作進展","Exercise progress","種目の進捗")}')
])
change('apps/web/src/components/AthleteProgress.tsx',[
("import { buildAthleteProgress, buildSessionProgress }", "import { buildAthleteProgress, buildSessionProgress, athleteProfile, strengthCalculation }"),
("import { athleteGoals,", "import { buildExerciseAnalysis, type ExerciseAnalysisMetric } from '../../../../packages/domain/exercise-analysis.ts';\nimport { athleteGoals,"),
("import { exerciseAnalysisUrl, type StrengthRange }", "import { exerciseAnalysisUrl, formatStrengthMetric, strengthMetricLabel, strengthMetricValue, strengthMetricUnit, type StrengthRange }"),
("import { t } from '../lib/i18n.ts';", "import { t } from '../lib/i18n.ts';\nimport { dayMove } from '../lib/api.ts';"),
("export function AthleteProgress({ ctx,", """export function RecentExerciseProgress({ ctx }: { ctx: UIContext }) {
    const to = today(), from = dayMove(to, -182);
    const calculation = strengthCalculation(athleteProfile(ctx.rows, ctx.user.id));
    const analysis = React.useMemo(() => buildExerciseAnalysis(ctx.rows, ctx.user.id, { from, to, formula: calculation.oneRmFormula }), [ctx.rows, ctx.user.id, from, to, calculation.oneRmFormula]);
    const items = analysis.exercises.flatMap(exercise => {
        const latest = exercise.sessions[0];
        if (!latest) return [];
        const options: ExerciseAnalysisMetric[] = [calculation.strengthMetric, 'max_reps', 'max_time', 'total_distance'];
        const metric = options.find(key => latest.metrics[key] !== null);
        return metric ? [{ exercise, latest, metric, previous: exercise.sessions[1]?.metrics[metric] }] : [];
    }).slice(0, 3);
    if (!items.length) return null;
    return <section className="overview-strength" data-exercise-progress>
        <div className="section-heading"><h2>{copy('動作進展', 'Exercise progress')}</h2><Button kind="text small" onClick={() => ctx.goto('/insights?view=exercises')}>{copy('查看全部', 'View all')} →</Button></div>
        <div className="overview-lifts overview-exercise-progress">{items.map(({ exercise, latest, metric, previous }) => <button key={exercise.exerciseId} onClick={() => ctx.goto(exerciseAnalysisUrl(exercise.exerciseId, { from, to, period: '183' }))}>
            <span>{exerciseName(exercise.name)}</span><strong>{number(strengthMetricValue(metric, latest.metrics[metric])!, 1)}<small>{strengthMetricUnit(metric)}</small></strong>
            <small>{strengthMetricLabel(metric)}</small>
            {previous != null && <small>{copy('前次', 'Previous')} {formatStrengthMetric(metric, previous)}</small>}
            <time dateTime={latest.date}>{latest.date.slice(5)}</time>
        </button>)}</div>
    </section>;
}

export function AthleteProgress({ ctx,""")
])
change('apps/web/src/pages/Overview.css',[],'''
/* Let the athlete's recorded exercises determine the overview cards. */
.overview-lifts.overview-exercise-progress { grid-template-columns:repeat(auto-fit,minmax(min(100%,10rem),1fr)); }
.overview-exercise-progress > button { overflow-wrap:anywhere; }
.overview-exercise-progress > button > small { color:var(--muted); font-size:.875rem; line-height:1.5; }
''')
patch=[]
for path in manifest['changedFiles']:
    pre=E/'preimages'/path;after=S/path
    assert (A/path).read_bytes()==pre.read_bytes(),f'Actual preimage changed: {path}'
    patch.extend(difflib.unified_diff(pre.read_text().splitlines(True),after.read_text().splitlines(True),fromfile='a/'+path,tofile='b/'+path))
    archive=E/'source'/path;archive.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(after,archive)
(D/'source.patch').write_text(''.join(patch))
manifest['status']='candidate_staged';manifest['changedFileCount']=len(manifest['changedFiles'])
(D/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'changedFiles':manifest['changedFiles'],'patchLines':len(patch),'actualPreimagesMatch':True},ensure_ascii=False))
