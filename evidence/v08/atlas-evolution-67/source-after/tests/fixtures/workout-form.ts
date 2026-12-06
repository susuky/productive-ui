import * as React from 'react';
import { loadUi } from './load-ui.ts';
import { id, type Kind, type RecordRow } from '../../packages/domain/types.ts';
import { validateData } from '../../packages/domain/validate.ts';

export let api: any;
export async function loadWorkoutForm() {
    api = await loadUi("export { SessionForm } from './apps/web/src/components/WorkoutForm.tsx'; export { today, setPresentationPreferences } from './apps/web/src/lib/preferences.ts';");
}
export const preferences = { locale: 'zh-TW', weightUnit: 'kg', lengthUnit: 'cm', timezone: 'Asia/Taipei', weekStartsOn: 1 };
export const row = (kind: Kind, data: any, extra: Partial<RecordRow> = {}): RecordRow => ({ kind, id: id(), userId: 'owner', revision: 1, data, createdAt: '2026-10-19T00:00:00Z', updatedAt: '2026-10-19T00:00:00Z', deletedAt: null, ...extra });
export function nodes(element: any): any[] { return Array.isArray(element) ? element.flatMap(nodes) : React.isValidElement(element) ? [element, ...nodes((element.props as any).children)] : []; }
export function hook(initial: any) {
    const shared = (React as any).__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher, cells: any[] = [], effectCells: any[] = [];
    let index = 0, effects: (() => void)[] = [], props = initial, dirty = false;
    const dispatcher = {
        useState(value: any) { const i = index++; if (!(i in cells)) cells[i] = typeof value === 'function' ? value() : value; return [cells[i], (next: any) => { const result = typeof next === 'function' ? next(cells[i]) : next; if (!Object.is(cells[i], result)) dirty = true; cells[i] = result; }]; },
        useRef(value: any) { return cells[index++] ||= { current: value }; }, useMemo(factory: any) { index++; return factory(); }, useId() { return 'form-' + index++; },
        useEffect(run: () => any, values: any[]) { const i = index++, old = effectCells[i]; if (!old || values.some((value, n) => value !== old.values[n])) effects.push(() => { old?.cleanup?.(); effectCells[i] = { values, cleanup: run() }; }); },
        useLayoutEffect(run: () => any, values: any[]) { this.useEffect(run, values); },
    };
    const render = (next?: any) => { if (next) props = next; let view; for (let pass = 0; pass < 5; pass++) { const old = shared.current; shared.current = dispatcher; index = 0; effects = []; dirty = false; try { view = api.SessionForm(props); } finally { shared.current = old; } effects.forEach(run => run()); if (!dirty) return view; } throw Error('render did not settle'); };
    return { render, submit: () => nodes(render()).find(element => element.type === 'form').props.onSubmit({ preventDefault() {} }), change(name: string, value: string) { nodes(render()).find(element => element.props.name === name).props.onChange({ target: { value } }); render(); }, date(value: string) { nodes(render()).find(element => element.type?.name === 'WorkoutCalendar').props.onChange(value); render(); }, click(label: string) { nodes(render()).find(element => [element.props.children].flat().includes(label) && typeof element.props.onClick === 'function').props.onClick(); render(); }, unmount() { effectCells.forEach(cell => cell?.cleanup?.()); } };
}
export function fixture(initial: RecordRow[] = [], rowToEdit?: RecordRow) {
    api.setPresentationPreferences(preferences);
    const records = new Map(initial.map(item => [item.kind + ':' + item.id, structuredClone(item)])), metadata = new Map<string, any>(), writes: RecordRow[] = [], completed: RecordRow[] = [], effects: string[] = [];
    const ctx: any = { rows: [...records.values()], user: { id: 'owner' }, privacyGeneration: 0, api: { accountId: 'owner' }, repo: {
        async get(kind: Kind, entityId: string) { return structuredClone(records.get(kind + ':' + entityId)); },
        async list(kind?: Kind) { return [...records.values()].filter(item => !kind || item.kind === kind).map(item => structuredClone(item)); },
        async meta(key: string, value?: any) { if (value !== undefined) metadata.set(key, structuredClone(value)); return structuredClone(metadata.get(key)); },
    }, async write(kind: Kind, data: any, entityId: string) { const previous = records.get(kind + ':' + entityId); const saved = row(kind, validateData(kind, data), { id: entityId, revision: (previous?.revision || 0) + 1 }); records.set(kind + ':' + entityId, saved); ctx.rows = [...records.values()]; writes.push(structuredClone(saved)); return structuredClone(saved); }, close() { effects.push('close'); } };
    const props = { ctx, row: rowToEdit, initialDate: '2026-10-19', onCreated(saved: RecordRow) { completed.push(saved); } }, h = hook(props);
    const items = (kind: Kind) => [...records.values()].filter(item => item.kind === kind);
    return { ctx, records, metadata, writes, completed, effects, props, h, items };
}
export async function ready(h: ReturnType<typeof hook>) { h.render(); await new Promise<void>(done => setImmediate(done)); return h.render(); }
export function planRows() {
    const exercise = row('exercises', { name: 'Squat', trackingMode: 'weight_reps', weightMode: 'total' }), plan = row('plans', { name: 'Leg template' });
    const version = row('plan_versions', { planId: plan.id, version: 1, targets: [{ exerciseId: exercise.id, nameSnapshot: 'Squat', setCount: 2, weight: 80, reps: 5 }] });
    return { exercise, plan, version, rows: [exercise, plan, version] };
}
