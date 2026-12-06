import { draftPlanTargetProperties, draftSetSchema } from './coach-draft-prescription.ts';
import { SYNC_BODY_LIMIT } from '../../../packages/sync/limits.ts';
import { HEALTH_RECORD_TYPES } from './health-reconciliation.ts';
import Ajv from 'ajv';
import { DomainError, KINDS } from '../../../packages/domain/types.ts';
import { validDate } from '../../../packages/domain/validate.ts';
import { COACH_REASONING } from '../../../packages/domain/coach-settings.ts';

export type ApiSchema = Record<string, any>;
export interface ApiContract {
    body: ApiSchema;
    query: ApiSchema;
    params: ApiSchema;
    success: Record<string, ApiSchema>;
    bodyRequired: boolean;
    maxBodyBytes: number;
}
export const API_BODY_LIMIT = SYNC_BODY_LIMIT;
export const RESTORE_BODY_LIMIT = 128 * 1024 * 1024;
export const PAYLOAD_TOO_LARGE = Object.freeze({ error: 'REQUEST_TOO_LARGE', message: '傳送資料超過大小上限。' });
export const apiBodyLimit = (method: string, path: string) => method === 'POST' && /^\/v1\/media\/[^/]+\/edit$/.test(path) ? 4096 : method === 'POST' && path === '/v1/exports/restore' ? RESTORE_BODY_LIMIT : method === 'POST' && path === '/v1/imports/nutrition/file' ? 12 * 1024 * 1024 : API_BODY_LIMIT;
const string = (maxLength: number, minLength = 0): ApiSchema => ({ type: 'string', minLength, maxLength });
const integer = (minimum = 0, maximum = Number.MAX_SAFE_INTEGER): ApiSchema => ({ type: 'integer', minimum, maximum });
const choice = (...values: string[]): ApiSchema => ({ type: 'string', enum: values });
const object = (properties: Record<string, ApiSchema> = {}, required: string[] = [], additionalProperties: boolean | ApiSchema = false): ApiSchema => ({ type: 'object', properties, required, additionalProperties });
const array = (items: ApiSchema, maxItems: number): ApiSchema => ({ type: 'array', items, maxItems });
const uuid: ApiSchema = { type: 'string', format: 'uuid', maxLength: 36 };
const date: ApiSchema = { type: 'string', format: 'date', maxLength: 10 };
const timestamp: ApiSchema = { type: 'string', format: 'date-time', maxLength: 100 };
const nullable = (schema: ApiSchema): ApiSchema => ({ anyOf: [schema, { type: 'null' }] });
const bool: ApiSchema = { type: 'boolean' };
const payload = object({}, [], true);
const cursor = string(16384, 1);
const requestId = string(200, 1);
const paging = { limit: integer(1, 500), offset: integer(0, 1000000000) };
const range = { from: date, to: date };
const categories = array(choice('training', 'health', 'sleep', 'memory', 'analysis', 'nutrition', 'supplements', 'media', 'coach'), 9);

