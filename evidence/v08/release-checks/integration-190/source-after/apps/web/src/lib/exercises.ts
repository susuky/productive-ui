import { exerciseSearchNames, normalizeExerciseSearch } from './exercise-names.ts';
import { t } from './i18n.ts';
import { coachText as c } from './coach-copy.ts';
import { recordRowsForKinds } from './record-view.ts';
import { latestPreference } from '../../../../packages/domain/preferences.ts';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import type { UIContext } from './context.ts';
import { recentExercises } from './training.ts';
import { COMMON_EXERCISES } from '../../../../packages/domain/exercise-catalog.ts';
import type { CommonExercise } from '../../../../packages/domain/exercise-catalog.ts';
import { EXERCISE_DATASET } from '../../../../packages/domain/exercise-dataset.ts';
import { GENERATED_EXERCISE_MEDIA } from '../../../../packages/domain/generated-exercise-media.ts';
import { id } from '../../../../packages/domain/types.ts';
import { readScopedRows } from './scoped-records.ts';

export type ExerciseScope = 'all' | 'recent' | 'favorites';
export interface ExerciseFilter { scope: ExerciseScope; query: string; equipment: string; muscle: string; }
export const emptyExerciseFilter: ExerciseFilter = { scope: 'all', query: '', equipment: '', muscle: '' };
const text = (value: unknown) => typeof value === 'string' ? value.trim() : '';
const normalize = (value: string) => value.normalize('NFKC').toLocaleLowerCase();
const muscles = (row: RecordRow) => Array.isArray(row.data.primaryMuscles) ? row.data.primaryMuscles.map(text).filter(Boolean) : [];
const datasetCatalogKeys = new Map(COMMON_EXERCISES.filter(item => item.datasetId).map(item => ['dataset-' + item.datasetId, item.key]));
const catalogKey = (value: string) => datasetCatalogKeys.get(value) || value;

export const isCatalogExercise = (row: Pick<RecordRow, 'id'>) => row.id.startsWith('common:');
const names = (data: Record<string, any>) => [data.name, ...(Array.isArray(data.aliases) ? data.aliases : [])].map(value => normalize(text(value))).filter(Boolean);
const catalogKeysByName = new Map<string, Set<string>>();
for (const definition of COMMON_EXERCISES) for (const name of names(definition.data)) {
    const keys = catalogKeysByName.get(name) || new Set<string>(); keys.add(definition.key); catalogKeysByName.set(name, keys);
}
function exerciseIndex(rows: RecordRow[]) {
    const keys = new Map<string, Set<RecordRow>>(), aliases = new Map<string, Set<RecordRow>>();
    for (const row of rows) {
        if (row.data.catalogKey) { const key = catalogKey(row.data.catalogKey), matches = keys.get(key) || new Set(); matches.add(row); keys.set(key, matches); }
        const rowNames = names(row.data);
        const possibleKeys = new Set(rowNames.flatMap(name => [...(catalogKeysByName.get(name) || [])]));
        // A name-only import cannot identify one of several catalog variants.
        if (!row.data.catalogKey && possibleKeys.size !== 1) continue;
        for (const name of rowNames) { const matches = aliases.get(name) || new Set(); matches.add(row); aliases.set(name, matches); }
    }
    return { keys, aliases };
}
function commonMatches(index: ReturnType<typeof exerciseIndex>, data: Record<string, any>) {
    const keyed = index.keys.get(data.catalogKey);
    if (keyed?.size) return [...keyed];
    return [...new Set(names(data).flatMap(name => [...(index.aliases.get(name) || [])]))]
        .filter(row => !row.data.catalogKey || catalogKey(row.data.catalogKey) === data.catalogKey);
}

const oldSquatNames = new Set(['squat', '槓鈴深蹲', '深蹲']);
function currentSquatData(row: RecordRow, definition?: CommonExercise | null) {
    if (definition?.key !== 'squat' || !oldSquatNames.has(normalize(text(row.data.name))) ||
        row.data.equipment && equipmentName(row.data.equipment) !== equipmentName(definition.data.equipment) ||
        row.data.trackingMode && row.data.trackingMode !== 'weight_reps' || row.data.weightMode && row.data.weightMode !== 'total') return row.data;
    return { ...row.data, name: definition.data.name, catalogKey: definition.key,
        aliases: [...new Set([...(Array.isArray(row.data.aliases) ? row.data.aliases : []), row.data.name, ...definition.data.aliases])] };
}

