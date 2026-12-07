import { exerciseSearchNames } from './exercise-names.ts';
import { latestPreference } from '../../../../packages/domain/preferences.ts';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import { validDate } from '../../../../packages/domain/validate.ts';
import type { UIContext } from './context.ts';
import { journalSearchIndex } from './journal-search.ts';
import { readableExerciseDefinitions } from '../../../../packages/domain/exercise-settings.ts';
import { externalTrainingVolume } from '../../../../packages/domain/training-review.ts';

export const JOURNAL_VIEWS = ['week', 'day', 'month', 'year', 'range', 'cycle', 'exercise', 'compare'] as const;
export interface JournalReadingView {
    view: string; anchor: string; anchorFallback?: string; from: string; to: string;
    compareFrom: string; compareTo: string; query: string; exercise: string;
    equipment: string; family: string; health: boolean; cycle: string; searchScope?: 'all' | 'period';
}
const dateFields = ['anchor', 'anchorFallback', 'from', 'to', 'compareFrom', 'compareTo'] as const;
const textFields = ['query', 'exercise', 'equipment', 'family', 'cycle'] as const;
const fields = ['view', ...dateFields, ...textFields, 'health'] as const;
const text = (value: unknown) => typeof value === 'string' ? value.trim() : '';
const normalize = (value: string) => value.normalize('NFKC').toLocaleLowerCase();
const byPosition = (a: RecordRow, b: RecordRow) => (a.data.position ?? Number.MAX_SAFE_INTEGER) - (b.data.position ?? Number.MAX_SAFE_INTEGER);

export function journalReadingView(input: unknown, fallback: JournalReadingView): JournalReadingView {
    const result = Object.fromEntries(fields.map(field => [field, fallback[field]])) as unknown as JournalReadingView;
    if (!input || typeof input !== 'object' || Array.isArray(input)) return result;
    const data = input as Record<string, unknown>;
    if (typeof data.view === 'string' && JOURNAL_VIEWS.includes(data.view as any)) result.view = data.view;
    for (const field of dateFields) if (data[field] === '' || validDate(data[field])) result[field] = data[field] as string;
    for (const field of textFields) if (typeof data[field] === 'string') result[field] = data[field];
    if (typeof data.health === 'boolean') result.health = data.health;
    const searchScope = data.searchScope ?? fallback.searchScope;
    if (searchScope === 'all' || searchScope === 'period') result.searchScope = searchScope;
    return result;
}
export function journalUrlView(hash: string, fallback: JournalReadingView): JournalReadingView | undefined {
    const params = new URLSearchParams(hash.split('?')[1] || '');
    if (!fields.some(field => params.has(field)) && !params.has('searchScope')) return;
    const data: Record<string, unknown> = {};
    for (const field of fields) if (params.has(field)) data[field] = field === 'health' ? params.get(field) === '1' : params.get(field);
    if (params.has('searchScope')) data.searchScope = params.get('searchScope');
    return journalReadingView(data, fallback);
}
export function journalViewKey(view: JournalReadingView): string {
    return JSON.stringify([...fields.map(field => view[field] ?? ''), view.searchScope || 'all']);
}
export function journalViewUrl(view: JournalReadingView): string {
    const params = new URLSearchParams();
    for (const field of fields) params.set(field, field === 'health' ? view.health ? '1' : '0' : String(view[field] ?? ''));
    if (view.searchScope) params.set('searchScope', view.searchScope);
    return '#/journal?' + params.toString();
}

export function journalReadingIndex(rows: RecordRow[], userId: string) {
    const own = rows.filter(row => row.userId === userId && !row.deletedAt);
    const sessions = own.filter(row => row.kind === 'sessions').sort((a, b) => a.data.date.localeCompare(b.data.date) || a.createdAt.localeCompare(b.createdAt));
    const sessionIds = new Set(sessions.map(row => row.id));
    const exercises = readableExerciseDefinitions(rows, userId);
    const blocks = new Map<string, RecordRow[]>(), sets = new Map<string, RecordRow[]>(), blockTerms = new Map<string, string>();
    const allBlocks = new Map<string, RecordRow>(), terms = new Map<string, string[]>();
    for (const row of own) {
        if (row.kind !== 'blocks' || !sessionIds.has(row.data.sessionId)) continue;
        allBlocks.set(row.id, row);
        const list = blocks.get(row.data.sessionId) || []; list.push(row); blocks.set(row.data.sessionId, list);
        const exercise = exercises.get(row.data.exerciseId);
        terms.set(row.id, [...exerciseSearchNames(row.data.nameSnapshot), row.data.note, ...exerciseSearchNames(exercise?.data.name), ...(exercise?.data.aliases || []).flatMap(exerciseSearchNames)].filter(value => typeof value === 'string'));
    }
    for (const row of own) {
        if (row.kind !== 'sets') continue;
        const block = allBlocks.get(row.data.blockId);
        if (!block || block.data.sessionId !== row.data.sessionId || block.data.exerciseId !== row.data.exerciseId) continue;
        const list = sets.get(block.id) || []; list.push(row); sets.set(block.id, list);
        if (typeof row.data.note === 'string') terms.get(block.id)!.push(row.data.note);
    }
    for (const list of blocks.values()) list.sort(byPosition);
    for (const list of sets.values()) list.sort(byPosition);
    for (const [key, value] of terms) blockTerms.set(key, normalize(value.join(' ')));
    return { sessions, exercises, blocks, sets, blockTerms, search: new Map([...journalSearchIndex(own, exercises)].map(([key, value]) => [key, normalize(value)])), equipment: [...new Set([...exercises.values()].map(row => text(row.data.equipment)).filter(Boolean))].sort(), families: [...new Set([...exercises.values()].map(row => text(row.data.family)).filter(Boolean))].sort() };
}
export type JournalReadingIndex = ReturnType<typeof journalReadingIndex>;
export function journalSessionContent(index: JournalReadingIndex, session: RecordRow, view: Pick<JournalReadingView, 'equipment' | 'exercise' | 'family' | 'query'>) {
    const filtered = !!(view.equipment || view.exercise || view.family);
    let blocks = (index.blocks.get(session.id) || []).filter(block => {
        const exercise = index.exercises.get(block.data.exerciseId);
        return (!view.exercise || !!exercise && exercise.id === view.exercise) && (!view.equipment || exercise?.data.equipment?.trim() === view.equipment) && (!view.family || exercise?.data.family?.trim() === view.family);
    });
    const tokens = normalize(view.query.trim()).split(/\s+/).filter(Boolean);
    const base = normalize([session.data.date, session.data.name, session.data.note].join(' '));
    const sessionMatches = tokens.every(token => base.includes(token));
    if (tokens.length && !sessionMatches) blocks = blocks.filter(block => {
        const haystack = base + ' ' + (index.blockTerms.get(block.id) || '');
        return tokens.every(token => haystack.includes(token));
    });
    const matches = (!filtered || blocks.length > 0) && (!tokens.length || sessionMatches || blocks.length > 0);
    return { matches, blocks, sets: blocks.flatMap(block => index.sets.get(block.id) || []) };
}