export const PageCoachContextSchema = object({ kind: choice('session', 'analysis'), id: uuid }, ['kind', 'id']);
const coachRuntimeSchema = object({ provider: choice('codex', 'openai', 'router', 'antigravity'), model: string(256), reasoningEffort: choice(...COACH_REASONING), apiSpeed: choice('standard', 'fast'), fallbackProvider: choice('codex', 'openai'), geminiModel: string(128, 1), geminiReasoningEffort: choice(...COACH_REASONING) }, ['model', 'reasoningEffort']);
export const ContextRulesSchema = object({ ...range, page: PageCoachContextSchema, excludeCategories: categories, excludeMetrics: array(string(100, 1), 100), source: string(100, 1), pageHint: payload });
export const OperationSchema: ApiSchema = {
    ...object({ opId: uuid, deviceId: uuid, entityId: uuid, kind: choice(...KINDS), baseRevision: integer(), privacyRevision: integer(), privacyEpoch: integer(), groupId: uuid, groupSize: integer(1, 500), schemaVersion: integer(1), action: choice('put', 'delete', 'restore'), data: payload }, ['opId', 'deviceId', 'entityId', 'kind', 'baseRevision', 'schemaVersion', 'action']),
    allOf: [{ if: { properties: { action: { enum: ['put', 'restore'] } } }, then: { required: ['data'] } }, { if: { properties: { action: { const: 'restore' } } }, then: { properties: { kind: { enum: ['memories', 'sets'] } } } }],
};
export const RecordRowSchema = object({ id: uuid, kind: choice(...KINDS), userId: uuid, revision: integer(1), createdAt: timestamp, updatedAt: timestamp, deletedAt: nullable(timestamp), data: payload }, ['id', 'kind', 'revision', 'createdAt', 'updatedAt', 'data'], true);
const sha256: ApiSchema = { type: 'string', pattern: '^[a-f0-9]{64}$' };
export const AnalysisSourceManifestSchema = object({ schemaVersion: { const: 1 }, storage: { const: 'paged' }, count: integer(), sha256, counts: object({ exercises: integer(), sessions: integer(), sets: integer() }), dateCount: integer(), datesSha256: sha256 }, ['schemaVersion', 'storage', 'count', 'sha256', 'counts', 'dateCount', 'datesSha256']);
const analysisSourceFields = { kind: choice('exercises', 'sessions', 'sets'), id: uuid, revision: integer(1), date: nullable(date), source: nullable(string(2000)), snapshot: object({}, [], nullable(string(2000))) };
const analysisSnapshotSchemas = {
    exercises: object({ family: nullable(string(2000)), movementPattern: nullable(string(2000)) }, ['family', 'movementPattern']),
    sessions: object({ date: nullable(date) }, ['date']),
    sets: object({ sessionId: uuid, exerciseId: uuid, status: nullable(string(2000)), setKind: nullable(string(2000)) }, ['sessionId', 'exerciseId', 'status', 'setKind']),
};
export const AnalysisSourceSchema: ApiSchema = {
    ...object(analysisSourceFields, Object.keys(analysisSourceFields)),
    allOf: Object.entries(analysisSnapshotSchemas).map(([kind, snapshot]) => ({ if: { properties: { kind: { const: kind } } }, then: { properties: { snapshot } } })),
};
const resolvedAnalysisSourceFields = { kind: analysisSourceFields.kind, id: uuid, revision: integer(1), status: choice('available', 'stale', 'unavailable'), currentRevision: integer(1), label: { type: 'string' }, href: { type: 'string' }, calculationSnapshot: AnalysisSourceSchema };
export const AnalysisSourcePageSchema = object({ runId: uuid, runRevision: integer(1), records: array(object(resolvedAnalysisSourceFields, ['kind', 'id', 'revision', 'status']), 100), total: integer(), nextCursor: nullable(string(4096, 1)), sourceManifest: AnalysisSourceManifestSchema, dataRevision: integer(), privacyEpoch: integer(), memoryEpoch: integer() }, ['runId', 'runRevision', 'records', 'total', 'nextCursor', 'sourceManifest', 'dataRevision', 'privacyEpoch', 'memoryEpoch']);
export const AnalysisSourceStreamFrameSchema: ApiSchema = { oneOf: [
    object({ type: { const: 'header' }, format: { const: 'training-atlas-analysis-sources' }, schemaVersion: { const: 1 }, runId: uuid, manifest: AnalysisSourceManifestSchema, revision: integer(1), dataRevision: integer(), memoryEpoch: integer(), privacyEpoch: integer() }, ['type', 'format', 'schemaVersion', 'runId', 'manifest', 'revision', 'dataRevision', 'memoryEpoch', 'privacyEpoch']),
    object({ type: { const: 'source' }, index: integer(), ...resolvedAnalysisSourceFields }, ['type', 'index', 'kind', 'id', 'revision', 'status']),
    object({ type: { const: 'complete' }, count: integer(), sha256: { ...sha256, description: '既有下載格式的 source 行 SHA-256，保留供已安裝客戶端讀取。' }, sourceManifest: AnalysisSourceManifestSchema }, ['type', 'count', 'sha256', 'sourceManifest']),
] };
export const AnalysisSourceBackupFrameSchema: ApiSchema = { oneOf: [
    object({ type: { const: 'analysis_sources' }, value: object({ rows: { ...array({ ...AnalysisSourceSchema, properties: { ...AnalysisSourceSchema.properties, runId: uuid, index: integer() }, required: [...AnalysisSourceSchema.required, 'runId', 'index'] }, 1000), minItems: 1 } }, ['rows']) }, ['type', 'value']),
    object({ type: { const: 'analysis_source_dates' }, value: object({ rows: { ...array(object({ runId: uuid, exerciseId: uuid, date }, ['runId', 'exerciseId', 'date']), 1000), minItems: 1 } }, ['rows']) }, ['type', 'value']),
] };
const backupPayload = object({
    records: array(RecordRowSchema, 1000000),
    analysisSources: array(AnalysisSourceBackupFrameSchema, 1000000),
    sourceRecords: array(object({ provider: string(100, 1), account_id: string(500, 1), external_id: string(500, 1), raw: {}, record_ids: payload, updated_at: nullable(timestamp), deleted_at: nullable(timestamp) }, ['provider', 'account_id', 'external_id', 'raw', 'record_ids'], true), 1000000),
    importBatches: array(object({ id: uuid, file_hash: string(128, 1), filename: string(255, 1), raw_text: string(10000000), preview: payload, created_at: timestamp, status: string(30) }, ['id', 'file_hash', 'filename', 'raw_text', 'preview', 'created_at'], true), 100000),
    importRows: array(object({ batch_id: uuid, row_number: integer(1), fingerprint: string(128, 1), raw: array({}, 100), set_id: nullable(uuid) }, ['batch_id', 'row_number', 'fingerprint', 'raw'], true), 1000000),
}, ['records'], true);
export const BackupSchema = object({ format: { const: 'training-atlas-backup' }, schemaVersion: { const: 1 }, exportedAt: timestamp, checksum: { type: 'string', pattern: '^[a-f0-9]{64}$' }, payload: backupPayload, excluded: array(string(100), 100) }, ['format', 'schemaVersion', 'checksum', 'payload'], true);
export const ErrorSchema = object({ error: string(100, 1), message: string(2000) }, ['error'], true);
const analysisParameters = object({ ...range, compareFrom: date, compareTo: date, exerciseId: uuid, metric: string(100, 1), source: string(100, 1), family: string(160), reps: integer(1, 100000), rpeMin: { type: 'number', minimum: 0, maximum: 10 }, rpeMax: { type: 'number', minimum: 0, maximum: 10 }, minSamples: integer(1, 1000000), weekStartsOn: integer(0, 6), movingAverageDays: integer(1, 365), baselineSamples: integer(1, 365), minCoverage: { type: 'number', minimum: 0, maximum: 1 }, movementPattern: string(100), _access: object({ excludedCategories: categories, excludedMetrics: array(string(100, 1), 100), source: nullable(string(100)), from: nullable(date), to: nullable(date) }) }, [], true);
const workerIdentity = { userId: uuid, id: uuid, attempt: integer(1, 3) };
const schemas = new Map<string, ApiContract>();
function add(method: string, path: string, body = object(), query = object(), success: Record<string, ApiSchema> = { '200': payload }) {
    const params = Object.fromEntries([...path.matchAll(/:([A-Za-z][A-Za-z0-9]*)/g)].map(([, key]) => [key, key === 'kind' ? choice(...KINDS) : key === 'provider' ? choice('whoop', 'health_connect', 'galaxy_watch') : key === 'requestId' ? requestId : key === 'sha256' ? {type:'string',pattern:'^[a-f0-9]{64}$',maxLength:64} : uuid]));
    schemas.set(method + ' ' + path, { body, query, params: object(params, Object.keys(params)), success, bodyRequired: !!body.required?.length, maxBodyBytes: apiBodyLimit(method, path) });
}
for (const path of ['/v1/config', '/v1/healthz', '/v1/auth/session', '/v1/exports', '/v1/coach/observations', '/v1/coach/notifications']) add('GET', path);
for (const path of ['/v1/auth/nonce', '/v1/auth/logout', '/v1/connections/health_connect/enable', '/v1/connections/samsung_health_data/enable', '/v1/jobs/:id/cancel', '/v1/proposals/:id/apply', '/v1/proposals/:id/undo', '/v1/coach/observations/:id/read', '/_worker/take']) add('POST', path);
for (const path of ['/v1/devices', '/v1/sync/conflicts', '/v1/analysis/workflows', '/v1/connections']) add('GET', path, object(), object(), { '200': array(payload, 1000000) });
add('POST', '/v1/auth/google', object({ credential: string(20000, 1), challenge: uuid, deviceId: uuid, platform: choice('web', 'android'), timezone: string(100, 1) }, ['credential', 'challenge', 'deviceId']));
add('POST', '/v1/auth/developer', object({ secret: string(512, 1), name: string(100, 1), deviceId: uuid, platform: choice('web', 'android'), timezone: string(100, 1) }, ['secret', 'name', 'deviceId']));
add('POST', '/v1/account/delete', object({ confirm: { const: 'DELETE' } }, ['confirm']));
add('POST', '/v1/account/status', object({ userId: uuid, cleanupToken: string(200, 20) }, ['userId', 'cleanupToken']));
add('DELETE', '/v1/devices/:id');
add('GET', '/v1/sync/snapshot', object(), object({ page: cursor, paged: { const: '1' }, limit: integer(1, 500) }));
add('GET', '/v1/sync/pull', object(), object({ cursor }));
add('POST', '/v1/sync/status', object({ cursor, pending: integer(0, 1000000), blocked: integer(0, 1000000), conflicts: integer(0, 1000000), complete: bool }, ['cursor', 'pending', 'blocked', 'conflicts', 'complete']));
add('GET', '/v1/operations/status');
add('POST', '/v1/sync/push', object({ operations: array(OperationSchema, 500), cursor }, ['operations']));
add('POST', '/v1/sync/conflicts/:id/resolve', object({ choice: choice('client', 'server', 'identical') }, ['choice']));
add('GET', '/v1/records/:kind', object(), object(paging), { '200': array(RecordRowSchema, 500) });
add('GET', '/v1/records/:kind/:id', object(), object(), { '200': RecordRowSchema });
const recordWrite = { ...OperationSchema, properties: { ...OperationSchema.properties }, required: OperationSchema.required.filter((key: string) => !['kind', 'deviceId'].includes(key)) };
add('POST', '/v1/records/:kind', recordWrite);
const exerciseContext = object({ trackingMode: string(40, 1), weightMode: string(40, 1) }, ['trackingMode', 'weightMode']);
add('POST', '/v1/exercises/cover/generate', object({ name: string(160,1), equipment: string(100) }, ['name']), object(), { '200': object({ mimeType: { const: 'image/webp' }, base64: string(8*1024*1024,1), model: string(100,1), animation: object({ mimeType: { const: 'image/gif' }, base64: string(12*1024*1024,1), frameCount: integer(2,16) }, ['mimeType','base64','frameCount']) }, ['mimeType','base64','model','animation']) });
add('POST', '/v1/blocks/:id/change-exercise', object({ revision: integer(1), exerciseId: uuid, exerciseRevision: integer(1), confirmedContextChange: bool }, ['revision', 'exerciseId']), object(), { '200': object({ confirmationRequired: bool, previousContext: exerciseContext, nextContext: exerciseContext, block: RecordRowSchema, sets: array(RecordRowSchema, 1000000), session: RecordRowSchema }, ['confirmationRequired', 'previousContext', 'nextContext']) });
add('GET','/v1/backups');
add('POST','/v1/backups',object({requestId:uuid,mode:choice('full','incremental'),reuseUnchanged:bool},['requestId']));
add('GET','/v1/backups/settings');
add('PUT','/v1/backups/settings',object({schemaVersion:{const:1},enabled:bool,frequency:choice('daily','weekly'),weekday:integer(0,6),localTime:{type:'string',pattern:'^(?:[01]\\d|2[0-3]):[0-5]\\d$'},timezone:string(100,1),mode:choice('full','incremental'),keepCount:integer(1,365),keepDays:integer(1,3650)},['schemaVersion','enabled','frequency','weekday','localTime','timezone','mode','keepCount','keepDays']));
add('POST','/v1/backups/restore',object({requestId:uuid,manifest:payload},['requestId','manifest']));
add('GET','/v1/backups/restore/:requestId');
add('PUT','/v1/backups/restore/:requestId/chunks/:sha256',object({base64:string(1398104,1)},['base64']));
add('POST','/v1/backups/restore/:requestId/complete');
add('GET','/v1/backups/:id');
add('POST','/v1/backups/:id/cancel');
add('GET','/v1/backups/:id/file');
add('GET', '/v1/reminders/supplements/templates');
add('GET', '/v1/nutrition/foods/search', object(), object({ query: string(160,1), source: choice('all','private','usda','tfda','barcode') }, ['query']));
add('GET','/v1/nutrition/references',object(),object({region:string(100),version:string(100),ageYears:{type:'number',minimum:0,maximum:150},lifeStage:choice('adult','child','pregnancy','lactation'),sexCategory:choice('female','male'),pregnancy:choice('true','false'),lactation:choice('true','false')}));
add('POST','/v1/nutrition/recognize',{
    ...object({requestId,attachmentIds:{...array(uuid,5),minItems:1,uniqueItems:true},text:string(20000),mode:choice('meal','label'),targetRecordId:uuid,targetRecordRevision:integer(1),supersedesRecognitionId:uuid,references:object({container:string(500),diameterCm:string(40),heightCm:string(40),volumeMl:string(40),views:array(string(500),5)})},['requestId','attachmentIds']),
    allOf:[
        {if:{required:['targetRecordId']},then:{required:['targetRecordRevision'],properties:{mode:{const:'meal'}}}},
        {if:{required:['targetRecordRevision']},then:{required:['targetRecordId']}},
        {if:{required:['supersedesRecognitionId']},then:{required:['targetRecordId','targetRecordRevision']}},
    ],
},object(),{'202':payload});
add('GET','/v1/nutrition/recognitions/:id');
add('POST','/v1/coach/regenerate',object({conversationId:uuid,userMessageId:uuid,requestId,context:ContextRulesSchema,cursor,deepThink:bool,message:string(20000,1)},['conversationId','userMessageId','requestId']),object(),{'202':payload});
add('GET','/v1/memories/:id/forget-preview');
add('GET', '/v1/coach/providers');
const codexModels = array(object({ id: string(256, 1), label: string(256, 1), reasoning: array(choice(...COACH_REASONING), COACH_REASONING.length), defaultReasoning: choice(...COACH_REASONING) }, ['id', 'label', 'reasoning', 'defaultReasoning']), 1000);
add('GET', '/v1/coach/providers/codex/models', object(), object(), { '200': object({ models: codexModels }, ['models']) });
const antigravityCatalog = object({ models: codexModels, selectedModel: string(256, 1) }, ['models', 'selectedModel']);
add('GET', '/v1/coach/providers/antigravity/models', object(), object({ model: string(256) }), { '200': antigravityCatalog });
add('POST', '/_worker/antigravity-models', object({ requestId: uuid, catalog: nullable(antigravityCatalog), error: choice('login_required', 'unavailable') }, ['requestId', 'catalog']));
add('GET', '/v1/coach/providers/gemini/models', object(), object(), { '200': object({ models: array(object({ id: string(256, 1) }, ['id']), 100000) }, ['models']) });
add('POST', '/v1/coach/providers/gemini/models', object({ apiKey: string(1024, 1) }, ['apiKey']), object(), { '200': object({ models: array(object({ id: string(256, 1) }, ['id']), 100000) }, ['models']) });
add('PUT', '/v1/coach/providers/gemini', object({ apiKey: string(1024, 1) }, ['apiKey']));
add('DELETE', '/v1/coach/providers/gemini');
add('GET', '/v1/coach/providers/openai/models', object(), object(), { '200': object({ models: array(object({ id: string(256, 1) }, ['id']), 100000) }, ['models']) });
add('PUT', '/v1/coach/providers/openai', object({ apiKey: string(1024, 1) }, ['apiKey']));
add('DELETE', '/v1/coach/providers/openai');
add('POST', '/_worker/provider-credential', object({ capability: string(16384, 20) }, ['capability']));
add('POST', '/_worker/codex-models', object({ requestId: uuid, models: nullable(codexModels) }, ['requestId', 'models']));
add('POST','/_worker/images',object({capability:string(16384,20)},['capability']));
add('GET', '/v1/media/:id/thumbnail');
add('GET', '/v1/media/:id/status');
add('GET', '/v1/media/:id/video-info');
add('POST', '/v1/media/:id/edit', object({
    segments: { ...array(object({ startSeconds: { type: 'number', minimum: 0, maximum: 86400 }, endSeconds: { type: 'number', minimum: 0, maximum: 86400 } }, ['startSeconds', 'endSeconds']), 12), minItems: 1 },
    adjustments: object({
        rotation: { type: 'integer', enum: [0, 90, 180, 270] }, mirror: { type: 'boolean' }, cropRatio: choice('original', '1:1', '4:5', '9:16', '16:9', '4:3', '3:4'),
        cropCenterX: { type: 'number', minimum: 0, maximum: 1 }, cropCenterY: { type: 'number', minimum: 0, maximum: 1 },
        brightness: { type: 'number', minimum: -0.5, maximum: 0.5 }, contrast: { type: 'number', minimum: 0.5, maximum: 1.5 },
        speed: { type: 'number', minimum: 0.25, maximum: 2 }, volume: { type: 'number', minimum: 0, maximum: 1 }, muted: { type: 'boolean' },
    }),
}, ['segments']));
add('GET', '/v1/media/:id/playback');
add('GET', '/v1/media/:id/play', object(), object({ token: string(4096, 1) }, ['token']));
add('POST', '/v1/media/:id/chunk', object({ index: integer(0, 2047), base64: string(1398104, 1), sha256: { type: 'string', pattern: '^[a-f0-9]{64}$' } }, ['index', 'base64', 'sha256']));
add('POST', '/v1/media/:id/complete');
add('GET', '/v1/media/:id/file');
add('GET', '/v1/health/records', object(), object({ ...paging, ...range, kind: choice('health', 'sleep'), mode: choice('preferred', 'separate'), metric: string(100, 1), source: string(100, 1) }));
add('GET', '/v1/reader', object(), object(range));
add('POST', '/v1/imports/preview', object({ text: string(10000000), filename: string(255, 1), options: object({ source: choice('repcount', 'custom'), mapping: object(Object.fromEntries(['date', 'exercise', 'weight', 'reps', 'seconds', 'meters', 'sessionName', 'note', 'rpe'].map(field => [field, string(1000, 1)]))), weightUnit: choice('kg', 'lb'), distanceUnit: choice('m', 'km', 'mi'), dateOrder: choice('dmy', 'mdy') }) }, ['text']));
const healthImportFields = ['date', 'metric', 'value', 'unit', 'provider', 'timezone', 'method', 'side', 'measurementPoint', 'measurementWindow', 'note', 'measuredAt', 'startAt', 'endAt', 'nap', 'quality', 'startOccurrence', 'endOccurrence', 'energy', 'fatigue', 'stress', 'discomfort'];
const healthImportOptions = object({
    kind: choice('health', 'sleep', 'body_journal','activities'),
    preset:choice('whoop'),
    mapping: object(Object.fromEntries(healthImportFields.map(field => [field, string(1000, 1)]))),
    defaults: object({ metric: string(100, 1), unit: string(40, 1), provider: string(100, 1), timezone: string(100, 1), method: string(100, 1) }),
    questionColumns: array(object({ column: string(1000, 1), questionId: uuid }, ['column', 'questionId']), 100),
}, ['kind', 'mapping']);
add('POST', '/v1/imports/nutrition/file', object({ name: string(160, 1), base64: string(11184812, 1) }, ['name', 'base64']));
add('POST', '/v1/imports/health/preview', object({ text: string(10000000), filename: string(255, 1), options: healthImportOptions }, ['text', 'options']));
add('POST', '/v1/imports/health/:id/commit', object({ skipInvalid: bool, duplicateAction: choice('skip', 'add'), createMetrics: array(object({ code: string(100, 1), label: string(100, 1), unit: string(40, 1) }, ['code', 'label', 'unit']), 100) }));
add('POST', '/v1/imports/:id/commit', object({ acceptWarnings: bool, skipInvalid: bool, reviewAction: choice('add_as_new', 'skip') }));
add('POST', '/v1/exports/restore', BackupSchema);
add('POST', '/v1/exports', object({ requestId }, ['requestId']), object(), { '202': payload });
add('GET', '/v1/exports/jobs');
add('GET', '/v1/exports/:id');
add('GET', '/v1/exports/:id/file', object(), object(), { '200': BackupSchema });
add('POST', '/v1/exports/:id/cancel');
add('POST', '/v1/exports/:id/retry', object({ requestId }, ['requestId']), object(), { '202': payload });
add('POST', '/v1/memories/:id/undo', object({ versionId: uuid }, ['versionId']));
add('DELETE', '/v1/memories/:id/permanent', object({ confirm: { const: 'FORGET' } }, ['confirm']));
const forecastTarget = object({ reps: integer(1, 10), rpe: { type: 'number', minimum: 7, maximum: 10 }, plannedWeightKg: nullable({ type: 'number', exclusiveMinimum: 0, maximum: 5000 }), unit: choice('kg', 'lb'), increment: { type: 'number', minimum: .01, maximum: 25 }, setId: nullable(uuid), position: integer(0, 10000), setKind: choice('work', 'test') }, ['reps', 'rpe', 'plannedWeightKg', 'unit', 'increment', 'setId', 'position', 'setKind']);
const forecastContext = object({ side: choice('both', 'left', 'right', 'alternating'), equipment: string(200), variation: string(200), rom: choice('full', 'partial', 'unknown'), romNote: string(2000), tempo: string(200), pauseSeconds: { type: 'number', minimum: 0, maximum: 120 }, gear: array(string(80), 20) });
add('POST', '/v1/training/forecasts', object({ id: uuid, sessionId: uuid, blockId: uuid, timing: choice('before_target', 'retrospective'), target: forecastTarget, context: forecastContext }, ['id', 'sessionId', 'blockId', 'timing', 'target']), object(), { '200': RecordRowSchema });
add('GET', '/v1/training/forecasts', object(), object({ exerciseId: uuid, sessionId: uuid, limit: integer(1, 50), offset: integer(0, 1000000) }));
add('POST', '/v1/analysis/runs', object({ workflow: { type: 'string', pattern: '^(A(0[1-9]|1[0-2])|N01|S01|F01|C01)$' }, parameters: analysisParameters, requestId, cursor }, ['workflow']), object(), { '202': payload });
add('GET', '/v1/analysis/runs/:id/sources', object(), object({ cursor: string(4096), limit: integer(1, 100), ...range }), { '200': AnalysisSourcePageSchema });
add('GET', '/v1/analysis/runs/:id/sources/file', object(), object());
add('GET', '/v1/analysis/updates/status');
add('GET', '/v1/analysis/dashboard');
add('POST', '/v1/analysis/resolve', object({ workflow: { type: 'string', pattern: '^(A(0[1-9]|1[0-2])|N01|S01|F01|C01)$' }, parameters: analysisParameters, cursor, retry: bool }, ['workflow', 'parameters', 'cursor']));
add('GET', '/v1/analysis/requests/:requestId');
add('POST', '/v1/analysis/requests/:requestId/cancel');
add('GET', '/v1/jobs/:id');
const revisedPlanTarget = object(draftPlanTargetProperties, ['setCount']);
add('POST', '/v1/proposals/:id/revise', { oneOf: [
    object({ revision: integer(1), name: string(160, 1), startDate: date, note: string(20000), progression: string(20000), fatigue: string(20000), missedSession: string(20000) }, ['revision', 'name', 'startDate']),
    object({ revision: integer(1), name: string(160, 1), note: string(20000), restSeconds: integer(0, 3600), targets: { ...array(revisedPlanTarget, 100), minItems: 1 } }, ['revision', 'name', 'targets']),
    object({ revision: integer(1), name: string(160, 1), date, note: string(20000), blocks: { ...array(object({ note: string(20000), sets: { ...array(draftSetSchema, 100), minItems: 1 } }, ['sets']), 50), minItems: 1 } }, ['revision', 'name', 'date', 'blocks']),
] }, object(), { '200': RecordRowSchema });
const whoopSetup = object({ clientId: string(500), secretConfigured: bool, redirectUri: string(2000), scopes: array(string(100, 1), 20), configured: bool, source: choice('personal', 'server', 'none') }, ['clientId', 'secretConfigured', 'redirectUri', 'scopes', 'configured', 'source']);
add('GET', '/v1/connections/whoop/setup', object(), object(), { '200': whoopSetup });
add('PUT', '/v1/connections/whoop/setup', object({ clientId: string(500, 1), clientSecret: string(2000, 1) }, ['clientId', 'clientSecret']), object(), { '200': whoopSetup });
add('POST', '/v1/connections/whoop/connect', object({ platform: choice('web', 'android') }));
add('GET', '/v1/connections/whoop/callback', object(), object({ state: string(16384, 1), code: string(4096, 1), error: string(500, 1), error_description: string(2000), error_uri: string(2000), scope: string(4000), iss: string(2000) }, [], string(4000)), { '302': { type: 'string' } });
add('POST', '/v1/connections/whoop/sync', object({ full: bool, requestId }), object(), { '202': payload });
add('POST', '/v1/connections/:provider/disconnect', object({ deleteCopy: bool }));
const normalized = object({ kind: choice('health', 'sleep'), externalKey: string(1000, 1), data: payload }, ['kind', 'externalKey', 'data']);
const ingestItem = { ...object({ externalId: string(300, 1), deleted: bool, raw: payload, normalized: array(normalized, 100), updatedAt: nullable(timestamp) }, ['externalId']), if: { properties: { deleted: { const: true } }, required: ['deleted'] }, else: { required: ['raw', 'normalized'] } };
const watchRange = { from: timestamp, to: timestamp, watchId: uuid };
const watchSample = object({ source: choice('samsung', 'android', 'system'), tracker: string(200, 1),
    timestamp_ms: integer(0, 253402300799999), received_ms: integer(0, 253402300799999), values: payload,
    watch_id: uuid, session_id: uuid, mode: string(100, 1), timestamp_quality: string(100, 1),
    timestamp_ns: { anyOf: [integer(), { type: 'string', pattern: '^[0-9]{1,19}$', maxLength: 19 }] } },
    ['source', 'tracker', 'timestamp_ms', 'received_ms', 'values']);
