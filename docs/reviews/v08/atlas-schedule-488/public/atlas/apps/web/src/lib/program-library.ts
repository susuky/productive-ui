import type { RecordRow } from '../../../../packages/domain/types.ts';
import { id } from '../../../../packages/domain/types.ts';
import { validateData } from '../../../../packages/domain/validate.ts';
import { shiftScheduledDate } from '../../../../packages/domain/plan-schedule.ts';
import type { BatchWrite, Repository } from '../../../../packages/storage/repository.ts';

const live = (row: RecordRow, owner: string) => row.userId === owner && !row.deletedAt && !row.data.contextPurged && !row.data.privacyErased && !row.data.tombstone;
export const savedPrograms = (rows: readonly RecordRow[], owner: string) => rows.filter(row => live(row, owner) && row.kind === 'training_blocks' && row.data.program);
export function singleDayPlans(rows: readonly RecordRow[], owner: string): RecordRow[] {
    const programs = savedPrograms(rows, owner), parents = new Set(programs.map(row => row.id));
    const children = new Set(programs.flatMap(row => (row.data.program.weeks || []).flatMap((week: any) => (week.sessions || []).map((entry: any) => entry.planId))));
    return rows.filter(row => live(row, owner) && row.kind === 'plans' && !parents.has(row.data.programId) && !children.has(row.id));
}
export function programWeekCount(program: any): number {
    return program.weekCount || Math.max(1, ...(program.weeks || []).map((week: any) => week.week));
}
export const lastProgramWeek = (program: any) => Math.max(1, ...(program?.weeks || []).filter((week: any) => week.sessions?.length || week.note || week.phase).map((week: any) => week.week));

export function programHeaderData(value: { name: string; from?: string; weekCount?: string | number; note?: string }, previous: any = {}): any {
    const weekCount = value.weekCount === '' || value.weekCount == null ? undefined : Number(value.weekCount);
    if (weekCount !== undefined && (!Number.isSafeInteger(weekCount) || weekCount < lastProgramWeek(previous.program))) throw Error('週數需涵蓋已有內容的週次。');
    const count = weekCount || lastProgramWeek(previous.program);
    const weeks = Array.from({ length: count }, (_, index) => (previous.program?.weeks || []).find((week: any) => week.week === index + 1) || { week: index + 1, complete: true, sessions: [] });
    const program = { ...previous.program, weeks };
    if (weekCount) program.weekCount = weekCount; else delete program.weekCount;
    const data = { ...previous, name: value.name, note: value.note || '', program };
    if (value.from) { data.from = value.from; data.to = shiftScheduledDate(value.from, count * 7 - 1); }
    else { delete data.from; delete data.to; }
    return validateData('training_blocks', data);
}

// Editing a program only needs its header and plan records. Never load the
// account's training history or health samples into the Android WebView.
export async function loadProgramHeaderWrites(repo: Pick<Repository, 'get' | 'list'>, owner: string, cycleId: string, value: Parameters<typeof programHeaderData>[0]): Promise<BatchWrite[]> {
    const cycle = await repo.get('training_blocks', cycleId);
    if (!cycle || !live(cycle, owner)) throw Error('課表已刪除。');
    const fromChanged = (value.from || undefined) !== cycle.data.from;
    const plans = fromChanged ? await repo.list('plans') : [];
    // Clearing dates never creates new schedule entries or needs plan versions.
    const versions = fromChanged && value.from ? await repo.list('plan_versions') : [];
    return prepareProgramHeader([...plans, ...versions], cycle, value);
}

