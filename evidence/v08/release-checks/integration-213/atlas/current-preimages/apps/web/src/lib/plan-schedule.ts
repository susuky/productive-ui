import { stableJson } from '../../../../packages/domain/types.ts';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import { stableId } from '../../../../packages/domain/stable-id.ts';
import { validateData, validDate } from '../../../../packages/domain/validate.ts';
import { assertPlanScheduleTransition, validatePlanSchedule } from '../../../../packages/domain/plan-schedule.ts';
import type { PlanScheduleEntry, ScheduleMove } from '../../../../packages/domain/plan-schedule.ts';
import type { Repository } from '../../../../packages/storage/repository.ts';
import type { UIContext } from './context.ts';
import { preparePlanApplication } from './plan-application.ts';

type ScheduleContext = Pick<UIContext, 'repo' | 'writeBatch' | 'user' | 'privacyGeneration'>;
const live = (row: RecordRow | undefined, userId: string): row is RecordRow => !!row && row.userId === userId && !row.deletedAt && !row.data.contextPurged && !row.data.privacyErased && !row.data.tombstone;
export class PlanScheduleChanged extends Error {
    code = 'PLAN_SCHEDULE_CHANGED';
    constructor(message = '排程已更新，請關閉後重新開啟。') { super(message); }
}
export async function savePlanSchedules(ctx: ScheduleContext, changes: Pick<ScheduleMove, 'plan' | 'schedule'>[], active = () => true): Promise<boolean> {
    if (!ctx.writeBatch) throw new PlanScheduleChanged('請更新應用程式後再調整排程。');
    if (!active()) return false;
    const pending: Parameters<NonNullable<UIContext['writeBatch']>>[0] = [];
    const seen = new Set<string>();
    for (const change of changes) {
        if (!active()) return false;
        if (seen.has(change.plan.id) || change.plan.kind !== 'plans' || !live(change.plan, ctx.user.id)) throw new PlanScheduleChanged();
        seen.add(change.plan.id);
        const schedule = validatePlanSchedule(change.schedule);
        assertPlanScheduleTransition(change.plan.data.schedule, schedule);
        const data = validateData('plans', { ...change.plan.data, schedule });
        const latest = await ctx.repo.get('plans', change.plan.id);
        if (!active()) return false;
        if (!live(latest, ctx.user.id)) throw new PlanScheduleChanged();
        if (latest.revision === change.plan.revision + 1 && stableJson(latest.data) === stableJson(data)) continue;
        if (latest.revision !== change.plan.revision || stableJson(latest.data) !== stableJson(change.plan.data)) throw new PlanScheduleChanged();
        pending.push({ kind: 'plans', entityId: latest.id, data, expectedRevision: latest.revision });
    }
    if (!active()) return false;
    if (pending.length) await ctx.writeBatch(pending);
    return active();
}

const starting = new WeakMap<Repository, Set<string>>();
export function scheduledSessionId(userId: string, planId: string, entryId: string): string {
    return stableId('atlas-scheduled-session:v1', userId + ':' + planId + ':' + entryId);
}
async function selectSession(ctx: ScheduleContext, sessionId: string, active: () => boolean) {
    if (!active()) return null;
    await ctx.repo.meta('training-session', sessionId, ctx.privacyGeneration);
    return active() ? sessionId : null;
}
/** One transaction creates the training draft and links the scheduled occurrence. */
export async function startScheduledWorkout(ctx: ScheduleContext, expectedPlan: RecordRow, entryId: string, date: string, timezone: string, active = () => true): Promise<string | null> {
    if (!ctx.writeBatch) throw new PlanScheduleChanged('請更新應用程式後再帶入排程。');
    if (!validDate(date) || expectedPlan.kind !== 'plans' || !live(expectedPlan, ctx.user.id)) throw new PlanScheduleChanged();
    let locks = starting.get(ctx.repo);
    if (!locks) { locks = new Set(); starting.set(ctx.repo, locks); }
    const key = expectedPlan.id + ':' + entryId;
    if (!active() || locks.has(key)) return null;
    locks.add(key);
    try {
        const plan = await ctx.repo.get('plans', expectedPlan.id);
        if (!active()) return null;
        if (!live(plan, ctx.user.id)) throw new PlanScheduleChanged();
        const schedule = validatePlanSchedule(plan.data.schedule);
        const entry = schedule.find(item => item.id === entryId);
        if (!entry) throw new PlanScheduleChanged();
        if (entry.status === 'applied') {
            const session = await ctx.repo.get('sessions', entry.sessionId!);
            if (!active()) return null;
            if (!live(session, ctx.user.id)) throw new PlanScheduleChanged('這筆訓練已刪除，可新增排程安排下一次訓練。');
            return selectSession(ctx, session.id, active);
        }
        if (entry.status !== 'planned' || plan.revision !== expectedPlan.revision || stableJson(plan.data) !== stableJson(expectedPlan.data)) throw new PlanScheduleChanged();
        const version = await ctx.repo.get('plan_versions', entry.planVersionId);
        if (!active()) return null;
        if (!live(version, ctx.user.id)) throw new PlanScheduleChanged('這個課表版本已刪除，請替換課表。');
        const sourcePlan = version.data.planId === plan.id ? plan : await ctx.repo.get('plans', version.data.planId);
        if (!active()) return null;
        if (!live(sourcePlan, ctx.user.id)) throw new PlanScheduleChanged('這份課表已刪除，請替換課表。');
        if (entry.trainingBlockId) {
            const block = await ctx.repo.get('training_blocks', entry.trainingBlockId);
            if (!active()) return null;
            if (!live(block, ctx.user.id)) throw new PlanScheduleChanged('這個訓練週期已刪除，請重新安排。');
        }
        const sessionId = scheduledSessionId(ctx.user.id, plan.id, entry.id);
        const existing = await ctx.repo.get('sessions', sessionId);
        if (!active()) return null;
        if (existing) throw new PlanScheduleChanged('這筆排程已有訓練紀錄，請同步後重新開啟。');
        const batch = preparePlanApplication(sourcePlan, version, ctx.user.id, date, {
            referenceOnly: true, timezone, ...(entry.trainingBlockId ? { trainingBlockId: entry.trainingBlockId } : {}),
        }, {
            sessionId,
            blockId: index => stableId('atlas-scheduled-block:v1', sessionId + ':' + index),
            setId: (blockIndex, setIndex) => stableId('atlas-scheduled-set:v1', sessionId + ':' + blockIndex + ':' + setIndex),
        });
        const session = batch.operations[0];
        session.data = { ...session.data, scheduledEntryId: entry.id, scheduledPlanId: plan.id, scheduledDate: entry.date, originalScheduledDate: entry.originalDate, originalScheduledPlanVersionId: entry.originalPlanVersionId };
        const nextSchedule: PlanScheduleEntry[] = schedule.map(item => item.id === entry.id ? { ...item, status: 'applied', sessionId } : item);
        assertPlanScheduleTransition(schedule, nextSchedule);
        const writes: Parameters<NonNullable<UIContext['writeBatch']>>[0] = [
            ...batch.operations.map(operation => ({ kind: operation.kind, entityId: operation.id, data: validateData(operation.kind, operation.data), expectedRevision: 0 })),
            { kind: 'plans', entityId: plan.id, data: validateData('plans', { ...plan.data, schedule: nextSchedule }), expectedRevision: plan.revision },
        ];
        if (!active()) return null;
        await ctx.writeBatch(writes);
        return selectSession(ctx, sessionId, active);
    } finally { locks.delete(key); }
}
