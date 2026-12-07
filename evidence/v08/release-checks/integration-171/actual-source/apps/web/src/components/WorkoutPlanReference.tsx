import * as React from 'react';
import { scheduledWorkouts } from '../../../../packages/domain/plan-schedule.ts';
import { id, type RecordRow } from '../../../../packages/domain/types.ts';
import { exerciseName } from '../lib/exercise-names.ts';
import { nextPosition } from '../lib/training.ts';
import { readScopedRows } from '../lib/scoped-records.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import { records, type UIContext } from '../lib/context.ts';
import { getPreferences } from '../lib/preferences.ts';
import { savedPrograms } from '../lib/program-library.ts';
import { recordRowsForKinds } from '../lib/record-view.ts';
import { ProgramPrescription } from './TrainingProgram.tsx';
import { Button, ControlLabel, Icon, useModalCloseHandler } from './ui.tsx';

type PlanChoice = { version: RecordRow; name: string; group: string; scheduled: boolean };
const lastChoice = new WeakMap<UIContext['repo'], { scope: string; versionId: string }>();
const referenceKinds = ['plans', 'plan_versions', 'training_blocks'] as const;

function referenceChoices(rows: readonly RecordRow[], owner: string, date: string, linkedVersionId?: string) {
    const live = rows.filter(row => row.userId === owner && !row.deletedAt && !row.data.contextPurged && !row.data.privacyErased && !row.data.tombstone);
    const plans = new Map(live.filter(row => row.kind === 'plans').map(row => [row.id, row]));
    const programs = new Map(savedPrograms(live, owner).map(row => [row.id, row]));
    const latestVersions = new Map<string, RecordRow>();
    let linked: RecordRow | undefined;
    for (const row of live) {
        if (row.kind !== 'plan_versions') continue;
        if (row.id === linkedVersionId) linked = row;
        const previous = latestVersions.get(row.data.planId);
        if (!previous || row.data.version > previous.data.version) latestVersions.set(row.data.planId, row);
    }

    const dayVersions = new Map<string, RecordRow>();
    for (const item of scheduledWorkouts(live, owner)) {
        if (item.entry.date === date && item.entry.status === 'planned' && item.version?.data.targets?.length && item.sourcePlan) {
            dayVersions.set(item.version.id, item.version);
        }
    }
    const library = [...plans.values()].sort((a, b) => {
        const programA = programs.get(a.data.programId)?.data.name || '';
        const programB = programs.get(b.data.programId)?.data.name || '';
        return programA.localeCompare(programB, getPreferences().locale)
            || (a.data.programWeek || 0) - (b.data.programWeek || 0)
            || (a.data.programDay || 0) - (b.data.programDay || 0)
            || a.data.name.localeCompare(b.data.name, getPreferences().locale);
    });
    const candidates = [linked, ...dayVersions.values(), ...library.map(plan => latestVersions.get(plan.id))];
    const choices = new Map<string, PlanChoice>();
    for (const version of candidates) {
        if (!version?.data.targets?.length || choices.has(version.id)) continue;
        const plan = plans.get(version.data.planId), program = programs.get(plan?.data.programId);
        const week = plan?.data.programWeek;
        const versionNumber = latestVersions.get(version.data.planId)?.id !== version.id ? version.data.version : undefined;
        const scheduled = dayVersions.has(version.id);
        const name = [scheduled ? program?.data.name : '', week ? c(`第 ${week} 週`, `Week ${week}`, `${week} 週目`) : '',
            plan?.data.name || c('訓練使用的課表', 'Workout plan', '使用したプラン'), versionNumber ? `v${versionNumber}` : ''].filter(Boolean).join(' · ');
        const group = version === linked ? c('本次訓練', 'This workout', '今回のトレーニング')
            : scheduled ? date : program?.data.name || c('單日模板', 'Day templates', '1日テンプレート');
        choices.set(version.id, { version, name, group, scheduled });
    }
    const defaultId = linked && choices.has(linked.id) ? linked.id
        : dayVersions.size === 1 ? dayVersions.keys().next().value
        : choices.size === 1 ? choices.keys().next().value : undefined;
    return { choices: [...choices.values()], defaultId };
}

