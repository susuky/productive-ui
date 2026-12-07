import { EXERCISE_DATASET } from '../../../../packages/domain/exercise-dataset.ts';
import { datasetExerciseNames, extraExerciseNames } from './translations/exercise-names.ts';
import { getPreferences } from './preferences.ts';

type Names = { en: string; zh: string; ja: string; search: readonly string[] };
// Common simplified/traditional variants in exercise names. Search normalization
// leaves stored names and the displayed locale untouched.
const exerciseSearchVariants: Record<string,string> = {"卧": "臥", "杠": "槓", "哑": "啞", "铃": "鈴", "单": "單", "双": "雙", "绳": "繩", "举": "舉", "飞": "飛", "侧": "側", "弯": "彎", "扩": "擴", "夹": "夾", "动": "動", "负": "負", "悬": "懸", "带": "帶", "宽": "寬", "颈": "頸", "头": "頭", "后": "後", "内": "內", "转": "轉", "体": "體", "撑": "撐", "桥": "橋", "弹": "彈", "线": "線", "轮": "輪", "锤": "錘", "摆": "擺", "缩": "縮", "静": "靜", "农": "農"};
export const normalizeExerciseSearch = (value: string) => value.normalize('NFKC').toLocaleLowerCase().replace(/[\u3400-\u9fff]/g, char => exerciseSearchVariants[char] || char).replace(/[‐‑‒–—_-]/g, ' ').replace(/\s+/g, ' ').trim();
const canonical = new Map<string, Names>();
const byName = new Map<string, Names[]>();
function add(en: string, zh: string, ja: string, aliases: readonly string[] = []) {
    const search = [...new Set([en, zh, ja, ...aliases].filter(Boolean))];
    const names = { en, zh, ja, search };
    canonical.set(normalizeExerciseSearch(en), names);
    for (const value of search) {
        const key = normalizeExerciseSearch(value), entries = byName.get(key) || [];
        if (!entries.includes(names)) entries.push(names);
        byName.set(key, entries);
    }
}
for (const exercise of EXERCISE_DATASET) {
    const names = datasetExerciseNames[exercise.id];
    const aliases = exercise.id === '0327' ? ['Chest-supported dumbbell row', 'Chest supported row', '胸靠椅啞鈴划船']
        : exercise.id === '0381' ? ['Dumbbell reverse lunge', 'Reverse lunge', 'Reverse lunges', '啞鈴反向弓箭步'] : [];
    const title = exercise.name.replace(/\b[a-z]/g, letter => letter.toUpperCase());
    if (names) add(title, names[0], names[1], aliases);
}
for (const [en, zh, ja, ...aliases] of extraExerciseNames) add(en, zh, ja, aliases);
const searchByName = new Map<string, readonly string[]>();

/** Translate recognized exercise names at presentation time, including historical snapshots. */
export function exerciseName(value: unknown, locale: string = getPreferences().locale): string {
    const source = typeof value === 'string' ? value : '';
    const key = normalizeExerciseSearch(source);
    // A broad alias must never erase a canonical variant's position, grip or range.
    const names = canonical.get(key) || byName.get(key)?.at(-1);
    if (!names) return source;
    return locale === 'ja' ? names.ja : locale === 'en' ? names.en : names.zh;
}

/** Search stays independent of the selected display language and of saved record names. */
export function exerciseSearchNames(value: unknown): readonly string[] {
    const source = typeof value === 'string' ? value : '';
    if (!source) return [];
    const key = normalizeExerciseSearch(source);
    let names = searchByName.get(key);
    if (!names) {
        const entries = byName.get(key);
        if (!entries) return [source];
        // Aliases may name another canonical entry. Keep both translations searchable.
        const terms = entries.flatMap(entry => entry.search.flatMap(value => [value, ...(canonical.get(normalizeExerciseSearch(value))?.search || [])]));
        names = [...new Set(terms)];
        searchByName.set(key, names);
    }
    return [source, ...names];
}

export function exerciseSearchText(values: readonly unknown[]): string {
    return normalizeExerciseSearch(values.flatMap(exerciseSearchNames).join(' '));
}