export function prepareProgramHeader(rows: readonly RecordRow[], cycle: RecordRow, value: { name: string; from?: string; weekCount?: string | number; note?: string }): BatchWrite[] {
    const data = programHeaderData(value, cycle.data), planWrites: BatchWrite[] = [];
    if (data.from !== cycle.data.from) {
        const offset = data.from && cycle.data.from ? Math.round((Date.parse(data.from + 'T12:00:00Z') - Date.parse(cycle.data.from + 'T12:00:00Z')) / 86400000) : 0;
        data.program.weeks = data.program.weeks.map((week: any) => ({ ...week, sessions: week.sessions.map((reference: any) => {
            const plan = rows.find(row => live(row, cycle.userId) && row.kind === 'plans' && row.id === reference.planId);
            if (!plan) return reference;
            const schedule = [...(plan.data.schedule || [])], existing = schedule.find((entry: any) => entry.id === reference.scheduleId);
            if (existing && existing.status !== 'planned') return reference;
            const next = { ...reference };
            if (!data.from) {
                if (!existing) return reference;
                schedule.splice(schedule.indexOf(existing), 1); delete next.scheduleId;
            } else {
                const date = existing && cycle.data.from ? shiftScheduledDate(existing.date, offset) : shiftScheduledDate(data.from, (week.week - 1) * 7 + reference.day - 1);
                if (existing) schedule[schedule.indexOf(existing)] = { ...existing, date };
                else {
                    const version = rows.filter(row => live(row, cycle.userId) && row.kind === 'plan_versions' && row.data.planId === plan.id).sort((a, b) => b.data.version - a.data.version)[0];
                    if (!version) return reference;
                    next.scheduleId = id(); next.planVersionId = version.id;
                    schedule.push({ id: next.scheduleId, date, originalDate: date, planVersionId: version.id, originalPlanVersionId: version.id, trainingBlockId: cycle.id, status: 'planned' });
                }
            }
            planWrites.push({ kind: 'plans', entityId: plan.id, expectedRevision: plan.revision, data: validateData('plans', { ...plan.data, schedule }) });
            return next;
        }) }));
    }
    return [{ kind: 'training_blocks', entityId: cycle.id, expectedRevision: cycle.revision, data }, ...planWrites];
}

export function prepareProgramSession(cycle: RecordRow, weekNumber: number, day: number, planId: string, versionId: string, scheduleId: string, planData: any, versionData: any): BatchWrite[] {
    if (!Number.isInteger(weekNumber) || weekNumber < 1 || weekNumber > programWeekCount(cycle.data.program) || !Number.isInteger(day) || day < 1 || day > 7) throw Error('請選擇週次與日期。');
    const reference: any = { key: planId, day, planId, planVersionId: versionId };
    const data = { ...planData, programId: cycle.id, programWeek: weekNumber, programDay: day };
    if (cycle.data.from) {
        const date = shiftScheduledDate(cycle.data.from, (weekNumber - 1) * 7 + day - 1);
        reference.scheduleId = scheduleId;
        data.schedule = [{ id: scheduleId, date, originalDate: date, planVersionId: versionId, originalPlanVersionId: versionId, trainingBlockId: cycle.id, status: 'planned' }];
    }
    const weeks = Array.from({ length: programWeekCount(cycle.data.program) }, (_, index) => {
        const week = cycle.data.program.weeks.find((item: any) => item.week === index + 1) || { week: index + 1, complete: true, sessions: [] };
        return index + 1 === weekNumber ? { ...week, sessions: [...week.sessions, reference].sort((a: any, b: any) => a.day - b.day) } : week;
    });
    const { schedule, ...unscheduled } = data;
    const writes: BatchWrite[] = [
        { kind: 'training_blocks', entityId: cycle.id, expectedRevision: cycle.revision, data: { ...cycle.data, program: { ...cycle.data.program, weeks } } },
        { kind: 'plans', entityId: planId, expectedRevision: 0, data: validateData('plans', unscheduled) },
        { kind: 'plan_versions', entityId: versionId, expectedRevision: 0, data: versionData },
    ];
    if (schedule) writes.push({ kind: 'plans', entityId: planId, expectedRevision: 1, data: validateData('plans', data) });
    return writes;
}

/** Dated programs follow the current scheduled occurrence in their week view. */
export function programAtScheduledDates(rows: readonly RecordRow[], cycle: RecordRow): any {
    const program = cycle.data.program;
    if (!cycle.data.from) return program;
    const plans = new Map(rows.filter(row => live(row, cycle.userId) && row.kind === 'plans').map(row => [row.id, row]));
    const scheduledDate = (entry: any): string | undefined => plans.get(entry.planId)?.data.schedule?.find((item: any) => item.id === entry.scheduleId)?.date;
    const start = Date.parse(cycle.data.from + 'T12:00:00Z');
    const weeks = program.weeks.map((week: any) => ({ ...week, sessions: [] as any[] }));
    for (const week of program.weeks) for (const entry of week.sessions) {
        const date = scheduledDate(entry);
        const number = date ? Math.floor((Date.parse(date + 'T12:00:00Z') - start) / 604800000) + 1 : week.week;
        const destination = weeks.find((item: any) => item.week === number) || weeks.find((item: any) => item.week === week.week);
        destination.sessions.push(entry);
    }
    for (const week of weeks) week.sessions.sort((a: any, b: any) =>
        (scheduledDate(a) || shiftScheduledDate(cycle.data.from, (week.week - 1) * 7 + a.day - 1)).localeCompare(
            scheduledDate(b) || shiftScheduledDate(cycle.data.from, (week.week - 1) * 7 + b.day - 1)));
    return { ...program, weeks };
}