add('POST', '/v1/connections/galaxy_watch/enable', object({ watchId: uuid }, ['watchId']));
add('POST', '/v1/health/samsung-data/ingest', object({records:array(payload,100),reconcile:object({from:string(100,1),to:string(100,1),sleepUids:array(string(200,1),5000)},['from','to','sleepUids']),sync:object({id:string(80,1),phase:choice('started','uploading','completed','failed','cancelled'),from:timestamp,to:timestamp,error:string(400),permissions:object({sleep:bool,spo2:bool,skin_temperature:bool,steps:bool,activity:bool,heart_rate:bool,body_composition:bool,energy_score:bool})},['id','phase','from','to'])},['records']));
add('GET', '/v1/health/galaxy-watch/chunks', object(), object({ ...watchRange, ...paging }));
add('GET', '/v1/health/galaxy-watch/chunks/:id', object(), object({ account: string(300, 1), from: timestamp, to: timestamp }, ['account']));
add('GET', '/v1/health/galaxy-watch/signals', object(), object({...watchRange,tracker:string(300),field:string(200),research:choice('1')},['from','to']));
add('GET', '/v1/health/galaxy-watch/windows', object(), object({ ...watchRange, ...paging }));
add('GET', '/v1/health/galaxy-watch/export', object(), object({ ...watchRange, ownerUserId:uuid, format: choice('ndjson', 'csv') }));
add('POST', '/v1/health/galaxy-watch/ingest', object({ watchId: uuid, ownerUserId: uuid, chunkId: uuid,
    timezone: string(100, 1), samples: { ...array(watchSample, 40000), minItems: 1 }, samplesEncoding:{const:'deflate-raw-v1'}, samplesDeflate:string(20000000,1) }, ['watchId', 'ownerUserId', 'chunkId', 'timezone']),
    object(), { '200': object({ watchId: uuid, ownerUserId: uuid, chunkId: uuid, duplicate: bool, discarded:bool }, ['watchId', 'ownerUserId', 'chunkId', 'duplicate']) });
