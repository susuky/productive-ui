import {validateSleepSchedule,validateDatedSleepPlan} from './sleep-planner.ts';
import { validatePhysiologyProfile } from './energy.ts';
import { validateActivity } from './activity.ts';
import { validateTrainingExperiment } from './training-experiment.ts';
import { validateGripMeasurement } from './grip-strength.ts';
import { NUTRITION_KINDS, validateNutritionData } from './nutrition.ts';
import { validateTrainingMetadata } from './strength.ts';
import { validateHealthSync } from './health-sync.ts';
import { SUPPLEMENT_KINDS, validateSupplementData } from './supplements.ts';
import { validateJsonTree, validateExtendedData, validateSourceRefs, COACH_FOLLOWUP_LIMITS } from './extended-models.ts';
import { validateExerciseSettings } from './exercise-settings.ts';
import { KINDS, TRACKING_MODES, WEIGHT_MODES, SET_KINDS, DomainError, requireId } from './types.ts';
import type { Kind, Payload, Operation } from './types.ts';
import { validateDisplayPreferences, validTimezone } from './preferences.ts';
import { validateProactiveSettings } from './proactive-settings.ts';
import { validateHealthSourcePolicy } from './health-policy.ts';
import { validateBodyQuestionPreferences, validateBodyQuestionAnswers } from './body-questions.ts';
import { validateAnalysisUpdates } from './analysis-policy.ts';
import { validateCoachRuntime } from './coach-settings.ts';
import { validateSessionSupersets } from './supersets.ts';
import { validatePlanSchedule } from './plan-schedule.ts';
import { validateTechniqueReviewData } from './technique-review.ts';
import { validateTrainingAutoregulationPreference, validateTrainingPrescriptionMetadata } from './training-autoregulation.ts';
import {validateWorkoutRecoveryDecision,validateRecoveryAdjustment} from './workout-recovery.ts';
export { requireId };
function text(d: Payload, k: string, required = false, max = 10000) { if (d[k] === undefined || d[k] === null) {
    if (required)
        throw new DomainError('REQUIRED', `缺少 ${k}`);
    return;
} if (typeof d[k] !== 'string' || d[k].length > max || (required && !d[k].trim()))
    throw new DomainError('INVALID_TEXT', `無效 ${k}`); }
function num(d: Payload, k: string, min: number, max: number, integer = false) { if (d[k] == null)
    return; if (typeof d[k] !== 'number' || !Number.isFinite(d[k]) || d[k] < min || d[k] > max || (integer && !Number.isInteger(d[k])))
    throw new DomainError('INVALID_NUMBER', `無效 ${k}`); }
function choice(d: Payload, k: string, values: readonly string[], required = false) { if (d[k] == null && !required)
    return; if (!values.includes(d[k]))
    throw new DomainError('INVALID_CHOICE', `無效 ${k}`); }
export function validDate(s: unknown): s is string { if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s))
    return false; let d = new Date(s + 'T12:00:00Z'); return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === s; }
