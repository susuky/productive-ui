import * as React from 'react';
import { id, stableJson, type RecordRow } from '../../../../packages/domain/types.ts';
import { stableId } from '../../../../packages/domain/stable-id.ts';
import type { NutrientDefinition } from '../../../../packages/domain/nutrient-registry.ts';
import { aggregateNutritionIntakes, recipeFromNutritionSnapshot, type IntakeEvent, type NutritionCalculationSnapshot } from '../../../../packages/domain/nutrition.ts';
import { resolveSupplementLocalTime } from '../../../../packages/domain/supplements.ts';
import { getPreferences } from './preferences.ts';
import { coachText } from './coach-copy.ts';
import type { UIContext } from './context.ts';

export const MEAL_SLOTS = [['breakfast', '早餐'], ['lunch', '午餐'], ['dinner', '晚餐'], ['snack', '點心'], ['pre_workout', 'Pre-workout'], ['post_workout', 'Post-workout'], ['daily', '全天'], ['custom', '自訂餐次']] as const;
export const mealSlotLabel = (slot: string) => MEAL_SLOTS.find(row => row[0] === slot)?.[1] || slot;
export function nutritionEvents(rows: RecordRow[]): IntakeEvent[] {
    return rows.filter(row => ['nutrition_records', 'supplement_intakes'].includes(row.kind) && row.data.calculation).map(row => ({
        id: row.id, revision: row.revision, deletedAt: row.deletedAt, sourceType: row.kind === 'supplement_intakes' ? 'supplement' : 'food',
        status: row.data.status, date: row.data.date, timezone: row.data.timezone, occurredAt: row.data.occurredAt, calculation: row.data.calculation,
    }));
}
export function nutritionSummary(rows: RecordRow[], from: string, to: string, view: 'food' | 'supplement' | 'combined' = 'combined') {
    const events = nutritionEvents(rows).filter(row => row.date >= from && row.date <= to);
    const summary = aggregateNutritionIntakes(events, { from, to, view });
    const included = new Set(summary.eventIds), latest = new Map<string, IntakeEvent>(), definitions = new Map<string, NutrientDefinition>();
    for (const event of events) if (included.has(event.id) && (event.revision || 0) >= (latest.get(event.id)?.revision || 0)) latest.set(event.id, event);
    for (const event of latest.values()) for (const definition of event.calculation.input.customNutrients || []) definitions.set(definition.id, definition);
    return { ...summary, customNutrients: [...definitions.values()] };
}
export function nutrientNumber(value: string | null | undefined): string {
    if (value === null || value === undefined) return '—';
    const number = Number(value); return Number.isFinite(number) ? new Intl.NumberFormat(getPreferences().locale, { maximumFractionDigits: 2 }).format(number) : value;
}
export const localClock = (timezone = getPreferences().timezone, value = new Date()) => new Intl.DateTimeFormat('en-GB', { timeZone: timezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(value);
export function nutritionOccurredAt(date: string, time: string, timezone: string): string | undefined {
    return time ? resolveSupplementLocalTime(date, time, timezone)?.dueAt : undefined;
}
export function currentClock(timestamp?: string, timezone = getPreferences().timezone): string { return timestamp ? localClock(timezone, new Date(timestamp)) : localClock(timezone); }
export function useNutritionOwner(ctx: UIContext) {
    const mounted = React.useRef(false), latest = React.useRef(ctx); latest.current = ctx;
    React.useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
    return (owner = ctx, options: { allowUnmounted?: boolean } = {}) => (mounted.current || options.allowUnmounted === true) && latest.current.repo === owner.repo && latest.current.user.id === owner.user.id && latest.current.privacyGeneration === owner.privacyGeneration && owner.api.accountId === owner.user.id;
}
const nutritionDraftWrites = new WeakMap<UIContext['repo'], Map<string, Promise<void>>>();
/** A serialized per-account draft survives modal close, app termination and retry. */
export function useNutritionDraft<T>(ctx: UIContext, key: string, initial: () => T) {
    const active = useNutritionOwner(ctx);
    type Entries = Parameters<NonNullable<UIContext['writeBatch']>>[0];
    type Commit = { value: T; entries: Entries; generation: number; owner: string };
    // A distinct queue per owner/key/generation prevents a reused modal from
    // writing the previous form's state into the next form's draft.
    const scope = React.useMemo(() => ({ repo: ctx.repo, key, generation: ctx.privacyGeneration || 0, initial: initial(), queue: Promise.resolve() as Promise<void>, cleared: false, writing: false, pending: null as { value: T } | null, commit: null as Commit | null, records: null as RecordRow[] | null, submitting: null as Promise<RecordRow[]> | null }), [ctx.repo, key, ctx.privacyGeneration, ctx.user.id]);
    const [retry, setRetry] = React.useState(0);
    const [state, setState] = React.useState(() => ({ scope, value: scope.initial, ready: false, error: '', saved: false, restored: false }));
    const value = state.scope === scope ? state.value : scope.initial, ready = state.scope === scope && state.ready;
    const setValue: React.Dispatch<React.SetStateAction<T>> = next => { if (scope.records) return; setState(previous => { const current = previous.scope === scope ? previous : { scope, value: scope.initial, ready: false, error: '', saved: false, restored: false }; return { ...current, value: typeof next === 'function' ? (next as (value: T) => T)(current.value) : next }; }); };
    const patch = (next: Partial<Pick<typeof state, 'ready' | 'error' | 'saved'>>) => setState(previous => previous.scope === scope ? { ...previous, ...next } : previous);
    const committedRows = async (commit: Commit): Promise<RecordRow[] | null> => {
        const rows = await Promise.all(commit.entries.map(entry => scope.repo.get(entry.kind, entry.entityId!)));
        return rows.every((row, i) => row && row.revision === (commit.entries[i].expectedRevision || 0) + 1 && !!row.deletedAt === !!commit.entries[i].remove && (commit.entries[i].remove || stableJson(row.data) === stableJson(commit.entries[i].data))) ? rows as RecordRow[] : null;
    };
    React.useEffect(() => {
        let alive = true; setState({ scope, value: scope.initial, ready: false, error: '', saved: false, restored: false });
        Promise.resolve(nutritionDraftWrites.get(scope.repo)?.get(scope.key)).then(() => Promise.all([scope.repo.meta<T | null>(scope.key), scope.repo.meta<Commit | null>(scope.key + ':commit')])).then(async ([saved, commit]) => {
            if (!alive || !active(ctx)) return;
            if (commit && commit.generation === scope.generation && commit.owner === ctx.user.id) {
                const rows = await committedRows(commit);
                if (!alive || !active(ctx)) return;
                if (rows) { scope.commit = commit; scope.records = rows; }
            }
            if (alive && active(ctx)) setState({ scope, value: scope.records ? scope.commit!.value : saved || scope.initial, ready: true, error: scope.records ? cleanupMessage() : '', saved: true, restored: !!saved && !scope.records });
        }).catch(() => { if (alive) patch({ error: '無法讀取本機草稿，請重新開啟。' }); });
        return () => { alive = false; };
    }, [scope]);
    React.useEffect(() => {
        if (!ready || scope.cleared || scope.records || !active(ctx)) return;
        scope.pending = { value }; patch({ saved: false });
        if (scope.writing) return;
        scope.writing = true;
        scope.queue = (async () => {
            try {
                // Closing a modal drains its queued edits; changing owner or privacy generation still stops them.
                while (scope.pending && !scope.cleared && !scope.records && active(ctx, { allowUnmounted: true })) { const next = scope.pending.value; scope.pending = null; await scope.repo.meta(scope.key, next, scope.generation); }
                if (active(ctx)) patch({ saved: true, error: '' });
            } catch { if (active(ctx)) patch({ error: '草稿尚未保存，請重新嘗試。' }); }
            finally { scope.writing = false; }
        })();
        const pendingWrites = nutritionDraftWrites.get(scope.repo) || new Map<string, Promise<void>>();
        nutritionDraftWrites.set(scope.repo, pendingWrites);
        const write = scope.queue;
        pendingWrites.set(scope.key, write);
        void write.then(() => { if (pendingWrites.get(scope.key) === write) pendingWrites.delete(scope.key); });
    }, [ready, value, scope, retry]);
    const cleanupMessage = () => coachText('紀錄已保存；草稿清理失敗，請再次保存以重試。', 'Record saved. Draft cleanup failed; save again to retry.', '記録は保存済みです。下書きを削除できませんでした。もう一度保存してください。');
    const checkOwner = () => { if (!active(ctx)) throw Error('MEMORY_CHANGED'); };
    const clear = async () => {
        checkOwner(); scope.cleared = true; scope.pending = null;
        try {
            await scope.queue; checkOwner(); await scope.repo.meta(scope.key, null, scope.generation);
            checkOwner(); await scope.repo.meta(scope.key + ':commit', null, scope.generation);
        } catch (error) {
            scope.cleared = false;
            if (active(ctx)) setRetry(previous => previous + 1);
            if (scope.records) throw Error(cleanupMessage());
            throw error;
        }
    };
    const writeEntries = async (entries: Entries, batch: boolean): Promise<RecordRow[]> => {
        checkOwner();
        if (scope.records) return scope.records;
        if (scope.submitting) return scope.submitting;
        scope.submitting = (async () => {
            await scope.queue; checkOwner();
            const commit = { value, entries: structuredClone(entries), generation: scope.generation, owner: ctx.user.id };
            await scope.repo.meta(scope.key + ':commit', commit, scope.generation); checkOwner();
            let rows: RecordRow[];
            try {
                rows = batch ? await ctx.writeBatch!(entries) : [await ctx.write(entries[0].kind, entries[0].data, entries[0].entityId, entries[0].remove, entries[0].expectedRevision)];
            } catch (error) {
                checkOwner();
                const persisted = await committedRows(commit); checkOwner();
                if (!persisted) throw error;
                rows = persisted;
            }
            scope.commit = commit; scope.records = rows;
            if (active(ctx)) patch({ saved: true });
            return rows;
        })();
        try { return await scope.submitting; } finally { scope.submitting = null; }
    };
    const write: UIContext['write'] = async (kind, data, entityId, remove, expectedRevision) => (await writeEntries([{ kind, data, entityId, remove, expectedRevision }], false))[0];
    const writeBatch: NonNullable<UIContext['writeBatch']> = entries => writeEntries(entries, true);
    const persist = async (next: T) => { checkOwner(); if (scope.records) return; setValue(next); await scope.queue; checkOwner(); await scope.repo.meta(scope.key, next, scope.generation); };
    return { value, setValue, ready, restored: state.scope === scope && state.restored, committed: !!scope.records, write, writeBatch, saved: state.scope === scope && state.saved, error: state.scope === scope ? state.error : '', clear, persist };
}
/** Persist the edit's original revision together with its fixed entity identity. */
export function useNutritionRecordDraft<T>(ctx: UIContext, key: string, row: RecordRow | undefined, initial: () => T, entityId = row?.id || id(), extra: Record<string, string | number | boolean> = {}) {
    const draft = useNutritionDraft(ctx, 'record-draft:v1:' + key, () => ({ entityId, sourceRevision: row?.revision || 0, value: initial(), extra }));
    const setValue: React.Dispatch<React.SetStateAction<T>> = next => draft.setValue(previous => ({ ...previous, value: typeof next === 'function' ? (next as (value: T) => T)(previous.value) : next }));
    const setExtra = (patch: Record<string, string | number | boolean>) => draft.setValue(previous => ({ ...previous, extra: { ...previous.extra, ...patch } }));
    return { ...draft, value: draft.value.value, setValue, entityId: draft.value.entityId, sourceRevision: draft.value.sourceRevision, extra: draft.value.extra, setExtra };
}
export const batchNutritionRecordId = (batchId: string, allocationId: string) => stableId('nutrition-batch-allocation', JSON.stringify([batchId, allocationId]));
export function snapshotRecipe(snapshot: NutritionCalculationSnapshot, name: string) {
    return recipeFromNutritionSnapshot(snapshot, name, id());
}
