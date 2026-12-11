import { exerciseName } from '../lib/exercise-names.ts';
import { exerciseNumber } from '../lib/training.ts';
import { exerciseUnits, exerciseMetricUnit } from '../../../../packages/domain/exercise-settings.ts';
import { trainingPerformanceData } from '../../../../packages/domain/exercise-performance.ts';
import { getPreferences, formatMeasurement, today } from '../lib/preferences.ts';
import { t } from '../lib/i18n.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import * as React from 'react';
import { selectHealthView } from '../../../../packages/domain/health-display.ts';
import { sleepMetrics } from '../../../../packages/domain/sleep-summary.ts';
import { weekStart } from '../../../../packages/domain/preferences.ts';
import { sessionSleep, sleepType } from '../../../../packages/domain/sleep.ts';
import { dateOnly, id } from '../../../../packages/domain/types.ts';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import type { RecordQuery } from '../../../../packages/storage/repository.ts';
import { validDate } from '../../../../packages/domain/validate.ts';
import { Button, Heading, Empty, Icon } from '../components/ui.tsx';
import { records } from '../lib/context.ts';
import type { UIContext } from '../lib/context.ts';
import { displayValue, sessionDisplayName } from '../lib/presentation.ts';
import { fmt, dayMove, monday } from '../lib/api.ts';
import { journalReadingIndex, journalSessionContent, journalTrainingTotals, journalTrainingVolume, journalReadingView, journalUrlView, journalViewKey, journalViewUrl, journalBookmarks, resolveJournalBookmark, writeJournalBookmark } from '../lib/journal-reading.ts';
import type { JournalReadingView, JournalReadingIndex } from '../lib/journal-reading.ts';
import { setTags, setTagLabel } from '../lib/set-tags.ts';
import { journalContextIndex, journalContextForDate } from '../lib/journal-context.ts';
import type { JournalContextIndex, JournalDayContext } from '../lib/journal-context.ts';
import { BodyQuestionAnswers } from '../components/BodyQuestions.tsx';
import { ExerciseThumbnail } from '../components/ExerciseThumbnail.tsx';
import { blockExerciseMedia, exerciseCatalog } from '../lib/exercises.ts';
import type { ExerciseCatalog } from '../lib/exercises.ts';
import { mergeScopeRows, readScopedExerciseMedia, readScopedTrainingMedia, readScopedRows, readScopedWorkouts, sameRecordScope } from '../lib/scoped-records.ts';
import { mediaSelection, trainingAttachmentTargets } from '../lib/media-selection.ts';
import { TrainingMediaButton } from '../components/TrainingMediaButton.tsx';
import './Journal.css';

function BodyJournalValues({ row }: any) {
    return <span className="journal-context-values">{[['energy', '精神'], ['fatigue', '疲勞'], ['stress', '壓力']].map(([key, label]) => row.data[key] != null && <span key={key}>{t(label)} <b>{fmt(row.data[key])}</b></span>)}<BodyQuestionAnswers answers={row.data.answers} compact/></span>;
}
function JournalBackground({ row }: any) {
    const precision = { day: '日期', month: '月份', year: '年份', approximate: '約略時間', unknown: '不指定' };
    return <li><p className="preserve">{row.data.content}</p><small>{t(precision[row.data.datePrecision as keyof typeof precision] || '不指定')} · {row.data.validFrom || t('未限定開始')} — {row.data.validTo || t('持續／未限定結束')}</small></li>;
}
function DayContext({ context }: { context: JournalDayContext }) {
    const { journals, events, unlocatedEvents } = context;
    if (!journals.length && !events.length && !unlocatedEvents.length) return null;
    return <div className="journal-day-context">
        {!!journals.length && <details className="journal-context-group"><summary><span>{t('主觀狀態')} · {t`${journals.length} 筆`}</span>{journals.length === 1 ? <BodyJournalValues row={journals[0]}/> : <small>{t('查看同日各筆紀錄')}</small>}</summary><div className="journal-context-records">{journals.map(row => <section key={row.id} data-context-record-id={row.id}><time dateTime={row.data.date}>{row.data.date}</time><BodyJournalValues row={row}/>{row.data.discomfort && <p className="preserve">{t('痠痛／不適部位')}：{row.data.discomfort}</p>}{row.data.note && <p className="preserve">{row.data.note}</p>}</section>)}</div></details>}
        {!!events.length && <details className="journal-context-group"><summary><span>{t('背景事件')} · {t`${events.length} 筆`}</span><small className="journal-context-preview">{events[0].data.content}</small></summary><ul className="journal-context-events">{events.map(row => <JournalBackground key={row.id} row={row}/>)}</ul></details>}
        {!!unlocatedEvents.length && <details className="journal-context-group"><summary><span>{t('時間未定位的背景事件')} · {t`${unlocatedEvents.length} 筆`}</span></summary><ul className="journal-context-events">{unlocatedEvents.map(row => <JournalBackground key={row.id} row={row}/>)}</ul></details>}
    </div>;
}
function SetSummary({ sets, exercise, block }: { sets: RecordRow[]; exercise?: RecordRow; block: RecordRow }) { const units = exerciseUnits(exercise, getPreferences().weightUnit); const show = (value: number, key: 'weight' | 'seconds' | 'meters') => exerciseNumber(value, key, units) + ' ' + exerciseMetricUnit(key, units); const grouped: any[] = []; for (const row of sets) {
    const d = row.data;
    const perHand = trainingPerformanceData(exercise?.data || {}, block.data, d).weightMode === 'per_hand';
    const signature = JSON.stringify([perHand, d.weight, d.reps, d.seconds, d.meters, d.effort, d.effortScale, d.side, d.setKind, d.status, d.note, [...setTags(d.tags)].sort()]);
    const last = grouped[grouped.length - 1];
    if (last && last.signature === signature)
        last.count++;
    else
        grouped.push({ d, perHand, count: 1, signature });
} return <div className="set-summary">{grouped.map((g, i) => <div key={i}><span>{[g.d.weight != null ? show(g.d.weight, 'weight') + (g.perHand ? c('/單手', '/hand', '/片手') : '') : null, g.d.reps != null ? (g.d.weight != null ? String(g.d.reps) : t`${g.d.reps} 下`) : null, g.d.seconds != null ? show(g.d.seconds, 'seconds') : null, g.d.meters != null ? show(g.d.meters, 'meters') : null].filter(Boolean).join(' × ') || t("未填組次")}</span>{g.count > 1 && <b> {t`× ${g.count} 組`}</b>}{g.d.effort != null && <small>{g.d.effortScale} {g.d.effort}</small>}{g.d.setKind === 'warmup' && <small>{t("暖身")}</small>}{g.d.status === 'failed' && <small className="danger-text">{t("失敗")}</small>}{g.d.status === 'planned' && <small>{t("待記錄")}</small>}{g.d.status === 'partial' && <small>{t('部分完成')}</small>}{setTags(g.d.tags).map((tag: string, index: number) => <small key={index}>{setTagLabel(tag)}</small>)}{g.d.side && g.d.side !== 'both' && <small>{g.d.side === 'left' ? t("左") : g.d.side === 'right' ? t("右") : t("交替")}</small>}{g.d.note && <p className="set-note">{g.d.note}</p>}</div>)}</div>; }
function JournalExercise({ ctx, block, sets, exercise, catalog }: { ctx: UIContext; block: RecordRow; sets: RecordRow[]; exercise?: RecordRow; catalog: ExerciseCatalog }) {
    const { mediaId } = blockExerciseMedia(catalog, exercise, block);
    return <section className="journal-exercise">
        <ExerciseThumbnail ctx={ctx} exercise={exercise} mediaId={mediaId} playing={false}/>
        <div className="journal-exercise-content"><h3>{exerciseName(block.data.nameSnapshot)}</h3><SetSummary sets={sets} exercise={exercise} block={block}/></div>
    </section>;
}
function DayCard({ ctx, session, blocks, sets, setsByBlock, exercises, catalog, healthVisible = false, selectedHealth = [], dayContext, onEdit }: any) {
    const day = new Date(session.data.date + 'T12:00:00').toLocaleDateString(getPreferences().locale, { weekday: 'short' });
    const cutoff=Date.parse(session.data.startAt);
    const selected=healthVisible?selectHealthView(selectedHealth.filter((row:RecordRow)=>row.kind!=='sleep'||!Number.isFinite(cutoff)||Date.parse(row.data.endAt)<=cutoff),getPreferences().timezone):[];
    const health = healthVisible ? selected.filter((r: any) => r.kind === 'health' && r.data.date === session.data.date && ['weight', 'hrv', 'rhr'].includes(r.data.metric)) : [];
    const sleeps = healthVisible ? sessionSleep(selected, session, getPreferences().timezone) : [];
    const sleepLabels = { main: '主睡眠', nap: '午睡／補眠', unknown: '類型未標記' };
    const volume = journalTrainingVolume(sets, exercises);
    const planned = sets.filter((row: RecordRow) => row.data.status === 'planned').length;
    const originals = new Set(trainingAttachmentTargets(ctx.rows, ctx.user.id, session).flatMap(target => mediaSelection(ctx.rows, ctx.user.id, { target }).assets.map(asset => asset.id))).size;
    const healthLabel = (metric: string) => metric === 'hrv' ? 'HRV' : metric === 'rhr' ? 'RHR' : displayValue(metric, 'metric');
    return <article className="day-card" data-session-id={session.id} tabIndex={onEdit ? 0 : undefined} role={onEdit ? "link" : undefined} onClick={onEdit ? (event) => { if (!(event.target as HTMLElement).closest("button, a, input, summary, details")) onEdit(); } : undefined} onKeyDown={onEdit ? (event) => { if (event.target === event.currentTarget && event.key === "Enter") { event.preventDefault(); onEdit(); } } : undefined}><header><div><time dateTime={session.data.date}>{session.data.date}</time><span>{day}</span>{sessionDisplayName(session.data) && <p>{sessionDisplayName(session.data)}</p>}</div><div className="day-actions"><span className="journal-card-totals"><small>{planned ? t`${sets.length - planned} 組已記錄` + t` · ${planned} 組待記錄` : t`${sets.length} 組`}</small>{volume > 0 && <small className="journal-volume" aria-label={t("訓練量")}>{formatMeasurement(volume, "kg")}·{t("次")}</small>}</span>{originals > 0 && <TrainingMediaButton ctx={ctx} target={session} label={c(originals + " 份原始附件", originals + (originals === 1 ? " original" : " originals"), originals + " 件の元ファイル")} accessibleLabel={c("開啟這次訓練的原始附件", "Open originals for this workout", "このトレーニングの元ファイルを開く")}/>}{onEdit && <Button kind="icon" aria-label={t("編輯訓練")} onClick={onEdit}><Icon name="arrow" size={18}/></Button>}</div></header><div className="day-content">{blocks.map((b: any) => <JournalExercise key={b.id} ctx={ctx} block={b} sets={setsByBlock.get(b.id) || []} exercise={exercises.get(b.data.exerciseId)} catalog={catalog}/>)}{!blocks.length && <p className="muted">{t("尚未加入動作")}</p>}</div>{session.data.note && <div className="day-note"><strong>{t("訓練筆記")}</strong><p>{session.data.note}</p></div>}{(health.length > 0 || sleeps.length > 0) && <div className="day-health">{health.map((h: any) => <span key={h.id}>{healthLabel(h.data.metric)} <b>{formatMeasurement(h.data.value, h.data.unit)}</b></span>)}{sleeps.map((s:RecordRow) => {const metrics=sleepMetrics(s.data)!;return <span key={s.id} data-sleep-id={s.id}>{t(sleepLabels[sleepType(s.data)])}{metrics.totalAsleepMs===null&&<> · {t(metrics.asleepMs===null?'睡眠區間':'已記錄睡眠')}</>}<b>{fmt((metrics.totalAsleepMs??metrics.asleepMs??metrics.durationMs)/3600000, 'h')}</b></span>;})}</div>}{healthVisible && dayContext && <DayContext context={dayContext}/>}</article>;
}