export interface JournalBookmark { id: string; name: string; view: JournalReadingView; }
export function journalBookmarks(rows: RecordRow[], userId: string, fallback: JournalReadingView): JournalBookmark[] {
    const values = latestPreference(rows.filter(row => row.userId === userId), 'journal_bookmarks')?.data.items;
    if (!Array.isArray(values)) return [];
    const seen = new Set<string>();
    const result: JournalBookmark[] = [];
    for (const value of values) {
        if (!value || typeof value.id !== 'string' || typeof value.name !== 'string' || !value.view || !JOURNAL_VIEWS.includes(value.view.view) || seen.has(value.id)) continue;
        seen.add(value.id); result.push({ id: value.id, name: value.name, view: journalReadingView(value.view, fallback) });
    }
    return result;
}
export function resolveJournalBookmark(bookmark: JournalBookmark, rows: RecordRow[], userId: string) {
    const view = { ...bookmark.view };
    let notice = '';
    if (view.view === 'cycle' && view.cycle) {
        const cycle = rows.find(row => row.userId === userId && row.kind === 'training_blocks' && row.id === view.cycle && !row.deletedAt && validDate(row.data.from) && validDate(row.data.to) && row.data.from <= row.data.to);
        if (cycle) { view.from = cycle.data.from; view.to = cycle.data.to; }
        else { view.view = 'range'; view.cycle = ''; notice = '原週期已刪除，顯示收藏時的日期範圍。'; }
    }
    if (view.exercise && !readableExerciseDefinitions(rows, userId).has(view.exercise)) notice = '收藏的動作已刪除或無法取得，請重新選擇動作。';
    return { view, notice };
}
export async function writeJournalBookmark(ctx: Pick<UIContext, 'repo' | 'write' | 'user'>, bookmark: JournalBookmark, remove: boolean, preferenceId: string, current: () => boolean) {
    const rows = await ctx.repo.list('preferences');
    if (!current()) return;
    const preference = latestPreference(rows.filter(row => row.userId === ctx.user.id), 'journal_bookmarks');
    const previous = Array.isArray(preference?.data.items) ? preference.data.items : [];
    const existing = previous.find(item => item?.id === bookmark.id);
    const items = previous.filter(item => item?.id !== bookmark.id);
    if (!remove) items.push({ ...existing, ...bookmark, view: { ...existing?.view, ...bookmark.view } });
    const row = await ctx.write('preferences', { ...preference?.data, key: 'journal_bookmarks', items }, preference?.id || preferenceId);
    return current() ? row : undefined;
}

export function journalTrainingTotals(
    sessions: readonly RecordRow[],
    contents: ReadonlyMap<string, { sets: readonly RecordRow[] }>,
    exercises: ReadonlyMap<string, RecordRow>,
) {
    const days = new Set<string>();
    let loggedSessions = 0, recorded = 0, planned = 0, volume = 0;
    for (const session of sessions) {
        const sets = contents.get(session.id)!.sets;
        const pending = sets.filter(set => set.data.status === 'planned').length;
        const logged = sets.length - pending;
        if (logged > 0 || (session.data.status ?? 'completed') === 'completed') {
            days.add(session.data.date);
            loggedSessions++;
        }
        recorded += logged;
        planned += pending;
        volume += journalTrainingVolume(sets, exercises);
    }
    return { days: days.size, sessions: loggedSessions, recorded, planned, volume };
}

/** Completed repetitions with an explicit external load, stored in canonical kg. */
export function journalTrainingVolume(sets: readonly RecordRow[], exercises: ReadonlyMap<string, RecordRow>): number {
    return sets.reduce((total, row) => total + (row.deletedAt ? 0 : externalTrainingVolume(row.data, exercises.get(row.data.exerciseId)?.data)), 0);
}