export async function ensureCatalogExercise(ctx: Pick<UIContext, 'repo' | 'write' | 'user'>, choiceIdOrKey: string, current = () => true, availableRows?: readonly RecordRow[], creationId?: string) {
    let rows = (availableRows ?? await ctx.repo.list('exercises')).filter(row => row.kind === 'exercises' && row.userId === ctx.user.id && !row.deletedAt);
    if (!current()) return;
    let existing = rows.find(row => row.id === choiceIdOrKey);
    if (availableRows && existing) {
        const saved = await ctx.repo.get('exercises', existing.id);
        if (!current()) return;
        if (!saved || saved.kind !== 'exercises' || saved.userId !== ctx.user.id || saved.deletedAt) throw Error('找不到這個動作，請重新選擇。');
        existing = saved;
        rows = rows.map(row => row.id === saved.id ? saved : row);
    }
    if (existing && !oldSquatNames.has(normalize(text(existing.data.name)))) return existing;
    const definition = COMMON_EXERCISES.find(item => item.key === (existing ? 'squat' : catalogKey(choiceIdOrKey.replace(/^common:/, ''))));
    if (!definition) throw Error('找不到這個動作，請重新選擇。');
    const matched = commonMatches(exerciseIndex(rows), definition.data);
    if (existing && (matched.length !== 1 || matched[0].id !== existing.id)) return existing;
    if (matched.length > 1) throw Error('有多個相符動作，請從動作庫選擇要使用的動作。');
    if (matched.length) {
        const row = matched[0], data = currentSquatData(row, definition);
        if (data === row.data) return row;
        const saved = await ctx.write('exercises', data, row.id);
        return current() ? saved : undefined;
    }
    const entityId = creationId || id();
    if (creationId) {
        const saved = await ctx.repo.get('exercises', entityId);
        if (!current()) return;
        if (saved) {
            if (saved.kind !== 'exercises' || saved.userId !== ctx.user.id || saved.deletedAt || catalogKey(text(saved.data.catalogKey)) !== definition.key) throw Error('找不到這個動作，請重新選擇。');
            return saved;
        }
    }
    try {
        const saved = await ctx.write('exercises', structuredClone(definition.data), entityId);
        return current() ? saved : undefined;
    } catch (error) {
        if (!current()) return;
        const committed = await ctx.repo.get('exercises', entityId);
        if (!current()) return;
        if (committed?.kind === 'exercises' && committed.userId === ctx.user.id && !committed.deletedAt && catalogKey(text(committed.data.catalogKey)) === definition.key) return committed;
        throw error;
    }
}