function PlanReferenceContent({ ctx, date, choices, initialId, scrollTop, onChoose, session }: {
    ctx: UIContext; date: string; choices: PlanChoice[]; initialId?: string; scrollTop: number; onChoose: (versionId: string) => void; session?: RecordRow;
}) {
    const [selected, setSelected] = React.useState(initialId || '');
    const [adding,setAdding]=React.useState(false),[error,setError]=React.useState('');
    const lock=React.useRef(false);
    async function addTarget(target: any, version: RecordRow, targetIndex: number) {
        if(!session||lock.current)return;
        lock.current=true;setAdding(true);setError('');
        try{
            const actual=await ctx.repo.get('sessions',session.id);
            if(!actual||actual.deletedAt||actual.userId!==ctx.user.id||actual.data.status!=='active')throw Error(c('訓練已結束','Workout has ended','トレーニングは終了しました'));
            const exercise=await ctx.repo.get('exercises',target.exerciseId);
            if(!exercise||exercise.deletedAt||exercise.userId!==ctx.user.id)throw Error(c('動作已不存在','Exercise unavailable','種目がありません'));
            const existing=(ctx.repo.readScopedView?await readScopedRows(ctx,[{kinds:['blocks'],sessionIds:[session.id]}]):await ctx.repo.list('blocks')).filter(row=>!row.deletedAt&&row.userId===ctx.user.id&&row.data.sessionId===session.id);
            const existingBlock=existing.find(row=>row.data.referencePlanVersionId===version.id&&row.data.referenceTargetIndex===targetIndex)
                ||existing.find(row=>target.prescriptionId?row.data.prescriptionId===target.prescriptionId:row.data.exerciseId===target.exerciseId);
            const blockId=existingBlock?.id||id();
            const blockData={...(existingBlock?.data||{}),sessionId:session.id,exerciseId:exercise.id,nameSnapshot:existingBlock?.data.nameSnapshot||target.nameSnapshot||exercise.data.name,position:existingBlock?.data.position??nextPosition(existing),referencePlanVersionId:version.id,referenceTargetIndex:targetIndex,...(target.prescriptionId?{prescriptionId:target.prescriptionId}:{}),...((target.restSeconds??version.data.restSeconds)!=null?{restSeconds:target.restSeconds??version.data.restSeconds}:{})};
            await ctx.write('blocks',blockData,blockId,false,existingBlock?.revision??0);
            if(!actual.data.planVersionId)await ctx.write('sessions',{...actual.data,planVersionId:version.id},actual.id,false,actual.revision);
            await ctx.refresh();
            ctx.close();
            requestAnimationFrame(()=>document.querySelector('[data-reorder-id="'+blockId+'"]')?.scrollIntoView({block:'start'}));
        }catch(e){setError(e instanceof Error?e.message:String(e));}
        finally{lock.current=false;setAdding(false);}
    }
    const [query, setQuery] = React.useState('');
    const selector = React.useRef<HTMLSelectElement>(null);
    useModalCloseHandler(() => {
        ctx.close();
        // Native sheet focus can scroll the editor; return to the same set after dismissal.
        requestAnimationFrame(() => window.scrollTo({ top: scrollTop, behavior: 'instant' }));
    });
    const locale = getPreferences().locale;
    const terms = query.normalize('NFKC').toLocaleLowerCase(locale).trim().split(/\s+/);
    const scheduled = choices.filter(item => item.scheduled);
    const showScheduledChoices = !selected && scheduled.length > 1;
    const groups = new Map<string, PlanChoice[]>();
    let choice: PlanChoice | undefined;
    for (const item of choices) {
        if (showScheduledChoices && item.scheduled) continue;
        const text = `${item.group} ${item.name}`.normalize('NFKC').toLocaleLowerCase(locale).replace(/\s+/g, '');
        if (!terms.every(term => text.includes(term))) continue;
        const group = groups.get(item.group);
        if (group) group.push(item);
        else groups.set(item.group, [item]);
        if (item.version.id === selected) choice = item;
    }
    const choose = (versionId: string) => {
        setSelected(versionId);
        onChoose(versionId);
        setQuery('');
    };
    const chooseLabel = showScheduledChoices ? c('其他課表', 'Other plans', '他のプラン') : c('選擇課表', 'Choose a plan', 'プランを選択');
    const otherCount = showScheduledChoices ? choices.length - scheduled.length : choices.length;
    return <div className="workout-plan-content">
        {showScheduledChoices && <div className="workout-plan-scheduled" role="group" aria-label={date}>
            <time dateTime={date}>{date}</time>
            {scheduled.map(item => <Button key={item.version.id} data-ux-action="choose_plan" onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
                choose(item.version.id);
                if (event.detail === 0) requestAnimationFrame(() => selector.current?.focus({ preventScroll: true }));
            }}>{item.name}</Button>)}
        </div>}
        {choices.length > 1 && otherCount > 0 && <search>
            {otherCount > 12 && <ControlLabel label={c('搜尋課表', 'Search plans', 'プランを検索')}>
                <input type="search" value={query} spellCheck={false} autoCapitalize="none" onChange={event => setQuery(event.target.value)}/>
            </ControlLabel>}
            {groups.size ? <ControlLabel label={chooseLabel}>
                <select ref={selector} data-ux-action="choose_plan" value={choice?.version.id || ''} onChange={event => choose(event.target.value)}>
                    <option value="" disabled>—</option>
                    {[...groups].map(([group, options]) => <optgroup key={group} label={group}>
                        {options.map(item => <option key={item.version.id} value={item.version.id}>{item.name}</option>)}
                    </optgroup>)}
                </select>
            </ControlLabel> : <p role="status">{c('找不到課表', 'No matching plans', '該当するプランがありません')}</p>}
        </search>}
        {choices.length === 1 && <strong>{choice?.name}</strong>}
        {choice && <>
            <ProgramPrescription targets={choice.version.data.targets} rows={records(ctx, 'exercises')} owner={ctx.user.id} targetAction={session?.data.status==='active'?(target,index)=><Button kind="text small" disabled={adding} aria-label={c('加入 '+exerciseName(target.nameSnapshot),'Add '+exerciseName(target.nameSnapshot),exerciseName(target.nameSnapshot)+'を追加')} onClick={()=>void addTarget(target,choice!.version,index)}><Icon name="plus" size={16}/>{c('加入','Add','追加')}</Button>:undefined}/>
            {error&&<p className="error-box" role="alert">{error}</p>}
            {choice.version.data.note && <p className="preserve">{choice.version.data.note}</p>}
        </>}
    </div>;
}