add('POST', '/v1/health/ingest', object({ provider: { const: 'health_connect' }, records: array(ingestItem, 500) }, ['provider', 'records']));
add('POST','/v1/health/reconcile/start',object({requestId:uuid,recordType:choice(...HEALTH_RECORD_TYPES),from:timestamp,to:timestamp,historyAccess:choice('full','limited')},['requestId','recordType','from','to','historyAccess']));
add('POST','/v1/health/reconcile/:id/page',object({index:integer(0,9999),records:array(ingestItem,100),last:bool},['index','records','last']));
add('POST','/v1/health/reconcile/:id/complete');
add('POST','/v1/health/reconcile/:id/abort');
add('POST', '/v1/webhooks/whoop', object({ trace_id: string(500, 1), type: string(100, 1), id: { anyOf: [string(500, 1), integer()] }, user_id: { anyOf: [string(500, 1), integer()] } }, [], true));
add('GET', '/v1/coach/conversations/:id/runs', object(), object(), { '200': object({ runs: { type: 'array', items: object({ jobId: uuid, status: choice('queued', 'running'), createdAt: timestamp, message: string(20000) }, ['jobId', 'status', 'createdAt', 'message']) } }, ['runs']) });
const coachFiles = { type: 'array', items: object({ name: string(160, 1), base64: string(11184812, 1) }, ['name', 'base64']) };
add('POST', '/v1/coach/ask', object({ conversationId: uuid, message: string(20000, 1), uiAction: object({ messageId: uuid, surfaceId: string(100, 1), sourceComponentId: string(100, 1), name: string(100, 1), timestamp, context: payload }, ['messageId', 'surfaceId', 'sourceComponentId', 'name', 'timestamp', 'context']), mediaIds: array(uuid,5), files: coachFiles, requestId, context: ContextRulesSchema, cursor: string(8192, 1), deepThink: bool }, ['conversationId', 'message']), object(), { '202': payload });
const externalCoachTurn = { conversationId: uuid, userMessageId: uuid, format: choice('markdown', 'program') };
add('POST', '/v1/coach/external/context', object({
    ...externalCoachTurn, message: string(20000, 1), ...range, includeRecovery: bool, includeAttachments: bool, context: ContextRulesSchema, cursor: string(8192, 1), files: coachFiles,
}, ['conversationId', 'userMessageId', 'format']), object(), { '200': object({ userMessageId: uuid, markdown: { type: 'string' }, ...range }, ['userMessageId', 'markdown', 'from', 'to']) });
add('POST', '/v1/coach/external/result', {
    ...object({ ...externalCoachTurn, requestId: uuid, content: string(500000, 1) }, ['conversationId', 'userMessageId', 'format', 'requestId', 'content']),
    if: { properties: { format: { const: 'markdown' } } },
    then: { properties: { content: { maxLength: 100000 } } },
}, object(), { '200': { oneOf: [object({ messageId: uuid }, ['messageId']), object({ proposalId: uuid }, ['proposalId'])] } });
add('POST', '/v1/coach/page-summary', object({ page: PageCoachContextSchema, runtime: coachRuntimeSchema, cursor: string(8192, 1) }, ['page']), object(), { '202': payload });
add('POST', '/v1/coach/observations', object({ kind: choice('daily', 'weekly', 'postWorkout'), sessionId: uuid }, ['kind']));
add('GET', '/v1/coach/runs/:id/events', object(), object({ after: string(2048, 1) }), { '200': array(payload, 1000000) });
add('GET', '/v1/coach/runs/:id/references', object(), object({ offset: paging.offset, limit: integer(1, 100) }));
add('GET', '/v1/memories/:id/references', object(), object({ offset: paging.offset, limit: integer(1, 100) }));
const rpc = object({ jsonrpc: { const: '2.0' }, id: { anyOf: [string(128), { type: 'number', minimum: -Number.MAX_SAFE_INTEGER, maximum: Number.MAX_SAFE_INTEGER }, { type: 'null' }] }, method: string(200, 1), params: payload }, ['jsonrpc', 'method']);
rpc.if = { properties: { method: { const: 'tools/call' } } };
rpc.then = { required: ['params'], properties: { params: object({ name: string(200, 1), arguments: payload, _meta: payload }, ['name']) } };
add('POST', '/v1/mcp', rpc, object(), { '200': payload, '202': { type: 'null' } });
add('POST', '/_worker/status', object(workerIdentity, ['userId', 'id', 'attempt']));
const runtimeEvent = object({ type: choice('message', 'tool', 'usage', 'configuration', 'a2ui', 'progress', 'reasoning'), text: { type: 'string' }, name: string(200), status: string(100), usage: nullable(payload) }, ['type'], true);
runtimeEvent.if = { properties: { type: { const: 'message' } } }; runtimeEvent.then = { required: ['text'] };
add('POST', '/_worker/event', object({ ...workerIdentity, event: runtimeEvent }, ['userId', 'id', 'attempt', 'event']));
const workerFinish = object({ ...workerIdentity, result: nullable(object({ text: { type: 'string' }, usage: nullable(payload), threadId: nullable(string(500)) }, ['text'], true)), error: string(4000, 1) }, ['userId', 'id', 'attempt']);
workerFinish.anyOf = [{ required: ['result'], properties: { result: { type: 'object' } } }, { required: ['error'] }];
add('POST', '/_worker/finish', workerFinish);