export function exerciseCatalog(rows: readonly RecordRow[], userId: string, throughDate?: string, includeCommon = false) {
    const own = recordRowsForKinds(rows, ['exercises', 'sessions', 'blocks', 'preferences']).filter(row => row.userId === userId && !row.deletedAt);
    const eligible = throughDate ? own.filter(row => row.kind !== 'sessions' || row.data.date <= throughDate) : own;
    const exercises = recentExercises(eligible);
    const defaults = new Map<string, Record<string, any> | null>();
    const definitions = new Map<string, CommonExercise | null>();
    const index = exerciseIndex(exercises);
    if (includeCommon) for (const definition of COMMON_EXERCISES) {
        const matched = commonMatches(index, definition.data);
        if (!matched.length) {
            const choiceId = 'common:' + definition.key;
            exercises.push({ kind: 'exercises', id: choiceId, userId, revision: 0, createdAt: '', updatedAt: '', deletedAt: null, data: structuredClone(definition.data) });
            definitions.set(choiceId, definition);
        } else if (matched.length === 1) {
            const row = matched[0];
            defaults.set(row.id, defaults.has(row.id) ? null : definition.data);
            definitions.set(row.id, definitions.has(row.id) ? null : definition);
        }
    }
    // 清單沿用目前的內建名稱；採用時才更新原 UUID，歷史 block 快照維持原名。
    for (let index = 0; index < exercises.length; index++) {
        const row = exercises[index], data = currentSquatData(row, definitions.get(row.id));
        if (data !== row.data) exercises[index] = { ...row, data };
    }
    // Keep derived search/display metadata separate from rows opened for editing.
    const metadata = new Map(exercises.map(row => {
        const fallback = defaults.get(row.id), aliases = Array.isArray(row.data.aliases) ? row.data.aliases.map(text).filter(Boolean) : [];
        for (const value of fallback ? [fallback.name, ...fallback.aliases] : [])
            if (!aliases.some(alias => normalize(alias) === normalize(value))) aliases.push(value);
        const equipment = text(row.data.equipment) || text(fallback?.equipment);
        const shownEquipment = equipment === '單槓' ? c('單槓', 'Pull-up bar', '懸垂バー')
            : equipment === '雙槓' ? c('雙槓', 'Parallel bars', '平行棒')
            : equipment === '羅馬椅' ? c('羅馬椅', 'Roman chair', 'ローマンチェア') : t(equipment);
        return [row.id, { aliases, equipment: shownEquipment, primaryMuscles: (muscles(row).length ? muscles(row) : [...(fallback?.primaryMuscles || [])]).map(t) }];
    }));
    const searchText = new Map(exercises.map(row => {
        const data = metadata.get(row.id)!;
        return [row.id, normalize([...new Set([row.data.name, ...data.aliases].flatMap(exerciseSearchNames)), data.equipment, ...data.primaryMuscles, row.data.equipment, ...muscles(row)].join(' '))];
    }));
    const byId = new Map(exercises.map(row => [row.id, row]));
    const sessions = new Map(eligible.filter(row => row.kind === 'sessions' && row.data.status !== 'skipped').map(row => [row.id, row]));
    const lastUsed = new Map<string, string>();
    for (const block of own) {
        if (block.kind !== 'blocks' || !byId.has(block.data.exerciseId)) continue;
        const session = sessions.get(block.data.sessionId);
        if (session && session.data.date > (lastUsed.get(block.data.exerciseId) || '')) lastUsed.set(block.data.exerciseId, session.data.date);
    }
    const saved = latestPreference(own, 'exercise_favorites')?.data.exerciseIds;
    const favorites = new Set<string>(Array.isArray(saved) ? saved.filter(value => typeof value === 'string' && byId.has(value)) : []);
    const equipment = [...new Set([...metadata.values()].map(data => data.equipment).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    const primaryMuscles = [...new Set([...metadata.values()].flatMap(data => data.primaryMuscles))].sort((a, b) => a.localeCompare(b));
    return { exercises, byId, metadata, searchText, definitions, lastUsed, favorites, equipment, primaryMuscles };
}
export type ExerciseCatalog = ReturnType<typeof exerciseCatalog>;

// 與固定資料集的器材名稱對應一致；僅用於媒體顯示，不改動歷史紀錄或採用配對。
const equipmentNames: Record<string, string> = {
    assisted: '輔助', band: '彈力帶', barbell: '槓鈴', barbells: '槓鈴', 'body weight': '自重', bodyweight: '自重',
    'bosu ball': 'BOSU 平衡球', cable: '滑輪', 'cable machine': '滑輪', dumbbell: '啞鈴', dumbbells: '啞鈴',
    'elliptical machine': '橢圓機', 'ez barbell': 'EZ 槓', 'ez bar': 'EZ 槓', hammer: '大槌', kettlebell: '壺鈴',
    'leverage machine': '器械', machine: '器械', 'medicine ball': '藥球', 'olympic barbell': '奧林匹克槓鈴',
    'resistance band': '彈力帶', roller: '滾筒', rope: '繩索', 'skierg machine': '滑雪機', 'sled machine': '器械',
    'smith machine': '史密斯', 'stability ball': '抗力球', 'stationary bike': '固定式腳踏車', 'stepmill machine': '登階機',
    tire: '輪胎', 'trap bar': '六角槓', 'upper body ergometer': '上肢測功車', weighted: '負重', 'wheel roller': '滾輪',
};
function equipmentName(value: unknown) {
    const key = normalize(text(value)).replace(/[-_]+/g, ' ').replace(/\s+/g, ' ');
    return normalize(Object.hasOwn(equipmentNames, key) ? equipmentNames[key] : key);
}

function resolveMedia(data: Record<string, any>, displayName: string, definition?: CommonExercise | null, legacy = false) {
    const historical = normalize(text(displayName)) !== normalize(text(data.name));
    const namedKeys = catalogKeysByName.get(normalize(text(displayName)));
    // 未保存快照的舊暱稱，不能用目前已改名的動作反推。
    if (historical && !namedKeys) return { mediaId: undefined, equipment: '' };
    if (namedKeys?.size === 1) definition = COMMON_EXERCISES.find(item => namedKeys.has(item.key));
    else if (namedKeys && (!definition || !namedKeys.has(definition.key))) return { mediaId: undefined, equipment: text(data.equipment) };
    const equipment = historical && legacy ? text(definition?.data.equipment) : text(data.equipment);
    if (!definition) return { mediaId: undefined, equipment };
    const mediaId = GENERATED_EXERCISE_MEDIA[definition.key];
    if (!mediaId) return { mediaId: undefined, equipment };
    const actual = equipmentName(equipment), expected = equipmentName(definition.data.equipment);
    const datasetEquipment = equipmentName(EXERCISE_DATASET.find(item => item.id === definition.datasetId)?.equipment);
    return { mediaId: actual && actual !== expected && actual !== datasetEquipment ? undefined : mediaId, equipment };
}

export function exerciseMediaId(catalog: ExerciseCatalog, exercise: RecordRow, displayName: string = exercise.data.name): string | undefined {
    const owned = catalog.byId.get(exercise.id);
    if (!owned || exercise.kind !== 'exercises' || exercise.deletedAt || owned.userId !== exercise.userId) return;
    return resolveMedia(exercise.data, displayName, catalog.definitions.get(exercise.id), true).mediaId;
}

export function blockExerciseMedia(catalog: ExerciseCatalog, exercise: RecordRow | undefined, block: RecordRow) {
    const unavailable = { mediaId: undefined, equipment: '' };
    if (!exercise || exercise.kind !== 'exercises' || exercise.deletedAt || block.kind !== 'blocks' || block.deletedAt
        || block.userId !== exercise.userId || block.data.exerciseId !== exercise.id || catalog.byId.get(exercise.id)?.userId !== block.userId) return unavailable;
    if (!Object.hasOwn(block.data, 'mediaSnapshot')) return resolveMedia(exercise.data, block.data.nameSnapshot, catalog.definitions.get(exercise.id), true);
    const snapshot = block.data.mediaSnapshot;
    if (!snapshot) return unavailable;
    const keys = new Set(names(snapshot).flatMap(name => [...(catalogKeysByName.get(name) || [])]));
    const definition = COMMON_EXERCISES.find(item => snapshot.catalogKey ? item.key === catalogKey(snapshot.catalogKey) : keys.size === 1 && keys.has(item.key));
    return resolveMedia(snapshot, block.data.nameSnapshot, definition);
}

export function filterExercises(catalog: ExerciseCatalog, filter: ExerciseFilter) {
    const terms = normalizeExerciseSearch(filter.query).split(' ').filter(Boolean);
    return catalog.exercises.filter(row => {
        const data = catalog.metadata.get(row.id)!;
        return (
        (filter.scope !== 'recent' || catalog.lastUsed.has(row.id)) &&
        (filter.scope !== 'favorites' || catalog.favorites.has(row.id)) &&
        (!filter.equipment || data.equipment === filter.equipment) &&
        (!filter.muscle || data.primaryMuscles.includes(filter.muscle)) &&
        terms.every(term => normalizeExerciseSearch(catalog.searchText.get(row.id)!).includes(term)));
    });
}

export function exerciseFavoriteChange(rows: RecordRow[], userId: string, exerciseId: string, favorite: boolean, newPreferenceId: string): { id: string; data: Record<string, any> } {
    const own = rows.filter(row => row.userId === userId && !row.deletedAt);
    if (!own.some(row => row.kind === 'exercises' && row.id === exerciseId)) throw Error('EXERCISE_NOT_FOUND');
    const preference = latestPreference(own, 'exercise_favorites');
    const values = preference?.data.exerciseIds;
    const ids = new Set<string>(Array.isArray(values) ? values.filter(value => typeof value === 'string') : []);
    if (favorite) ids.add(exerciseId); else ids.delete(exerciseId);
    return { id: preference?.id || newPreferenceId, data: { ...preference?.data, key: 'exercise_favorites', exerciseIds: [...ids].sort() } };
}

export async function saveExerciseFavorite(ctx: Pick<UIContext, 'repo' | 'write' | 'user' | 'privacyGeneration'>, choiceId: string, favorite: boolean, preferenceId: string, current: () => boolean, onAdopted?: (exercise: RecordRow, choiceId: string) => void) {
    const read = () => ctx.repo.readScopedView ? readScopedRows(ctx, [{ kinds: ['exercises', 'preferences'] }]) : ctx.repo.list();
    let rows = await read(), exerciseId = choiceId;
    if (!current()) return;
    if (choiceId.startsWith('common:')) {
        if (!favorite) return;
        const exercise = await ensureCatalogExercise(ctx, choiceId, current, rows);
        if (!exercise || !current()) return;
        exerciseId = exercise.id; onAdopted?.(exercise, choiceId);
        if (!current()) return;
        rows = await read();
        if (!current()) return;
    }
    const update = exerciseFavoriteChange(rows, ctx.user.id, exerciseId, favorite, preferenceId);
    const row = await ctx.write('preferences', update.data, update.id);
    return current() ? row : undefined;
}