interface State extends JournalReadingView {
    limit: number;
    filtersOpen: boolean;
    bookmarkForm: boolean;
    bookmarkName: string;
    selectedBookmark: string;
    bookmarkBusy: boolean;
    bookmarkError: string;
    notice: string;
    scoped?: { owner: UIContext; key: string; rows: RecordRow[]; failed?: boolean };
}
export class Journal extends React.Component<{ ctx: UIContext }, State> {
    searchInput = React.createRef<HTMLInputElement>();
    dateInput = React.createRef<HTMLInputElement>();
    periodControl = React.createRef<HTMLButtonElement>();
    readingRows?: UIContext['rows'];
    readingUserId = '';
    readingIndex?: JournalReadingIndex;
    mediaCatalog?: ExerciseCatalog;
    contextRows?: UIContext['rows'];
    contextUserId = '';
    contextIndex?: JournalContextIndex;
    sourceSessionId?: string;
    citedExerciseId?: string;
    explicitUrl = false;
    returnTo = "";
    returnScroll?: number;
    returnLimit?: number;
    preferenceId = id();
    bookmarkId = '';
    bookmarkSaving = false;
    mounted = false;
    positionReady = false;
    hydrating = true;
    scrollTimer?: ReturnType<typeof setTimeout>;
    restoreFrame?: number;
    metaQueue = Promise.resolve();
    coachRows?: UIContext['rows'];
    coachRepo?: UIContext['repo'];
    coachInputRevision = 0;
    coachSignature = '';
    scopedRequest?: { owner: UIContext; key: string; read: Promise<void> };
    scopedRowsCache?: { base: RecordRow[]; chosen?: RecordRow[]; rows: RecordRow[] };
    owner: { repo: UIContext['repo']; userId: string; generation: number };
    constructor(p: any) {
        super(p);
        const sessions = records(p.ctx, 'sessions').filter(row => row.userId === p.ctx.user.id), dates = sessions.map(x => x.data.date).sort();
        const hash = typeof location === 'undefined' ? '' : location.hash;
        const params = new URLSearchParams(hash.split('?')[1] || '');
        const back = params.get('returnTo') || '';
        this.returnTo = back.startsWith('/journal?') ? back : '';
        const scroll = Number(params.get('scroll'));
        if (params.has('scroll') && Number.isFinite(scroll) && scroll >= 0) this.returnScroll = scroll;
        const limit = Number(params.get('limit'));
        if (Number.isSafeInteger(limit) && limit >= 30) this.returnLimit = limit;
        const requested = params.get('session');
        const source = sessions.find(row => row.id === requested);
        this.sourceSessionId = source?.id;
        const d = source?.data.date || dates[dates.length - 1] || today();
        const sourceIndex = source ? sessions.filter(row => row.data.date === d).sort((a, b) => a.createdAt.localeCompare(b.createdAt)).findIndex(row => row.id === source.id) : -1;
        // Exercise citations open the exercise's history, including records older than the default month.
        const exercise = params.get('view') === 'exercise' ? params.get('exercise') : null;
        if (p.ctx.repo?.readScopedView && exercise && (!params.has('from') || !params.has('to'))) this.citedExerciseId = exercise;
        const exerciseSessions = exercise ? new Set(records(p.ctx, 'blocks').filter(row => row.userId === p.ctx.user.id && row.data.exerciseId === exercise).map(row => row.data.sessionId)) : null;
        const exerciseDates = exerciseSessions ? sessions.filter(row => exerciseSessions.has(row.id)).map(row => row.data.date).sort() : [];
        const fallback = { view: source ? 'day' : 'week', anchor: d, anchorFallback: d, from: exerciseDates[0] || dayMove(d, -27), to: exerciseDates[exerciseDates.length - 1] || d, compareFrom: dayMove(d, -55), compareTo: dayMove(d, -28), query: '', exercise: '', equipment: '', family: '', health: false, cycle: '', searchScope: 'all' as const };
        const url = !source && journalUrlView(hash, fallback);
        this.explicitUrl = !!url;
        this.state = { ...(url || fallback), limit: Math.max(this.returnLimit ?? 30, sourceIndex + 1), filtersOpen: (url || fallback).view === 'exercise', bookmarkForm: false, bookmarkName: '', selectedBookmark: '', bookmarkBusy: false, bookmarkError: '', notice: '' };
        this.owner = { repo: p.ctx.repo, userId: p.ctx.user.id, generation: p.ctx.privacyGeneration ?? 0 };
    }
    current = (owner = this.owner) => this.mounted && owner.repo === this.props.ctx.repo && owner.userId === this.props.ctx.user.id && owner.generation === (this.props.ctx.privacyGeneration ?? 0);
    saveMeta = (key: string, value: unknown) => {
        const owner = this.owner;
        this.metaQueue = this.metaQueue.then(async () => { if (this.current(owner)) await owner.repo.meta(key, value, owner.generation); }).catch(() => {});
    };
    capturePosition = () => {
        if (!this.positionReady || this.sourceSessionId || !this.current()) return;
        const visible = Array.from(document.querySelectorAll<HTMLElement>('.day-card[data-session-id]')).find(card => card.getBoundingClientRect().bottom > 0);
        const position = { top: window.scrollY, sessionId: visible?.dataset.sessionId, offset: visible?.getBoundingClientRect().top, viewKey: journalViewKey(this.state) };
        // Start the atomic guarded write before unmount; queued stale writes are skipped.
        void this.owner.repo.meta('journalPosition', position, this.owner.generation).catch(() => {});
    };
    onScroll = () => { clearTimeout(this.scrollTimer); this.scrollTimer = setTimeout(this.capturePosition, 150); };
    recordScopes = (): RecordQuery[] => {
        const s = this.state, { from, to } = this.period(), searchAll = !!s.query.trim() && s.searchScope !== 'period';
        const ranges: Pick<RecordQuery, 'from' | 'to'>[] = searchAll ? [{}] : [{ from, to }];
        if (!searchAll && s.view === 'compare') ranges.push({ from: s.compareFrom, to: s.compareTo });
        if (!searchAll && s.view === 'month' && validDate(from)) {
            const first = weekStart(from, getPreferences().weekStartsOn);
            const last = dayMove(first, 41);
            if (validDate(first) && validDate(last)) ranges[0] = { from: first, to: last };
        }
        const scopes: RecordQuery[] = [];
        for (const range of ranges) {
            if (!searchAll && (!validDate(range.from) || !validDate(range.to) || range.from > range.to)) continue;
            scopes.push({ kinds: ['sessions'], ...range, ...(s.view === 'exercise' && s.exercise ? { exerciseIds: [s.exercise] } : {}), includeSessionChildren: true });
            if (s.health) {
                scopes.push({ kinds: ['health', 'body_journal'], ...range });
                const sleepFrom = range.from && dayMove(range.from, -2), sleepTo = range.to && dayMove(range.to, 2);
                scopes.push({ kinds: ['sleep'], from: validDate(sleepFrom) ? sleepFrom : range.from, to: validDate(sleepTo) ? sleepTo : range.to });
            }
        }
        if (s.health && scopes.length) scopes.push({ kinds: ['memories'] });
        return scopes;
    };
    scopedSnapshot = () => {
        const { ctx } = this.props, { scoped } = this.state;
        return scoped && sameRecordScope(scoped.owner, ctx) && scoped.key === JSON.stringify(this.recordScopes()) ? scoped : undefined;
    };
    readJournalRows = (retry = false) => {
        const owner = this.props.ctx;
        if (this.hydrating || !owner.repo?.readScopedView) return;
        const scopes = this.recordScopes(), key = JSON.stringify(scopes);
        if (!retry && this.scopedRequest?.key === key && sameRecordScope(owner, this.scopedRequest.owner) && owner.recordVersion === this.scopedRequest.owner.recordVersion) return this.scopedRequest.read;
        const current = () => this.current() && this.scopedRequest?.read === read && sameRecordScope(owner, this.props.ctx) && owner.recordVersion === this.props.ctx.recordVersion;
        const read = (scopes.length ? readScopedWorkouts(owner, scopes) : Promise.resolve([])).then(rows => {
            if (!current()) return;
            this.setState({ scoped: { owner, key, rows } });
            const exercises = [...new Set<string>(rows.flatMap(row => row.kind === 'blocks' && !row.deletedAt ? [row.data.exerciseId] : []))];
            void Promise.all([readScopedExerciseMedia(owner, exercises, [...owner.rows, ...rows]), readScopedTrainingMedia(owner, rows)]).then(parts => {
                const media = parts.flat();
                if (media.length && current()) this.setState({ scoped: { owner, key, rows: mergeScopeRows(rows, media) } });
            }, () => {});
        }, () => { if (current()) this.setState({ scoped: { owner, key, rows: this.scopedSnapshot()?.rows || [], failed: true } }); });
        this.scopedRequest = { owner, key, read };
        return read;
    };
    readingContext = () => {
        const { ctx } = this.props;
        if (!ctx.repo?.readScopedView) return ctx;
        const chosen = this.scopedSnapshot()?.rows;
        if (this.scopedRowsCache?.base !== ctx.rows || this.scopedRowsCache.chosen !== chosen) {
            const base = ctx.rows.filter(row => row.kind !== 'sessions' && row.kind !== 'blocks' && row.kind !== 'sets');
            this.scopedRowsCache = { base: ctx.rows, chosen, rows: chosen ? mergeScopeRows(base, chosen) : base };
        }
        return { ...ctx, rows: this.scopedRowsCache.rows };
    };
    publishCoachContext = () => {
        const ctx = this.readingContext(), s = this.state;
        if (!ctx.publishPageCoach || !this.current()) return;
        if (this.coachRepo !== ctx.repo) { this.coachRepo = ctx.repo; this.coachSignature = ''; this.coachRows = undefined; }
        if (this.coachRows !== ctx.rows) { this.coachRows = ctx.rows; this.coachInputRevision++; }
        const period = this.period();
        const periodReady = ['range', 'compare', 'exercise', 'cycle'].includes(s.view) ? validDate(period.from) && validDate(period.to) && period.from <= period.to && (s.view !== 'compare' || validDate(s.compareFrom) && validDate(s.compareTo) && s.compareFrom <= s.compareTo) : validDate(s.anchor);
        const searchAll = !!s.query.trim() && s.searchScope !== 'period';
        const from = periodReady && !searchAll ? period.from : undefined, to = periodReady && !searchAll ? period.to : undefined;
        const source = periodReady && s.view === 'day' && ctx.rows.find(row => row.kind === 'sessions' && row.userId === ctx.user.id && !row.deletedAt && row.id === this.sourceSessionId && row.data.date === from && from === to);
        const focused = source && journalSessionContent(this.readingRows === ctx.rows && this.readingUserId === ctx.user.id && this.readingIndex || journalReadingIndex(ctx.rows, ctx.user.id), source, s).matches ? source : undefined;
        const view = { key: 'journal:' + journalViewKey({ ...s, ...period }) + (focused ? ':' + focused.id : ''), title: t('訓練日誌'), from, to, autoAnalyze: false, inputRevision: String(this.coachInputRevision),
            ...(focused ? { page: { kind: 'session' as const, id: focused.id } } : {}),
            hint: { from, to, anchor: s.anchor, periodReady, view: s.view, query: s.query, searchScope: s.searchScope || 'all', exerciseId: s.exercise, equipment: s.equipment, family: s.family, health: s.health, cycleId: s.cycle, ...(s.view === 'compare' ? { compareFrom: s.compareFrom, compareTo: s.compareTo } : {}), ...(focused ? { sessionId: focused.id } : {}) } };
        const signature = JSON.stringify([ctx.user.id, ctx.privacyGeneration ?? 0, view]);
        if (signature !== this.coachSignature) { this.coachSignature = signature; ctx.publishPageCoach(view); }
    };
    async componentDidMount() {
        this.mounted = true;
        this.publishCoachContext();
        const owner = this.owner, initial = journalViewKey(this.state), initialLimit = this.state.limit;
        if (this.sourceSessionId) {
            this.hydrating = false;
            if (this.props.ctx.repo?.readScopedView) await this.readJournalRows();
            if (!this.current(owner)) return;
            this.restoreFrame = requestAnimationFrame(() => {
                if (!this.current(owner) || location.hash.split('?')[0] !== '#/journal') return;
                const card = Array.from(document.querySelectorAll<HTMLElement>('.day-card[data-session-id]')).find(card => card.dataset.sessionId === this.sourceSessionId);
                if (card) window.scrollTo({ top: Math.max(0, window.scrollY + card.getBoundingClientRect().top - 96), behavior: 'instant' });
                this.positionReady = true;
                window.addEventListener('scroll', this.onScroll, { passive: true });
                window.addEventListener('pagehide', this.capturePosition);
            });
            return;
        }
        let saved: Partial<State> | undefined, position: { top: number; sessionId?: string; offset?: number; viewKey?: string } | undefined;
        try { [saved, position] = await Promise.all([owner.repo.meta<Partial<State>>('journalView'), owner.repo.meta<typeof position>('journalPosition')]); } catch {}
        if (!this.current(owner)) return;
        const ctx = this.props.ctx;
        let citedRange: { from?: string; to?: string } = {};
        if (this.citedExerciseId && ctx.repo.readScopedView && initial === journalViewKey(this.state)) {
            try {
                const rows = await readScopedRows(ctx, [{ kinds: ['sessions'], exerciseIds: [this.citedExerciseId] }]);
                if (!this.current(owner)) return;
                if (initial === journalViewKey(this.state)) {
                    const dates = rows.filter(row => row.kind === 'sessions' && !row.deletedAt && validDate(row.data.date)).map(row => row.data.date as string).sort();
                    const params = new URLSearchParams(location.hash.split('?')[1] || '');
                    if (dates.length) citedRange = { ...(!params.has('from') ? { from: dates[0] } : {}), ...(!params.has('to') ? { to: dates[dates.length - 1] } : {}) };
                }
            } catch { if (!this.current(owner)) return; }
        }
        let unchanged = false, restore = false, restoredViewKey = '', restoredLimit = initialLimit;
        this.setState(previous => {
            if (!this.current(owner)) return null;
            unchanged = initial === journalViewKey(previous) && previous.limit === initialLimit;
            const view = !this.explicitUrl && unchanged ? journalReadingView(saved, previous) : { ...journalReadingView(previous, previous), ...(unchanged ? citedRange : {}) };
            restoredViewKey = journalViewKey(view);
            restore = unchanged && (position?.viewKey ? position.viewKey === restoredViewKey : !this.explicitUrl || journalViewKey(journalReadingView(saved, previous)) === restoredViewKey);
            const limit = unchanged ? this.returnLimit ?? (Number.isInteger(saved?.limit) && saved!.limit! >= 30 ? saved!.limit! : previous.limit) : previous.limit;
            restoredLimit = limit;
            return { ...view, limit, filtersOpen: view.view === 'exercise' || previous.filtersOpen };
        }, async () => {
            if (!this.current(owner) || location.hash.split('?')[0] !== '#/journal') return;
            this.hydrating = false;
            this.updateUrl();
            this.saveMeta('journalView', { ...journalReadingView(this.state, this.state), limit: this.state.limit });
            if (ctx.repo.readScopedView) await this.readJournalRows();
            if (!this.current(owner)) return;
            this.restoreFrame = requestAnimationFrame(() => {
                if (!this.current(owner) || location.hash.split('?')[0] !== '#/journal') return;
                const card = restore && position?.sessionId && Array.from(document.querySelectorAll<HTMLElement>('.day-card[data-session-id]')).find(card => card.dataset.sessionId === position.sessionId);
                const target = card && position && position.top > 200 && Number.isFinite(position.offset) ? window.scrollY + card.getBoundingClientRect().top - position.offset! : restore ? position?.top || 0 : 0;
                if (unchanged && journalViewKey(this.state) === restoredViewKey && this.state.limit === restoredLimit) window.scrollTo({ top: Math.max(0, this.returnScroll ?? target), behavior: 'instant' });
                this.positionReady = true;
                window.addEventListener('scroll', this.onScroll, { passive: true });
                window.addEventListener('pagehide', this.capturePosition);
            });
        });
    }
    componentWillUnmount() { this.capturePosition(); this.mounted = false; this.props.ctx.publishPageCoach?.(null); clearTimeout(this.scrollTimer); if (this.restoreFrame) cancelAnimationFrame(this.restoreFrame); window.removeEventListener('scroll', this.onScroll); window.removeEventListener('pagehide', this.capturePosition); }
    updateUrl = () => { if (!this.sourceSessionId && typeof history !== 'undefined' && location.hash.split('?')[0] === '#/journal') history.replaceState(history.state, '', journalViewUrl(this.state) + (this.returnTo ? '&returnTo=' + encodeURIComponent(this.returnTo) : '') + (this.returnScroll != null ? '&scroll=' + this.returnScroll : '')); };
    componentDidUpdate(p: { ctx: UIContext }, previous: State) {
        if (p.ctx.repo !== this.props.ctx.repo || p.ctx.user.id !== this.props.ctx.user.id || (p.ctx.privacyGeneration ?? 0) !== (this.props.ctx.privacyGeneration ?? 0)) {
            this.owner = { repo: this.props.ctx.repo, userId: this.props.ctx.user.id, generation: this.props.ctx.privacyGeneration ?? 0 };
            this.bookmarkSaving = false;
            this.hydrating = false;
            this.scopedRequest = undefined;
            this.setState({ query: '', bookmarkForm: false, bookmarkName: '', bookmarkError: '', bookmarkBusy: false, notice: '', selectedBookmark: '', scoped: undefined });
            return;
        }
        if (p.ctx.rows !== this.props.ctx.rows && this.state.selectedBookmark && !journalBookmarks(this.props.ctx.rows, this.props.ctx.user.id, this.state).some(bookmark => bookmark.id === this.state.selectedBookmark)) {
            this.setState({ selectedBookmark: '', notice: '' });
        }
        if (p.ctx.rows !== this.props.ctx.rows && this.state.view === 'cycle' && this.state.cycle) {
            const { from, to } = this.period();
            if (from !== this.state.from || to !== this.state.to) { this.setState({ from, to }); return; }
        }
        if (this.sourceSessionId && journalViewKey(previous) !== journalViewKey(this.state)) this.sourceSessionId = undefined;
        if (!this.hydrating && !this.sourceSessionId && (journalViewKey(previous) !== journalViewKey(this.state) || previous.limit !== this.state.limit)) {
            this.updateUrl();
            this.saveMeta('journalView', { ...journalReadingView(this.state, this.state), limit: this.state.limit });
        }
        this.publishCoachContext();
        void this.readJournalRows();
    }
    period = () => {
        const s = this.state, anchor = validDate(s.anchor) ? s.anchor : validDate(s.anchorFallback) ? s.anchorFallback : today();
        if (s.view === 'week') { const from = weekStart(anchor, getPreferences().weekStartsOn); return { from, to: dayMove(from, 6) }; }
        if (s.view === 'month') return { from: anchor.slice(0, 7) + '-01', to: dateOnly(new Date(+anchor.slice(0, 4), +anchor.slice(5, 7), 0, 12)) };
        if (s.view === 'year') return { from: anchor.slice(0, 4) + '-01-01', to: anchor.slice(0, 4) + '-12-31' };
        if (['range', 'compare', 'exercise', 'cycle'].includes(s.view)) {
            const cycle = s.view === 'cycle' && this.cycles().find(row => row.id === s.cycle);
            return { from: cycle ? cycle.data.from : s.from, to: cycle ? cycle.data.to : s.to };
        }
        return { from: anchor, to: anchor };
    };
    selectBookmark = (selectedBookmark: string) => {
        const bookmark = journalBookmarks(this.props.ctx.rows, this.props.ctx.user.id, this.state).find(item => item.id === selectedBookmark);
        if (!bookmark) { this.setState({ selectedBookmark: '', notice: '' }); return; }
        const { view, notice } = resolveJournalBookmark(bookmark, this.props.ctx.rows, this.props.ctx.user.id);
        this.setState({ ...view, selectedBookmark, notice, limit: 30, bookmarkError: '', filtersOpen: view.view === 'exercise' || this.state.filtersOpen });
    };
    clearFilters = () => this.setState({ exercise: '', equipment: '', family: '', selectedBookmark: '', limit: 30 });
    resetFilters = () => this.setState({ query: '', exercise: '', equipment: '', family: '', selectedBookmark: '', limit: 30 }, () => this.searchInput.current?.focus({ preventScroll: true }));
    returnUrl = () => journalViewUrl(this.state).slice(1) + '&scroll=' + window.scrollY + '&limit=' + this.state.limit;
    openSession = (sessionId: string) => {
        this.props.ctx.toast('');
        const back = this.returnUrl();
        history.replaceState(history.state, '', '#' + back);
        this.props.ctx.goto('/train?' + new URLSearchParams({ session: sessionId, returnTo: back }));
    };
    openCalendarDay = (anchor: string) => {
        const back = this.returnUrl();
        history.replaceState(history.state, '', '#' + back);
        this.props.ctx.goto(journalViewUrl({ ...this.state, anchor, anchorFallback: anchor, view: 'day' }).slice(1) + '&returnTo=' + encodeURIComponent(back));
    };
    openDay = (anchor: string) => this.setState({ anchor, anchorFallback: anchor, view: 'day', limit: 30 }, () => this.periodControl.current?.focus({ preventScroll: true }));
    recent = async (latestInView?: string) => {
        const { ctx } = this.props, s = this.state, view = journalViewKey(s);
        let latest = latestInView;
        if (ctx.repo?.readScopedView) {
            if (!s.exercise && !s.equipment && !s.family) latest = records(ctx, 'sessions').filter(row => row.userId === ctx.user.id && validDate(row.data.date)).map(row => row.data.date).sort().at(-1);
            else {
                const exercises = [...(this.readingIndex?.exercises.values() || [])].filter(row => (!s.exercise || row.id === s.exercise) && (!s.equipment || row.data.equipment?.trim() === s.equipment) && (!s.family || row.data.family?.trim() === s.family));
                if (exercises.length) try {
                    const rows = await readScopedRows(ctx, [{ kinds: ['sessions'], exerciseIds: exercises.map(row => row.id), limit: 1 }]);
                    if (!this.current() || !sameRecordScope(ctx, this.props.ctx) || view !== journalViewKey(this.state)) return;
                    latest = rows.find(row => row.kind === 'sessions' && !row.deletedAt)?.data.date;
                } catch { if (this.current() && sameRecordScope(ctx, this.props.ctx)) ctx.toast(t('訓練紀錄暫時無法讀取')); return; }
            }
        }
        const anchor = latest || today();
        this.setState({ anchor, anchorFallback: anchor, cycle: '', from: dayMove(anchor, -27), to: anchor });
    };
    beginBookmark = () => { this.bookmarkId = id(); this.setState({ bookmarkForm: true, bookmarkName: '', bookmarkError: '' }); };
    saveBookmark = async (remove = false) => {
        if (this.bookmarkSaving || !this.current()) return;
        const ctx = this.props.ctx, owner = this.owner;
        const existing = journalBookmarks(ctx.rows, ctx.user.id, this.state).find(item => item.id === this.state.selectedBookmark);
        if (remove && !existing || !remove && !this.state.bookmarkName.trim()) return;
        const bookmark = remove ? existing! : { id: this.bookmarkId, name: this.state.bookmarkName.trim(), view: { ...journalReadingView(this.state, this.state), ...this.period() } };
        this.bookmarkSaving = true;
        this.setState({ bookmarkBusy: true, bookmarkError: '' });
        try {
            const row = await writeJournalBookmark(ctx, bookmark, remove, this.preferenceId, () => this.current(owner));
            if (row && this.current(owner)) this.setState({ bookmarkForm: false, bookmarkName: '', selectedBookmark: remove ? '' : bookmark.id, notice: '' });
        } catch { if (this.current(owner)) this.setState({ bookmarkError: '收藏尚未儲存，請再試一次。' }); }
        finally { if (this.current(owner)) { this.bookmarkSaving = false; this.setState({ bookmarkBusy: false }); } }
    };
    setAnchor = (anchor: string) => this.setState(state => ({ anchor, anchorFallback: validDate(anchor) ? anchor : validDate(state.anchor) ? state.anchor : state.anchorFallback }));
    cycles = () => records(this.props.ctx, 'training_blocks').filter(row => row.userId === this.props.ctx.user.id && validDate(row.data.from) && validDate(row.data.to) && row.data.from <= row.data.to).sort((a, b) => a.data.from.localeCompare(b.data.from) || a.data.to.localeCompare(b.data.to) || a.id.localeCompare(b.id));
    selectCycle = (cycle: string) => {
        const row = this.cycles().find(row => row.id === cycle);
        this.setState({ cycle: row?.id || '', ...(row ? { from: row.data.from, to: row.data.to } : { from: this.state.from, to: this.state.to }) });
    };
    move = (dir: number) => { let { view, anchor } = this.state;
        if (view === 'cycle') {
            const cycles = this.cycles(), index = cycles.findIndex(row => row.id === this.state.cycle);
            if (index >= 0) {
                const next = cycles[index + dir];
                if (next) this.setState({ cycle: next.id, from: next.data.from, to: next.data.to });
                return;
            }
        }
        if (['range', 'compare', 'exercise', 'cycle'].includes(view)) {
            const { from, to, compareFrom, compareTo } = this.state;
            if (!validDate(from) || !validDate(to) || from > to) return;
            const days = (Date.parse(to + 'T00:00:00Z') - Date.parse(from + 'T00:00:00Z')) / 86400000 + 1;
            if (!Number.isInteger(days) || days < 1) return;
            if (view === 'compare' && (!validDate(compareFrom) || !validDate(compareTo) || compareFrom > compareTo)) return;
            const shift = dir * days;
            this.setState({ from: dayMove(from, shift), to: dayMove(to, shift), compareFrom: view === 'compare' ? dayMove(compareFrom, shift) : compareFrom, compareTo: view === 'compare' ? dayMove(compareTo, shift) : compareTo });
            return;
        }
        if (!validDate(anchor)) return;
        if (view === 'month' || view === 'year') {
            const d = new Date(anchor + 'T12:00:00');
            d.setDate(1);
            if (view === 'year') d.setFullYear(d.getFullYear() + dir);
            else d.setMonth(d.getMonth() + dir);
            anchor = dateOnly(d);
        } else anchor = dayMove(anchor, dir * (view === 'day' ? 1 : 7));
        this.setAnchor(anchor);
    };
    render() {
        const ctx = this.readingContext(), snapshot = this.scopedSnapshot();
        const loading = !!ctx.repo?.readScopedView && (!snapshot || snapshot.failed);
        const loadingStatus = snapshot?.failed ? <p className="error-box" role="alert">{t('訓練紀錄暫時無法讀取')} <Button kind="text small" onClick={() => void this.readJournalRows(true)}>{t('重試')}</Button></p> : <p role="status">{t('載入中…')}</p>;
        const s = this.state;
        const cycles = s.view === 'cycle' ? this.cycles() : [], cycleIndex = cycles.findIndex(row => row.id === s.cycle);
        const cycle = s.view === 'cycle' && cycleIndex >= 0 ? cycles[cycleIndex] : undefined;
        const selectedHealth = s.health ? ctx.rows.filter(row=>row.userId===ctx.user.id&&['health','sleep','preferences'].includes(row.kind)) : [];
        if (s.health && (this.contextRows !== ctx.rows || this.contextUserId !== ctx.user.id)) {
            this.contextRows = ctx.rows; this.contextUserId = ctx.user.id;
            this.contextIndex = journalContextIndex(ctx.rows, ctx.user.id);
        }
        const dayContexts = new Map<string, JournalDayContext>();
        const contextFor = (date: string) => {
            if (!s.health || !this.contextIndex) return undefined;
            if (!dayContexts.has(date)) dayContexts.set(date, journalContextForDate(this.contextIndex, date));
            return dayContexts.get(date);
        };
        const { from, to } = this.period();
        const datesReady = ['range', 'compare', 'exercise', 'cycle'].includes(s.view) ? validDate(from) && validDate(to) && from <= to && (s.view !== 'compare' || validDate(s.compareFrom) && validDate(s.compareTo) && s.compareFrom <= s.compareTo) : validDate(s.anchor);
        if (this.readingRows !== ctx.rows || this.readingUserId !== ctx.user.id) {
            this.readingRows = ctx.rows; this.readingUserId = ctx.user.id;
            this.readingIndex = journalReadingIndex(ctx.rows, ctx.user.id);
            this.mediaCatalog = exerciseCatalog(ctx.rows, ctx.user.id, undefined, true);
        }
        const index = this.readingIndex!, contents = new Map(index.sessions.map(session => [session.id, journalSessionContent(index, session, s)]));
        const all = index.sessions.filter(session => contents.get(session.id)!.matches);
        const searching = !!s.query.trim();
        const inRange = searching && s.searchScope !== 'period' ? [...all].reverse() : all.filter(x => x.data.date >= from && x.data.date <= to);
        const results = searching && s.searchScope === 'period' ? [...inRange].reverse() : inRange;
        const compare = all.filter(x => x.data.date >= s.compareFrom && x.data.date <= s.compareTo);
        const totals = journalTrainingTotals(inRange, contents, index.exercises);
        const comparison = journalTrainingTotals(compare, contents, index.exercises);
        const volume = totals.volume, compareVolume = comparison.volume;
        const bookmarks = journalBookmarks(ctx.rows, ctx.user.id, s);
        const missingExercise = !!s.exercise && !index.exercises.has(s.exercise);
        const missingCycle = s.view === 'cycle' && !!s.cycle && !cycle;
        const card = (session: typeof all[number]) => <DayCard key={session.id} ctx={ctx} session={session} {...contents.get(session.id)!} setsByBlock={index.sets} exercises={index.exercises} catalog={this.mediaCatalog!} healthVisible={s.health} selectedHealth={selectedHealth} dayContext={contextFor(session.data.date)} onEdit={() => this.openSession(session.id)}/>;
        const filterCount = [s.exercise, s.equipment, s.family].filter(Boolean).length;
        const empty = (start: string, end: string) => {
            const filtered = index.sessions.some(session => session.data.date >= start && session.data.date <= end);
            const locale = getPreferences().locale;
            const noMatches = locale === 'en' ? 'No matching training records' : locale === 'ja' ? '条件に一致するトレーニング記録がありません' : '沒有符合條件的訓練紀錄';
            return <Empty title={filtered ? noMatches : t('這段期間還沒有訓練紀錄')} action={filtered ? <Button onClick={this.resetFilters}>{t('清除篩選')}</Button> : undefined}/>;
        };
        return <>{this.returnTo && <Button kind="text small" onClick={() => ctx.goto(this.returnTo)}>{t("返回列表")}</Button>}<div className="journal-heading"><Heading title={c("訓練日誌","Journal","トレーニング日誌")}/><select className="journal-view-select" aria-label={c("日誌檢視", "Journal view", "日誌表示")} value={s.view} onChange={e => this.setState({ view: e.target.value, filtersOpen: ['range', 'exercise', 'cycle'].includes(e.target.value) || s.filtersOpen })}>{[['week', t("週檢視")], ['day', c("日", "Day", "日")], ['month', t("月")], ['year', t("年")], ['range', c("自訂區間", "Custom range", "日付範囲")], ['cycle', t("訓練週期")], ['exercise', t("動作")], ['compare', t("對照")]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div><div className="journal-shell"><div className="journal-toolbar">
        <div className="journal-controls">
            <div className="search-wrap journal-query-field"><Icon name="search" size={17}/><input ref={this.searchInput} type="search" aria-label={t("搜尋動作、日期或筆記")} placeholder={t("搜尋動作、日期或筆記")} value={s.query} onChange={e => this.setState({ query: e.target.value, limit: 30, selectedBookmark: '' })}/>{s.query && <Button kind="icon journal-clear-search" aria-label={t("清除搜尋")} onClick={() => this.setState({ query: '', limit: 30 }, () => this.searchInput.current?.focus({ preventScroll: true }))}><Icon name="close" size={17}/></Button>}</div>
            <Button kind={'journal-filter-toggle' + (filterCount ? ' active' : '')} aria-label={filterCount ? t`篩選訓練，已套用 ${filterCount} 項` : t('篩選訓練')} aria-expanded={s.filtersOpen} aria-controls="journal-filter-panel" onClick={() => this.setState(state => ({ filtersOpen: !state.filtersOpen }))}><Icon name="settings" size={18}/><span className="journal-filter-label">{t('篩選')}</span>{filterCount > 0 && <span className="journal-filter-count">{filterCount}</span>}</Button>
            
        </div></div>
        {searching && <div className="journal-search-summary"><div className="journal-search-scope" role="group" aria-label={t("搜尋範圍")}><button className={s.searchScope !== 'period' ? 'selected' : ''} aria-pressed={s.searchScope !== 'period'} onClick={() => this.setState({ searchScope: 'all', limit: 30 })}>{t("全部紀錄")}</button><button className={s.searchScope === 'period' ? 'selected' : ''} aria-pressed={s.searchScope === 'period'} onClick={() => this.setState({ searchScope: 'period', limit: 30 })}>{t("目前期間")}</button></div>{!loading && <span role="status">{t`${results.length} 筆搜尋結果 · ${totals.recorded} 組已記錄`}{totals.planned > 0 && t` · ${totals.planned} 組待記錄`}{volume > 0 && <> · {formatMeasurement(volume, 'kg')}·{t('次')}</>}</span>}{s.searchScope === 'period' && <time>{from} — {to}</time>}</div>}
        <div id="journal-filter-panel" className="journal-filter-panel" hidden={!s.filtersOpen}>
            {!searching && <><div className="range-controls journal-date-controls">{s.view !== 'compare' && (['range', 'exercise', 'cycle'].includes(s.view) ? <><input ref={this.dateInput} aria-label={t("起始日期")} type="date" value={cycle?.data.from || s.from} disabled={!!cycle} onChange={e => this.setState({ from: e.target.value })}/><span>{t("至")}</span><input aria-label={t("結束日期")} type="date" value={cycle?.data.to || s.to} disabled={!!cycle} onChange={e => this.setState({ to: e.target.value })}/></> : <input ref={this.dateInput} aria-label={t("跳到日期")} type="date" value={s.anchor || ''} onChange={e => this.setAnchor(e.target.value)}/>)}<button className="link" onClick={() => void this.recent(all.at(-1)?.data.date)}>{t("最近紀錄")}</button><Button kind="icon journal-bookmark-action" aria-label={t("收藏目前期間")} title={t("收藏目前期間")} disabled={!datesReady || s.bookmarkBusy} onClick={this.beginBookmark}><Icon name="bookmark" size={18}/></Button>{s.view === 'cycle' && <select aria-label={c("選擇訓練週期", "Choose a training cycle", "トレーニング期間を選択")} value={cycle?.id || ''} onChange={e => this.selectCycle(e.target.value)}><option value="">{c("選擇訓練週期", "Choose a training cycle", "トレーニング期間を選択")}</option>{cycles.map(c => <option value={c.id} key={c.id}>{c.data.name}</option>)}</select>}</div>
{bookmarks.length > 0 && <div className="journal-saved-periods">
            {bookmarks.length > 0 && <label className="journal-bookmark-picker"><select aria-label={t('收藏閱讀期間')} value={s.selectedBookmark} disabled={s.bookmarkBusy || !bookmarks.length} onChange={e => this.selectBookmark(e.target.value)}><option value="">{t(bookmarks.length ? '選擇收藏期間' : '尚無收藏期間')}</option>{bookmarks.map(bookmark => <option key={bookmark.id} value={bookmark.id}>{bookmark.name}</option>)}</select></label>}
            
            {s.selectedBookmark && <Button kind="text" disabled={s.bookmarkBusy} onClick={() => this.saveBookmark(true)}>{t('移除收藏')}</Button>}
        </div>}</>}
            <div className="journal-filter-fields">
                <label className="journal-exercise-filter">{t('動作／變化式')}<select aria-label={t('動作／變化式')} value={s.exercise} onChange={e => this.setState({ exercise: e.target.value, limit: 30 })}><option value="">{t('全部動作')}</option>{missingExercise && <option value={s.exercise}>{t('動作已刪除或無法取得')}</option>}{[...index.exercises.values()].map(exercise => <option key={exercise.id} value={exercise.id}>{exerciseName(exercise.data.name)}</option>)}</select></label>
                <label>{t('器材')}<select aria-label={t('日誌器材篩選')} value={s.equipment} onChange={e => this.setState({ equipment: e.target.value, limit: 30 })}><option value="">{t('全部器材')}</option>{s.equipment && !index.equipment.includes(s.equipment) && <option value={s.equipment}>{s.equipment}</option>}{index.equipment.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
                <label>{t('動作族群')}<select aria-label={t('動作族群篩選')} value={s.family} onChange={e => this.setState({ family: e.target.value, limit: 30 })}><option value="">{t('全部族群')}</option>{s.family && !index.families.includes(s.family) && <option value={s.family}>{s.family}</option>}{index.families.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
            </div>
            <div className="journal-filter-actions"><label className="checkbox journal-health-toggle"><input type="checkbox" checked={s.health} onChange={e => this.setState({ health: e.target.checked })}/>{t("同期身體資訊")}</label>{filterCount > 0 && <Button kind="text" onClick={this.clearFilters}>{t('清除篩選')}</Button>}</div>

        </div>
        {(s.notice || missingExercise || missingCycle) && <p className="small" role="status" style={{ padding: '0 16px', overflowWrap: 'anywhere' }}>{t(s.notice || (missingExercise ? '動作已刪除或無法取得，請重新選擇動作。' : '原週期已刪除，顯示收藏時的日期範圍。'))}</p>}
        {!searching && <><div className="journal-period-bar"><div className="period-nav"><Button kind="icon" onClick={() => this.move(-1)} disabled={!datesReady || !!cycle && cycleIndex === 0} aria-label={t("上一個期間")}><span className="flipped"><Icon name="arrow"/></span></Button><div><button ref={this.periodControl} type="button" className="journal-period-label" aria-label={t("跳到日期")} aria-expanded={s.filtersOpen} aria-controls="journal-filter-panel" onClick={() => this.setState({ filtersOpen: s.view === 'compare' ? s.filtersOpen : true }, () => this.dateInput.current?.focus())}><span>{from === to ? from : `${from} — ${to}`}</span><Icon name="calendar" size={16}/></button>{!loading && <p>{c(t`${totals.days} 天 · ${totals.sessions} 場訓練 · ${totals.recorded} 組`,`${totals.days} ${totals.days === 1 ? "day" : "days"} · ${totals.sessions} ${totals.sessions === 1 ? "session" : "sessions"} · ${totals.recorded} ${totals.recorded === 1 ? "set" : "sets"}`,t`${totals.days} 天 · ${totals.sessions} 場訓練 · ${totals.recorded} 組`)}{totals.planned > 0 && t` · ${totals.planned} 組待記錄`}{volume > 0 && <> · <span aria-label={t("訓練量")}>{formatMeasurement(volume, "kg")}·{t("次")}</span></>}</p>}</div><Button kind="icon" onClick={() => this.move(1)} disabled={!datesReady || !!cycle && cycleIndex === cycles.length - 1} aria-label={t("下一個期間")}><Icon name="arrow"/></Button></div></div>
        {s.bookmarkForm && <form className="journal-bookmark-form" onSubmit={e => { e.preventDefault(); void this.saveBookmark(); }}><label>{t('收藏名稱')}<input aria-label={t('收藏名稱')} value={s.bookmarkName} maxLength={120} required onChange={e => this.setState({ bookmarkName: e.target.value })}/></label><div className="journal-bookmark-actions"><Button kind="small" type="submit" disabled={s.bookmarkBusy || !s.bookmarkName.trim()}>{s.bookmarkBusy ? t('儲存中') : t('儲存收藏')}</Button><Button kind="text" disabled={s.bookmarkBusy} onClick={() => this.setState({ bookmarkForm: false, bookmarkError: '' })}>{t('取消')}</Button></div></form>}
        {s.bookmarkError && <p className="journal-bookmark-error" role="alert">{t(s.bookmarkError)}</p>}</>}
 {!searching && !loading && s.view === 'month' && <div className="calendar"><div className="calendar-grid">{Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(getPreferences().locale, { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2023, 0, 1 + (getPreferences().weekStartsOn + i) % 7)))).map(x => <strong key={x}>{x}</strong>)}{Array.from({ length: 42 }, (_, i) => dayMove(weekStart(from, getPreferences().weekStartsOn), i)).map(d => <button key={d} aria-label={new Intl.DateTimeFormat(getPreferences().locale, { dateStyle: 'full' }).format(new Date(d + 'T12:00:00'))} aria-pressed={s.anchor === d} className={(d.slice(0, 7) !== from.slice(0, 7) ? 'outside ' : '') + (all.some(x => x.data.date === d) ? 'has-training' : '')} onClick={() => this.openCalendarDay(d)}><span>{Number(d.slice(8))}</span><small>{all.filter(x => x.data.date === d).length || ''}</small></button>)}</div></div>}
 {loading && loadingStatus}
 {loading && (searching || s.view !== 'compare') ? null : searching ? results.length ? <div className="day-grid journal-search-results">{results.slice(0, s.limit || 30).map(card)}</div> : <Empty title={t("沒有符合條件的訓練紀錄")} action={<Button onClick={this.resetFilters}>{t("清除篩選")}</Button>}/> : s.view === 'year' ? <div className="month-index">{Array.from({ length: 12 }, (_, i) => { const m = from.slice(0, 4) + '-' + String(i + 1).padStart(2, '0'), n = all.filter(x => x.data.date.startsWith(m)), month = journalTrainingTotals(n, contents, index.exercises); return <button key={m} className={n.length ? 'has-training' : undefined} aria-label={new Intl.DateTimeFormat(getPreferences().locale, { year: 'numeric', month: 'long' }).format(new Date(m + '-01T12:00:00'))} aria-pressed={s.anchor.startsWith(m)} onClick={() => this.setState({ view: 'month', anchor: m + '-01' })}><strong>{t`${i + 1} 月`}</strong><span>{t`${month.days} 天 · ${month.sessions} 場`}{month.planned > 0 && t` · ${month.planned} 組待記錄`}</span></button>; })}</div> :
                s.view === 'exercise' ? <div className="journal-inner">{!s.exercise ? <Empty title={t('選擇要閱讀的動作')}/> : !inRange.length ? empty(from, to) : inRange.slice(0, s.limit || 30).map(session => <section className="exercise-history" key={session.id}><button className="link exercise-history-date" onClick={() => this.openSession(session.id)}>{session.data.date}<Icon name="arrow" size={16}/></button><div style={{ minWidth: 0, flex: 1 }}>{contents.get(session.id)!.blocks.map(block => <JournalExercise key={block.id} ctx={ctx} block={block} sets={index.sets.get(block.id) || []} exercise={index.exercises.get(block.data.exerciseId)} catalog={this.mediaCatalog!}/>)}</div></section>)}</div> :
                    s.view === 'compare' ? <>
                        {!loading && <div className="journal-comparison-summary" role="region" aria-label={c('期間對照摘要', 'Period comparison summary', '期間比較サマリー')}>
                            <div className="journal-compare-stat"><span>{t('期間 A')}</span><strong>{t`${totals.sessions} 場訓練`} · {t`${totals.recorded} 組`}{totals.planned > 0 && t` · ${totals.planned} 組待記錄`}</strong><small>{volume > 0 ? `${formatMeasurement(volume, 'kg')}·${t('次')}` : '—'}</small></div>
                            <div className="journal-compare-stat"><span>{t('期間 B')}</span><strong>{t`${comparison.sessions} 場訓練`} · {t`${comparison.recorded} 組`}{comparison.planned > 0 && t` · ${comparison.planned} 組待記錄`}</strong><small>{compareVolume > 0 ? `${formatMeasurement(compareVolume, 'kg')}·${t('次')}` : '—'}</small></div>
                            {volume > 0 && compareVolume > 0 && <div className="journal-compare-stat is-delta"><span>A − B</span><strong>{volume - compareVolume > 0 ? '+' : volume - compareVolume < 0 ? '−' : ''}{formatMeasurement(Math.abs(volume - compareVolume), 'kg')}·{t('次')}</strong><small>{`${((volume - compareVolume) / compareVolume * 100) > 0 ? '+' : ''}${((volume - compareVolume) / compareVolume * 100).toFixed(1)}%`}</small></div>}
                        </div>}
                        <div className="comparison journal-comparison">
                        <section aria-labelledby="journal-comparison-a">
                            <div className="journal-comparison-controls">
                                <h3 id="journal-comparison-a">{t("期間 A")}</h3>
                                <div className="range-controls"><input ref={this.dateInput} aria-label={t("起始日期")} type="date" value={s.from} onChange={e => this.setState({ from: e.target.value })}/><span>{t("至")}</span><input aria-label={t("結束日期")} type="date" value={s.to} onChange={e => this.setState({ to: e.target.value })}/></div>
                            </div>
                            {!loading && <div className="journal-comparison-entries">{inRange.length ? inRange.slice(0, s.limit || 30).map(card) : empty(from, to)}</div>}
                        </section>
                        <section aria-labelledby="journal-comparison-b">
                            <div className="journal-comparison-controls">
                                <h3 id="journal-comparison-b">{t("期間 B")}</h3>
                                <div className="range-controls"><input aria-label={t("對照起始日期")} type="date" value={s.compareFrom} onChange={e => this.setState({ compareFrom: e.target.value })}/><span>{t("至")}</span><input aria-label={t("對照結束日期")} type="date" value={s.compareTo} onChange={e => this.setState({ compareTo: e.target.value })}/></div>
                            </div>
                            {!loading && <div className="journal-comparison-entries">{compare.length ? compare.slice(0, s.limit || 30).map(card) : empty(s.compareFrom, s.compareTo)}</div>}
                        </section>
                    </div></> :
                        inRange.length ? <div className={'day-grid' + (s.view === 'day' ? ' single' : inRange.length === 1 ? ' has-one' : '')}>{inRange.slice(0, s.limit || 30).map(card)}</div> : empty(from, to)}
 {(searching || s.view !== 'year') && Math.max(inRange.length, s.view === 'compare' ? compare.length : 0) > (s.limit || 30) && <div className="journal-load-more"><Button onClick={() => this.setState({ limit: (s.limit || 30) + 30 })}>{t("載入更多訓練")}</Button></div>}
 </div></>;
    }
}