export function WorkoutPlanReference({ ctx, date, session, disabled }: { ctx: UIContext; date: string; session?: RecordRow; disabled?: boolean }) {
    const owner = ctx.user.id, linkedVersionId = session?.data.planVersionId;
    const rows = recordRowsForKinds(ctx.rows, referenceKinds);
    const locale = getPreferences().locale;
    const { choices, defaultId } = React.useMemo(() => referenceChoices(rows, owner, date, linkedVersionId), [rows, owner, date, linkedVersionId, locale]);
    if (!choices.length) return null;
    return <Button kind={(session ? 'small ' : '') + 'workout-plan-reference'} disabled={disabled} aria-haspopup="dialog" aria-label={c('查看課表', 'View plan', 'プランを見る')} data-ux-action="open_plan_reference" onClick={() => {
        const workoutScope = session && linkedVersionId ? `${session.id}:${linkedVersionId}` : date;
        const scope = `${owner}:${ctx.privacyGeneration || 0}:${workoutScope}`;
        const recent = lastChoice.get(ctx.repo);
        const initialId = recent?.scope === scope && choices.some(item => item.version.id === recent.versionId) ? recent.versionId : defaultId;
        ctx.modal(c('課表', 'Workout plan', 'プラン'), <PlanReferenceContent ctx={ctx} date={date} choices={choices} initialId={initialId} scrollTop={window.scrollY}
            onChoose={versionId => lastChoice.set(ctx.repo, { scope, versionId })} session={session}/>);
    }}><Icon name="journal" size={18}/><span className="workout-plan-reference-label">{c('課表', 'Plan', 'プラン')}</span></Button>;
}