function validateCoachFollowUp(d: Payload) {
    const invalid = () => new DomainError('INVALID_FOLLOWUP', '請確認追蹤日期、檢查結果與來源。');
    if (d.goalType !== 'coach_followup' || d.goalKind !== 'todo' || !validTimezone(d.timezone) || !validDate(d.dueDate) || d.planId !== undefined) throw invalid();
    choice(d, 'status', ['active', 'completed'], true);
    text(d, 'note', false, 20000);
    const follow = d.followUp;
    if (!follow || typeof follow !== 'object' || Array.isArray(follow) || Object.keys(follow).some(key => !['proposalId', 'planVersionId', 'fromDate', 'targetIndex', 'maxRpe', 'review'].includes(key))) throw invalid();
    requireId(follow.proposalId, 'proposalId'); requireId(follow.planVersionId, 'planVersionId');
    if (!validDate(follow.fromDate) || d.dueDate < follow.fromDate) throw invalid();
    if (follow.targetIndex !== undefined && (!Number.isSafeInteger(follow.targetIndex) || follow.targetIndex < 0 || follow.targetIndex > 99)) throw invalid();
    if (follow.maxRpe !== undefined && (typeof follow.maxRpe !== 'number' || !Number.isFinite(follow.maxRpe) || follow.maxRpe < 1 || follow.maxRpe > 10)) throw invalid();
    const refs = validateSourceRefs(d.sourceRefs, false, COACH_FOLLOWUP_LIMITS.refs), provenance = validateSourceRefs(d.provenance?.sourceRefs, false, COACH_FOLLOWUP_LIMITS.refs);
    const key = (ref: typeof refs[number]) => `${ref.kind}:${ref.id}:${ref.revision}`;
    const keys = new Set(refs.map(key)), provenanceKeys = new Set(provenance.map(key));
    if (d.provenance?.version !== 1 || keys.size !== refs.length || provenanceKeys.size !== provenance.length || keys.size !== provenanceKeys.size || [...keys].some(key => !provenanceKeys.has(key)) ||
        !refs.some(ref => ref.kind === 'proposals' && ref.id === follow.proposalId) || !refs.some(ref => ref.kind === 'plan_versions' && ref.id === follow.planVersionId)) throw invalid();
    if (follow.review !== undefined) {
        const review = follow.review;
        if (!review || typeof review !== 'object' || Array.isArray(review) || Object.keys(review).some(key => !['date', 'outcome', 'note', 'sourceRefs'].includes(key)) || !validDate(review.date) || review.date < follow.fromDate) throw invalid();
        choice(review, 'outcome', ['met', 'not_met', 'observing'], true); text(review, 'note', false, 20000);
        const evidence = validateSourceRefs(review.sourceRefs, false, COACH_FOLLOWUP_LIMITS.refs);
        if (evidence.some(ref => !keys.has(key(ref))) || (review.outcome === 'observing' ? d.status !== 'active' : d.status !== 'completed')) throw invalid();
    } else if (d.status !== 'active') throw invalid();
}
export function validateData(kind: Kind, raw: unknown): Payload {
    if (!KINDS.includes(kind))
        throw new DomainError('INVALID_KIND', '不支援的資料種類');
    if (!raw || Array.isArray(raw) || typeof raw !== 'object')
        throw new DomainError('INVALID_DATA', 'data 必須是物件');
    const payload = raw as Payload;
    const followUp = kind === 'goals' && payload.goalType === 'coach_followup';
    // Samsung's native upload batches allow 8 MiB. Keep the reported overnight
    // waveform intact instead of rejecting a single per-second series at 250 KB.
    const samsungSeries = kind === 'health' && payload.provider === 'samsung_health_data' && ['spo2','skin_temperature'].includes(payload.metric) && Array.isArray(payload.samples);
    validateJsonTree(raw, kind === 'analysis_runs' ? 2000000 : followUp ? COACH_FOLLOWUP_LIMITS.nodes : samsungSeries ? 600000 : 100000);
    let d = validateExtendedData(kind, structuredClone(raw) as Payload);
    validateTrainingMetadata(kind,d);
    if ((followUp ? new TextEncoder().encode(JSON.stringify(d)).length : JSON.stringify(d).length) > (kind === 'messages' ? Infinity : kind === 'analysis_runs' ? 20_000_000 : followUp ? COACH_FOLLOWUP_LIMITS.bytes : samsungSeries ? 8 * 1024 * 1024 : ['nutrition_records','meal_batches','meal_recognitions','recipes'].includes(kind) ? 2_000_000 : 250000))
        throw new DomainError('TOO_LARGE', '紀錄過大');
    for (const k of ['userId', 'user_id', 'revision', 'deletedAt', '__proto__', 'constructor', 'prototype'])
        if (Object.hasOwn(d, k))
            throw new DomainError('FORBIDDEN_FIELD', `不能指定 ${k}`);
    if (d.date != null && !validDate(d.date))
        throw new DomainError('INVALID_DATE', '日期格式不正確');
    for (const k of ['sessionId', 'blockId', 'exerciseId', 'planId', 'memoryId', 'conversationId'])
        if (d[k] != null)
            requireId(d[k], k);
    text(d, 'note', false, 20000);
    num(d, 'position', 0, 100000, true);
    switch (kind) {
        case 'activities':
            validateActivity(d);
            if (!validDate(d.date)) throw new DomainError('INVALID_DATE', '需要活動日期。');
            break;
        case 'technique_reviews':
            Object.assign(d, validateTechniqueReviewData(d));
            break;
        case 'preferences':
            if(d.key==='sleep_schedule') Object.assign(d,validateSleepSchedule(d));
            if(typeof d.key==='string'&&d.key.startsWith('sleep_plan:')) Object.assign(d,validateDatedSleepPlan(d));
            if (d.key === 'physiology_profile') validatePhysiologyProfile(d);
            if (d.key === 'training_autoregulation') Object.assign(d, validateTrainingAutoregulationPreference(d));
            if (d.key === 'athlete_profile') {
                choice(d, 'strengthMetric', ['estimated_1rm', 'max_weight']);
                choice(d, 'oneRmFormula', ['brzycki', 'epley']);
                choice(d, 'sexClass', ['men', 'women']);
                choice(d, 'equipment', ['classic', 'equipped']);
                if (d.exerciseIds != null) {
                    if (typeof d.exerciseIds !== 'object' || Array.isArray(d.exerciseIds))
                        throw new DomainError('INVALID_DATA', 'exerciseIds 必須是物件');
                    const selected = new Set<string>();
                    for (const lift of Object.keys(d.exerciseIds)) {
                        if (!['squat', 'bench', 'deadlift'].includes(lift))
                            throw new DomainError('INVALID_DATA', '無效的三項動作');
                        const id = d.exerciseIds[lift];
                        if (id == null || id === '') continue;
                        requireId(id, lift + 'ExerciseId');
                        if (selected.has(id.toLowerCase()))
                            throw new DomainError('INVALID_DATA', '三項需選擇不同動作');
                        selected.add(id.toLowerCase());
                    }
                }
            }
            if (d.key === 'coach_runtime') Object.assign(d, validateCoachRuntime(d));
            if (d.key === 'analysis_updates') Object.assign(d, validateAnalysisUpdates(d));
            if (d.key === 'body_questions') Object.assign(d, validateBodyQuestionPreferences(d));
            if (d.key === 'training_logging') { choice(d, 'effortMode', ['all', 'top_set']); choice(d, 'effortScale', ['RPE', 'RIR']); }
            if (d.key === 'proactive_coach') Object.assign(d, validateProactiveSettings(d));
            if (d.key === 'display') Object.assign(d, validateDisplayPreferences(d));
            if (d.key === 'health_sources') validateHealthSourcePolicy(d);
            if (d.key === 'health_display') { if (d.excludeWhoop != null && typeof d.excludeWhoop !== 'boolean') throw new DomainError('INVALID_BOOLEAN', '無效 excludeWhoop'); const sources=['samsung_health','galaxy_watch','whoop','health_connect','fitbit','manual']; choice(d,'main',sources,true); choice(d,'pulse',['main','auto',...sources],true); choice(d,'activity',['main','auto',...sources],true); }
            if (d.key === 'health_sync') Object.assign(d,validateHealthSync(d));
            break;
        case 'exercises':
            text(d, 'name', true, 160);
            if (d.movementPattern !== undefined && (typeof d.movementPattern !== 'string' || d.movementPattern.length > 100))
                throw new DomainError('INVALID_MOVEMENT_PATTERN', '動作模式需為 100 字以內的文字。');
            choice(d, 'trackingMode', TRACKING_MODES, true);
            choice(d, 'weightMode', WEIGHT_MODES, true);
            validateExerciseSettings(d);
            if (d.attachmentIds != null) {
                if (!Array.isArray(d.attachmentIds) || d.attachmentIds.length > 20 || new Set(d.attachmentIds).size !== d.attachmentIds.length) throw new DomainError('INVALID_ATTACHMENTS', '動作最多保留 20 張圖片。');
                for (const attachmentId of d.attachmentIds) requireId(attachmentId);
            }
            if (d.aliases && !Array.isArray(d.aliases))
                throw new DomainError('INVALID_ALIASES', 'aliases 必須是陣列');
            if (d.secondaryMuscles != null && (!Array.isArray(d.secondaryMuscles) || d.secondaryMuscles.some((value: unknown) => typeof value !== 'string')))
                throw new DomainError('INVALID_SECONDARY_MUSCLES', '次要部位需為文字清單。');
            break;
        case 'sessions':
            if(d.recoveryDecision!=null)validateWorkoutRecoveryDecision(d.recoveryDecision);
            if (!validDate(d.date))
                throw new DomainError('INVALID_DATE', '需要訓練日期');
            choice(d, 'status', ['active', 'completed', 'skipped'], true);
            text(d, 'name', false, 160);
            if (d.supersets !== undefined) validateSessionSupersets(d.supersets);
            for (const field of ['trainingBlockId', 'planVersionId']) if (d[field] != null) requireId(d[field], field);
            if (['scheduledEntryId', 'scheduledPlanId', 'scheduledDate', 'originalScheduledDate', 'originalScheduledPlanVersionId'].some(field => d[field] !== undefined)) {
                for (const field of ['scheduledEntryId', 'scheduledPlanId', 'originalScheduledPlanVersionId', 'planVersionId']) requireId(d[field], field);
                if (!validDate(d.scheduledDate) || !validDate(d.originalScheduledDate)) throw new DomainError('INVALID_PLAN_SCHEDULE', '請確認排程日期。');
            }
            break;
        case 'blocks':
            requireId(d.sessionId);
            requireId(d.exerciseId);
            text(d, 'nameSnapshot', true, 160);
            if (Object.hasOwn(d, 'performanceSnapshot') && d.performanceSnapshot !== null) {
                const snapshot = d.performanceSnapshot;
                if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot) ||
                    Object.keys(snapshot).some(key => !['trackingMode', 'weightMode', 'equipment', 'rom', 'romNote', 'variation', 'tempo', 'gear', 'pauseSeconds'].includes(key)))
                    throw new DomainError('INVALID_PERFORMANCE_SNAPSHOT', '動作記錄條件格式無效。');
                choice(snapshot, 'trackingMode', TRACKING_MODES, true);
                choice(snapshot, 'weightMode', WEIGHT_MODES, true);
                validateTrainingMetadata('blocks', snapshot);
            }
            if (Object.hasOwn(d, 'mediaSnapshot') && d.mediaSnapshot !== null) {
                const media = d.mediaSnapshot;
                if (!media || typeof media !== 'object' || Array.isArray(media) || Object.keys(media).some(key => !['name', 'equipment', 'aliases', 'catalogKey'].includes(key)) ||
                    typeof media.name !== 'string' || !media.name.trim() || media.name.length > 160 || typeof media.equipment !== 'string' ||
                    !Array.isArray(media.aliases) || media.aliases.some((alias: unknown) => typeof alias !== 'string') ||
                    Object.hasOwn(media, 'catalogKey') && typeof media.catalogKey !== 'string')
                    throw new DomainError('INVALID_MEDIA_SNAPSHOT', '動作圖片快照格式無效。');
            }
            break;
        case 'sets':
            if(d.recoveryAdjustment!=null)validateRecoveryAdjustment(d.recoveryAdjustment);
            validateTrainingPrescriptionMetadata(d);
            requireId(d.sessionId);
            requireId(d.blockId);
            requireId(d.exerciseId);
            num(d, 'weight', -5000, 5000);
            num(d, 'reps', 0, 100000, true);
            num(d, 'seconds', 0, 604800);
            num(d, 'meters', 0, 10000000);
            num(d, 'effort', 0, 10);
            choice(d, 'effortScale', ['RPE', 'RIR']);
            if (d.effort != null && !d.effortScale)
                throw new DomainError('EFFORT_SCALE', '需指定 RPE 或 RIR');
            if (d.effortScale === 'RPE' && d.effort != null && d.effort < 1)
                throw new DomainError('INVALID_RPE', 'RPE 範圍 1–10');
            choice(d, 'setKind', SET_KINDS, true);
            if (d.tags != null && (!Array.isArray(d.tags) || d.tags.length > 20 || d.tags.some((tag: unknown) => typeof tag !== 'string' || !tag.trim() || tag.length > 80)))
                throw new DomainError('INVALID_SET_TAGS', '組次標籤需為最多 20 個、各不超過 80 字的文字。');
            choice(d, 'status', ['completed', 'failed', 'partial', 'planned'], true);
            choice(d, 'side', ['both', 'left', 'right', 'alternating']);
            break;
        case 'health':
            validateGripMeasurement(d);
            text(d, 'metric', true, 100);
            text(d, 'unit', true, 40);
            num(d, 'value', -1000000, 100000000);
            if (d.value == null)
                throw new DomainError('REQUIRED', '缺少量測值');
            if (!validDate(d.date))
                throw new DomainError('INVALID_DATE', '需要量測日期');
            text(d, 'provider', true, 100);
            text(d, 'method', false, 100);
            text(d, 'measurementWindow', false, 200);
            text(d, 'measurementPoint', false, 200);
            text(d, 'point', false, 200);
            choice(d, 'side', ['both', 'left', 'right']);
            if (d.metric === 'hrv' && !d.method)
                d.method = 'unknown';
            break;
        case 'sleep':
            choice(d, 'userSleepType', ['main', 'nap']);
            text(d, 'startAt', true, 100);
            text(d, 'endAt', true, 100);
            if (!Number.isFinite(Date.parse(d.startAt)) || !Number.isFinite(Date.parse(d.endAt)) || Date.parse(d.endAt) <= Date.parse(d.startAt))
                throw new DomainError('INVALID_SLEEP', '睡眠結束必須晚於開始');
            if ((Date.parse(d.endAt) - Date.parse(d.startAt)) > 48 * 3600000)
                throw new DomainError('INVALID_SLEEP', '單次睡眠不可超過 48 小時');
            text(d, 'provider', true, 100);
            if(d.inBedStartAt||d.inBedEndAt){
                const a=Date.parse(d.inBedStartAt),b=Date.parse(d.inBedEndAt);
                if(!Number.isFinite(a)||!Number.isFinite(b)||a>Date.parse(d.startAt)||b<Date.parse(d.endAt)||b-a>48*3600000)
                    throw new DomainError('INVALID_SLEEP','在床時間需涵蓋整段睡眠，並在 48 小時以內');
            }
            break;
        case 'memories':
            text(d, 'content', true, 20000);
            choice(d, 'status', ['confirmed', 'inferred', 'inactive'], true);
            choice(d, 'datePrecision', ['day', 'month', 'year', 'approximate', 'unknown']);
            for (const key of ['validFrom', 'validTo']) {
                if (d[key] == null || d[key] === '') continue;
                text(d, key, false, 200);
                const value = d[key], precision = d.datePrecision || 'unknown';
                const year = /^\d{4}$/.test(value) && Number(value) >= 1;
                const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(value) && Number(value.slice(0, 4)) >= 1;
                if (['year', 'month', 'day'].includes(precision) && !(precision === 'year' ? year : precision === 'month' ? month : validDate(value)))
                    throw new DomainError('INVALID_MEMORY_DATE', '請依時間精度填寫年份、月份或日期。');
            }
            if (d.datePrecision !== 'approximate' && /^\d{4}(-\d{2}){0,2}$/.test(d.validFrom || '') && /^\d{4}(-\d{2}){0,2}$/.test(d.validTo || '')) {
                const lower = d.validFrom.length === 4 ? d.validFrom + '-01-01' : d.validFrom.length === 7 ? d.validFrom + '-01' : d.validFrom;
                const upper = d.validTo.length === 4 ? d.validTo + '-12-31' : d.validTo.length === 7 ? d.validTo + '-31' : d.validTo;
                if (lower > upper) throw new DomainError('INVALID_MEMORY_DATE', '適用結束需晚於或等於開始。');
            }
            break;
        case 'body_journal':
            if (!validDate(d.date))
                throw new DomainError('INVALID_DATE', '需要日期');
            num(d, 'fatigue', 0, 10);
            num(d, 'energy', 0, 10);
            num(d, 'stress', 0, 10);
            if (d.answers !== undefined) d.answers = validateBodyQuestionAnswers(d.answers);
            break;
        case 'plans':
            text(d, 'name', true, 160);
            if (d.schedule !== undefined) d.schedule = validatePlanSchedule(d.schedule);
            break;
        case 'plan_versions':
            requireId(d.planId);
            num(d, 'version', 1, 100000, true);
            if (d.version == null)
                throw new DomainError('REQUIRED', '缺少課表版本');
            if (!Array.isArray(d.targets) || d.targets.length > 100)
                throw new DomainError('INVALID_TARGETS', '課表需要最多 100 個動作目標');
            for (const t of d.targets) {
                if (!t || typeof t !== 'object' || Array.isArray(t))
                    throw new DomainError('INVALID_TARGETS', '目標格式無效');
                requireId(t.exerciseId);
                text(t, 'nameSnapshot', true, 160);
                num(t, 'setCount', 1, 100, true);
                if (t.setCount == null)
                    throw new DomainError('INVALID_TARGETS', '缺少組數');
                num(t, 'weight', -5000, 5000);
                num(t, 'reps', 0, 100000, true);
                num(t, 'seconds', 0, 604800);
                num(t, 'meters', 0, 10000000);
                choice(t, 'side', ['both', 'left', 'right', 'alternating']);
            }
            break;
        case 'training_blocks':
            if (d.experiment != null) validateTrainingExperiment(d.experiment);
            if (d.goalId != null) requireId(d.goalId, 'goalId');
            text(d, 'name', true, 160);
            if ((d.program == null || d.from !== undefined || d.to !== undefined)
                && (!validDate(d.from) || !validDate(d.to) || d.from > d.to))
                throw new DomainError('INVALID_RANGE', '週期日期範圍無效');
            break;
        case 'goals':
            text(d, 'name', true, 160);
            if (d.goalType === 'coach_followup' || d.followUp !== undefined) validateCoachFollowUp(d);
            if (d.goalType === 'powerlifting') {
                if (!validDate(d.targetDate) || d.date != null && d.date !== d.targetDate)
                    throw new DomainError('INVALID_DATE', '目標日期無效或不一致');
                choice(d, 'unit', ['kg'], true);
                choice(d, 'status', ['active', 'completed'], true);
                text(d, 'federation', false, 160);
                text(d, 'weightClass', false, 160);
                num(d, 'target', 0, 15000);
                num(d, 'totalTargetKg', 0, 15000);
                num(d, 'glTarget', 0, 1000);
                if (d.target != null && d.totalTargetKg != null && d.target !== d.totalTargetKg)
                    throw new DomainError('INVALID_NUMBER', '總重量目標不一致');
                const selected = new Set<string>();
                for (const lift of ['squat', 'bench', 'deadlift']) {
                    const mapping = lift + 'ExerciseId', target = lift + 'TargetKg';
                    num(d, target, 0, 5000);
                    if (d[mapping] != null) {
                        requireId(d[mapping], mapping);
                        const id = d[mapping].toLowerCase();
                        if (selected.has(id)) throw new DomainError('INVALID_DATA', '三項需選擇不同動作');
                        selected.add(id);
                    }
                    if (d[target] != null && d[mapping] == null)
                        throw new DomainError('REQUIRED', `缺少 ${mapping}`);
                }
            }
            break;
        case 'metrics':
            text(d, 'code', true, 100);
            text(d, 'label', true, 100);
            text(d, 'unit', true, 40);
            break;
    }
    if ((NUTRITION_KINDS as readonly string[]).includes(kind)) d = validateNutritionData(kind as any, d);
    if ((SUPPLEMENT_KINDS as readonly string[]).includes(kind)) d = validateSupplementData(kind as any, d);
    return d;
}
export function validateOp(op: Operation): Operation {
    if (!op || typeof op !== 'object')
        throw new DomainError('INVALID_OPERATION', '操作無效');
    requireId(op.opId, 'opId');
    requireId(op.entityId, 'entityId');
    requireId(op.deviceId, 'deviceId');
    if (!KINDS.includes(op.kind) || !['put', 'delete', 'restore'].includes(op.action) || op.action === 'restore' && !['memories', 'sets'].includes(op.kind))
        throw new DomainError('INVALID_OPERATION', '操作類型無效');
    if (op.schemaVersion !== 1)
        throw new DomainError('SCHEMA_VERSION', '請更新應用程式', 409);
    if ((op.groupId === undefined) !== (op.groupSize === undefined)) throw new DomainError('INVALID_GROUP', '批次操作不完整。');
    if (op.groupId !== undefined) { requireId(op.groupId, 'groupId'); if (!Number.isInteger(op.groupSize) || op.groupSize! < 1 || op.groupSize! > 500) throw new DomainError('INVALID_GROUP', '批次操作大小無效。'); }
    if (!Number.isInteger(op.baseRevision) || op.baseRevision < 0)
        throw new DomainError('INVALID_REVISION', '版本無效');
    if (op.privacyRevision !== undefined && (!Number.isSafeInteger(op.privacyRevision) || op.privacyRevision < 0))
        throw new DomainError('INVALID_REVISION', '版本無效');
    if (op.privacyEpoch !== undefined && (!Number.isSafeInteger(op.privacyEpoch) || op.privacyEpoch < 0))
        throw new DomainError('INVALID_REVISION', '版本無效');
    return { ...op, data: op.action === 'delete' ? {} : validateData(op.kind, op.data) };
}
