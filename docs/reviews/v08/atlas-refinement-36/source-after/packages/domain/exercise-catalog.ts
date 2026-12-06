import type { Payload } from './types.ts';
import { EXERCISE_DATASET } from './exercise-dataset.ts';

export interface CommonExercise { key: string; data: Payload; datasetId?: string }
const definitions: [string, string, string[], string, string, string, string[], boolean?][] = [
    ['bench-press', 'Bench Press', ['槓鈴臥推', '臥推'], 'weight_reps', 'total', '槓鈴', ['胸']],
    ['paused-bench-press', 'Paused Bench Press', ['暫停臥推'], 'weight_reps', 'total', '槓鈴', ['胸']],
    ['dumbbell-bench-press', 'Dumbbell Bench Press', ['啞鈴臥推'], 'weight_reps', 'per_hand', '啞鈴', ['胸']],
    ['incline-bench-press', 'Incline Bench Press', ['上斜槓鈴臥推', '上斜臥推'], 'weight_reps', 'total', '槓鈴', ['胸']],
    ['incline-dumbbell-bench-press', 'Incline Dumbbell Bench Press', ['上斜啞鈴臥推'], 'weight_reps', 'per_hand', '啞鈴', ['胸']],
    ['machine-chest-press', 'Machine Vertical Chest Press', ['器械胸推', '機械胸推'], 'weight_reps', 'machine', '器械', ['胸']],
    ['cable-fly', 'Cable Fly', ['滑輪夾胸', '滑輪飛鳥'], 'weight_reps', 'machine', '滑輪', ['胸']],
    ['push-ups', 'Push Ups', ['伏地挺身'], 'weight_reps', 'added', '自重', ['胸'], true],
    ['squat', 'Barbell Squat', ['Squat', 'Back Squat', 'Barbell Back Squat', '槓鈴深蹲', '深蹲'], 'weight_reps', 'total', '槓鈴', ['腿臀']],
    ['front-squat', 'Front Squat', ['前蹲', '前側深蹲'], 'weight_reps', 'total', '槓鈴', ['腿臀']],
    ['goblet-squat', 'Goblet Squat', ['高腳杯深蹲'], 'weight_reps', 'total', '啞鈴', ['腿臀']],
    ['smith-machine-squat', 'Smith Machine Squat', ['史密斯深蹲'], 'weight_reps', 'total', '史密斯', ['腿臀']],
    ['sumo-deadlift', 'Sumo Deadlift', ['相撲硬舉'], 'weight_reps', 'total', '槓鈴', ['腿臀']],
    ['deadlift', 'Deadlift', ['傳統硬舉', '硬舉'], 'weight_reps', 'total', '槓鈴', ['腿臀']],
    ['romanian-deadlift', 'Romanian Deadlift', ['羅馬尼亞硬舉'], 'weight_reps', 'total', '槓鈴', ['腿臀']],
    ['pull-ups', 'Pull Ups', ['引體向上'], 'weight_reps', 'added', '單槓', ['背'], true],
    ['dips', 'Dips', ['雙槓撐體'], 'weight_reps', 'added', '雙槓', ['胸', '手臂'], true],
    ['back-extension', 'Back Extension', ['背部伸展', '山羊挺身'], 'weight_reps', 'added', '羅馬椅', ['背', '腿臀'], true],
    ['bulgarian-split-squat', 'Dumbbell Bulgarian Split Squat', ['啞鈴保加利亞分腿蹲'], 'weight_reps', 'per_hand', '啞鈴', ['腿臀']],
    ['good-morning', 'Good Morning', ['早安式'], 'weight_reps', 'total', '槓鈴', ['腿臀']],
    ['hip-thrust', 'Hip Thrust', ['臀推'], 'weight_reps', 'total', '槓鈴', ['腿臀']],
    ['bent-over-row', 'Bent Over Row', ['槓鈴划船'], 'weight_reps', 'total', '槓鈴', ['背']],
    ['seated-cable-row', 'Seated Cable Row', ['坐姿滑輪划船', '坐姿划船'], 'weight_reps', 'machine', '滑輪', ['背']],
    ['standing-cable-row', 'Standing Cable Row', ['站姿滑輪划船'], 'weight_reps', 'machine', '滑輪', ['背']],
    ['lat-pulldown', 'Lat Pulldown', ['滑輪下拉'], 'weight_reps', 'machine', '滑輪', ['背']],
    ['shoulder-press', 'Shoulder Press', ['槓鈴肩推'], 'weight_reps', 'total', '槓鈴', ['肩']],
    ['dumbbell-shoulder-press', 'Dumbbell Shoulder Press', ['啞鈴肩推'], 'weight_reps', 'per_hand', '啞鈴', ['肩']],
    ['face-pull', 'Face Pull', ['面拉'], 'weight_reps', 'machine', '滑輪', ['肩', '背']],
    ['dumbbell-lateral-raise', 'Dumbbell Lateral Raise', ['啞鈴側平舉'], 'weight_reps', 'per_hand', '啞鈴', ['肩']],
    ['dumbbell-row', 'Dumbbell Row', ['單手啞鈴划船'], 'weight_reps', 'per_hand', '啞鈴', ['背']],
    ['preacher-curl', 'One Arm Dumbbell Preacher Curl', ['單手啞鈴牧師椅彎舉'], 'weight_reps', 'per_hand', '啞鈴', ['手臂']],
    ['barbell-curl', 'Barbell Curl', ['槓鈴彎舉'], 'weight_reps', 'total', '槓鈴', ['手臂']],
    ['dumbbell-curl', 'Dumbbell Curl', ['啞鈴彎舉'], 'weight_reps', 'per_hand', '啞鈴', ['手臂']],
    ['tricep-pushdown', 'Tricep Pushdown', ['三頭肌下壓'], 'weight_reps', 'machine', '滑輪', ['手臂']],
    ['rope-overhead-tricep-extension', 'Rope Overhead Tricep Extension', ['滑輪繩索過頭三頭伸展'], 'weight_reps', 'machine', '滑輪', ['手臂']],
    ['leg-press', 'Sled Leg Press', ['腿推'], 'weight_reps', 'machine', '器械', ['腿臀']],
    ['hack-squat', 'Hack Squat', ['哈克深蹲'], 'weight_reps', 'machine', '器械', ['腿臀']],
    ['leg-extension', 'Leg Extension', ['腿伸展'], 'weight_reps', 'machine', '器械', ['腿臀']],
    ['lying-leg-curl', 'Lying Leg Curl', ['俯臥腿彎舉'], 'weight_reps', 'machine', '器械', ['腿臀']],
    ['seated-leg-curl', 'Seated Leg Curl', ['坐姿腿彎舉'], 'weight_reps', 'machine', '器械', ['腿臀']],
    ['calf-raise', 'Bodyweight Calf Raise', ['自重提踵', '自重小腿上提'], 'reps_only', 'bodyweight', '自重', ['腿臀']],
    ['ab-wheel', 'Ab Wheel Rollout', ['滾輪', '健腹輪'], 'reps_only', 'bodyweight', '滾輪', ['核心']],
    ['dead-bug', 'Dead Bug', ['死蟲式'], 'weight_reps', 'added', '自重', ['核心'], true],
    ['plank', 'Plank', ['棒式'], 'time_only', 'bodyweight', '自重', ['核心']],
    ['sprint', 'Sprint', ['短跑', '衝刺'], 'distance_time', 'bodyweight', '跑道', ['有氧']],
    ['air-bike', 'Air Bike HIIT', ['風阻腳踏車間歇', '風阻車間歇'], 'time_only', 'bodyweight', '風阻車', ['有氧']],
    ['incline-walking', 'Treadmill incline walking', ['跑步機爬坡走路', '跑步機上坡走'], 'time_only', 'bodyweight', '跑步機', ['有氧']],
    ['farmers-walk', 'Farmers Walk', ['農夫走路'], 'weight_distance', 'per_hand', '啞鈴', ['全身']],
    ['grip-hold', 'Barbell Grip Hold', ['槓鈴握持'], 'weighted_time', 'total', '槓鈴', ['手臂']],
];