const ajv = new Ajv({ allErrors: false, strict: false, coerceTypes: false, removeAdditional: false, ownProperties: true });
ajv.addFormat('uuid', /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
ajv.addFormat('date', validDate);
ajv.addFormat('date-time', value => typeof value === 'string' && validDate(value.slice(0, 10)) && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) && Number.isFinite(Date.parse(value)));
const compiled = new Map<ApiSchema, ReturnType<typeof ajv.compile>>();
export function routeContract(method: string, path: string): ApiContract {
    const contract = schemas.get(method + ' ' + path);
    if (!contract) throw Error('Missing API contract: ' + method + ' ' + path);
    return contract;
}
function validate(schema: ApiSchema, value: unknown) {
    let check = compiled.get(schema);
    if (!check) { check = ajv.compile(schema); compiled.set(schema, check); }
    if (!check(value)) throw new DomainError('INVALID_REQUEST', '請檢查輸入資料的格式與範圍。');
}
function boundedJson(value: any, depth = 0): void {
    if (depth > 64) throw new DomainError('INVALID_REQUEST', '輸入資料層數過多。');
    if (typeof value === 'number' && !Number.isFinite(value)) throw new DomainError('INVALID_REQUEST', '數值格式無效。');
    if (value && typeof value === 'object') for (const item of Object.values(value)) boundedJson(item, depth + 1);
}
export function validateApiRequest(contract: ApiContract, request: { body: any; query: Record<string, string>; params: Record<string, string>; raw: string; headers: Record<string, string | undefined> }) {
    if (Buffer.byteLength(request.raw, 'utf8') > contract.maxBodyBytes) throw new DomainError(PAYLOAD_TOO_LARGE.error, PAYLOAD_TOO_LARGE.message, 413);
    boundedJson(request.body);
    validate(contract.body, request.body);
    validate(contract.params, request.params);
    if (!request.query || Array.isArray(request.query) || typeof request.query !== 'object' || Object.values(request.query).some(value => typeof value !== 'string')) throw new DomainError('INVALID_REQUEST', '請檢查查詢條件。');
    const query: Record<string, string | number> = { ...request.query };
    for (const [key, schema] of Object.entries(contract.query.properties || {}) as [string, ApiSchema][]) if (query[key] !== undefined && schema.type === 'integer') {
        if (!/^(0|[1-9]\d*)$/.test(String(query[key]))) throw new DomainError('INVALID_REQUEST', '請檢查分頁範圍。');
        query[key] = Number(query[key]);
    }
    validate(contract.query, query);
    for (const value of [query, request.body, request.body?.context, request.body?.parameters]) if (value?.from && value?.to && value.from > value.to || value?.compareFrom && value?.compareTo && value.compareFrom > value.compareTo) throw new DomainError('INVALID_REQUEST', '結束日期需晚於或等於開始日期。');
    const eventCursor = request.headers['last-event-id'];
    if (eventCursor !== undefined && (typeof eventCursor !== 'string' || eventCursor.length > 2048)) throw new DomainError('INVALID_REQUEST', '請重新開啟這次對話。');
}