// 對應已核對動作的示範變式，key 與記錄語義沿用原定義。
export const LEGACY_EXERCISE_DATASET_IDS: Readonly<Record<string, string>> = {
    'bench-press': '0025', 'dumbbell-bench-press': '0289', 'incline-bench-press': '0047', 'incline-dumbbell-bench-press': '0314',
    'machine-chest-press': '0577', 'cable-fly': '0188', 'push-ups': '0662', 'squat': '0043', 'front-squat': '0042', 'goblet-squat': '1760', 'smith-machine-squat': '0770',
    'sumo-deadlift': '0117', 'deadlift': '0032', 'romanian-deadlift': '0085', 'pull-ups': '0652', 'dips': '0251',
    'back-extension': '0489', 'bulgarian-split-squat': '0410', 'good-morning': '0044', 'hip-thrust': '0058', 'bent-over-row': '0027',
    'seated-cable-row': '0861', 'standing-cable-row': '0234', 'lat-pulldown': '0198', 'shoulder-press': '0091', 'dumbbell-shoulder-press': '0405',
    'face-pull': '0233', 'dumbbell-lateral-raise': '0334', 'dumbbell-row': '0292',
    'preacher-curl': '0372', 'barbell-curl': '0031', 'dumbbell-curl': '0294', 'tricep-pushdown': '0201', 'rope-overhead-tricep-extension': '0194',
    'leg-press': '0739', 'hack-squat': '0743', 'leg-extension': '0585', 'lying-leg-curl': '0586', 'seated-leg-curl': '0599',
    'calf-raise': '1373', 'ab-wheel': '0857', 'dead-bug': '0276', 'incline-walking': '3666', 'farmers-walk': '2133',
};
const datasetById = new Map(EXERCISE_DATASET.map(exercise => [exercise.id, exercise]));
const mappedDatasetIds = new Set(Object.values(LEGACY_EXERCISE_DATASET_IDS));
const legacy: CommonExercise[] = definitions.map(([key, name, aliases, trackingMode, weightMode, equipment, primaryMuscles, optionalWeight]) => {
    const datasetId = LEGACY_EXERCISE_DATASET_IDS[key], originalName = datasetId && datasetById.get(datasetId)?.name;
    return {
        key, ...(datasetId ? { datasetId } : {}),
        data: { name, aliases: originalName && originalName.toLocaleLowerCase() !== name.toLocaleLowerCase() ? [...aliases, originalName] : aliases,
            trackingMode, weightMode, equipment, primaryMuscles, source: 'catalog', catalogKey: key, defaultSide: 'both', ...(optionalWeight ? { optionalMetrics: ['weight'] } : {}) },
    };
});
export const COMMON_EXERCISES: readonly CommonExercise[] = [...legacy, ...EXERCISE_DATASET.filter(exercise => !mappedDatasetIds.has(exercise.id)).map(exercise => {
    const key = 'dataset-' + exercise.id;
    return { key, datasetId: exercise.id, data: { name: exercise.name, aliases: [], equipment: exercise.equipment, primaryMuscles: exercise.primaryMuscles, secondaryMuscles: exercise.secondaryMuscles,
        trackingMode: exercise.trackingMode, weightMode: exercise.weightMode, ...(exercise.optionalMetrics ? { optionalMetrics: exercise.optionalMetrics } : {}), source: 'catalog', catalogKey: key, defaultSide: 'both' } };
})];
