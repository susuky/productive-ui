import { SYNC_AGGREGATE_LIMIT, groupPayloadBytes, jsonArrayBytes, batchTooLarge } from '../sync/limits.ts';
import { id, isoNow, SCHEMA_VERSION } from '../domain/types.ts';
import type { Kind, RecordRow, Operation, Receipt, Change } from '../domain/types.ts';
import { withBlockSnapshots } from '../domain/exercise-performance.ts';
import { erasureRevision, obsoletePrivacyEpoch, obsoletePrivacyOperation, privacyKind, privacySeenKey, PRIVACY_ERASURE_KINDS } from '../domain/privacy-erasure.ts';

let validatorsPromise: Promise<{
    validateData: typeof import('../domain/validate.ts').validateData;
    validateTrainingWorkflowWrite: typeof import('../domain/training-workflow.ts').validateTrainingWorkflowWrite;
    trainingWorkflowKind: typeof import('../domain/training-workflow.ts').trainingWorkflowKind;
}> | undefined;
function loadWriteValidators() {
    return validatorsPromise ||= Promise.all([
        import('../domain/validate.ts'),
        import('../domain/training-workflow.ts'),
    ]).then(([validateModule, workflowModule]) => ({
        validateData: validateModule.validateData,
        validateTrainingWorkflowWrite: workflowModule.validateTrainingWorkflowWrite,
        trainingWorkflowKind: workflowModule.trainingWorkflowKind,
    }));
}
export interface Pending extends Operation {
    order: number;
    blocked?: string;
}
export interface BatchWrite { kind: Kind; data: any; entityId?: string; remove?: boolean; expectedRevision?: number; }
export interface ConflictResolution { rows: RecordRow[]; conflictIds: string[]; opIds: string[]; }
export interface RecoverySnapshot { userId: string; conflictId: string; privacyGeneration: number; operations: Pending[]; rows: RecordRow[]; }
export interface SnapshotPage { id: string; reset: boolean; complete: boolean; privacyEpoch?: number; }
export interface RepositoryView {
    rows: RecordRow[];
    pending: number;
    privacyGeneration: number;
    attachments: { pending: number; failed: number; auth: boolean; retryable: boolean };
}
export interface RecordQuery {
    kinds: readonly Kind[];
    from?: string;
    to?: string;
    ids?: readonly string[];
    sessionIds?: readonly string[];
    exerciseIds?: readonly string[];
    targetKind?: Kind;
    targetIds?: readonly string[];
    active?: true;
    status?: string;
    includeSessionChildren?: true;
    scheduled?: true;
    includePlanVersions?: true;
    healthSummary?: true;
    metric?: string;
    limit?: number;
    offset?: number;
    previousForSessionId?: string;
}
export interface ScopedRepositoryView extends RepositoryView { version: string; }
export interface RepositorySummary { pending: number; privacyGeneration: number; }
export interface Repository {
    readView?(): Promise<RepositoryView>;
    readScopedView?(scopes: readonly RecordQuery[], options?: { allMedia?: true }): Promise<ScopedRepositoryView>;
    readSummary?(): Promise<RepositorySummary>;
    list(kind?: Kind, deleted?: boolean): Promise<RecordRow[]>;
    get(kind: Kind, id: string): Promise<RecordRow | undefined>;
    write(kind: Kind, data: any, entityId?: string, remove?: boolean, expectedRevision?: number): Promise<RecordRow>;
    writeBatch?(entries: BatchWrite[]): Promise<RecordRow[]>;
    onDirty?(listener: () => void): () => void;
    claimSyncLease?(owner: string, ttlMs: number): Promise<boolean>;
    releaseSyncLease?(owner: string): Promise<void>;
    restoreMemory(entityId: string, data: any, expectedRevision: number): Promise<RecordRow>;
    pending(): Promise<Pending[]>;
    acknowledge(receipts: Receipt[]): Promise<void>;
    apply(changes: Change[], cursor: string, privacyEpoch?: number): Promise<void>;
    snapshot(records: RecordRow[], cursor: string, page?: SnapshotPage): Promise<void>;
    meta<T = any>(key: string, value?: T, expectedPrivacyGeneration?: number, expectedVersion?: number): Promise<T | undefined>;
    conflicts(): Promise<any[]>;
    resolveLocal(conflictId: string, row: RecordRow | null, resolution?: ConflictResolution): Promise<void>;
    recoverySnapshot?(conflictId: string): Promise<RecoverySnapshot>;
    recoverGroup?(preview: RecoverySnapshot, servers: (RecordRow | null)[], current?: () => boolean): Promise<void>;
    purgeAccount(): Promise<void>;
    close(): void;
}
const key = (kind: string, id: string) => kind + ':' + id;
function assertOwner(userId: string, row?: RecordRow | null) { if (row && row.userId !== userId)
    throw Error('跨帳號資料被拒絕'); }
function accountDeleted() { return Object.assign(Error('帳號已刪除'), { code: 'ACCOUNT_DELETED', status: 410 }); }
function privacyChanged() { return Object.assign(Error('記憶已更新，請重新開啟對話'), { code: 'PRIVACY_CHANGED' }); }
const request = <T>(req: IDBRequest<T>): Promise<T> => new Promise((ok, no) => { req.onsuccess = () => ok(req.result); req.onerror = () => no(req.error); });
const each = (store: IDBObjectStore, visit: (cursor: IDBCursorWithValue) => void | Promise<void>, range?: IDBKeyRange): Promise<void> => new Promise((ok, no) => {
    const req = store.openCursor(range);
    req.onerror = () => no(req.error);
    req.onsuccess = () => { const cursor = req.result; if (!cursor) return ok(); try { Promise.resolve(visit(cursor)).then(() => cursor.continue(), no); } catch (e) { no(e); } };
});
export class IndexedRepository implements Repository {
    private cachedRows?: { version: number; cursor: unknown; order: unknown; privacyGeneration: number; rows: RecordRow[] };
    private syncLocks = new Map<string, () => Promise<void>>();
    private dirtyListeners = new Set<() => void>();
    private queued = new WeakMap<IDBTransaction, Pending[]>();
    onDirty(listener: () => void) { this.dirtyListeners.add(listener); return () => { this.dirtyListeners.delete(listener); }; }
    private dirty() { for (const listener of this.dirtyListeners) { try { listener(); } catch {} } }
    private clearedCoachTransactions = new WeakSet<IDBTransaction>();
    constructor(public db: IDBDatabase, public userId: string, public deviceId: string) { }
    static open(userId: string, deviceId: string): Promise<IndexedRepository> {
        return new Promise((resolve, reject) => {
            const req = indexedDB.open('atlas-v1-' + userId, 3);
            let settled = false;
            const fail = (error: unknown) => { settled = true; reject(error); };
            req.onblocked = () => fail(Object.assign(Error('資料仍由其他分頁開啟，請關閉其他分頁後重試。'), { code: 'STORAGE_BLOCKED' }));
            req.onerror = () => fail(req.error);
            req.onupgradeneeded = () => {
                try {
                    const db = req.result;
                    for (const [name, keyPath] of [['records', 'key'], ['outbox', 'opId'], ['meta', 'key'], ['conflicts', 'id'], ['snapshot', 'key']])
                        if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath });
                    const records = req.transaction!.objectStore('records'), outbox = req.transaction!.objectStore('outbox');
                    if (!records.indexNames.contains('kind')) records.createIndex('kind', 'kind');
                    if (!records.indexNames.contains('kindDate')) records.createIndex('kindDate', ['kind', 'data.date']);
                    if (!outbox.indexNames.contains('order')) outbox.createIndex('order', 'order');
                    if (!outbox.indexNames.contains('entity')) outbox.createIndex('entity', ['kind', 'entityId']);
                    if (!outbox.indexNames.contains('group')) outbox.createIndex('group', 'groupId');
                } catch (error) { req.transaction?.abort(); fail(error); }
            };
            req.onsuccess = () => {
                const db = req.result;
                if (settled) { db.close(); return; }
                settled = true;
                db.onversionchange = () => db.close();
                resolve(new IndexedRepository(db, userId, deviceId));
            };
        });
    }
    async transaction<T>(stores: string[], mode: IDBTransactionMode, fn: (tx: IDBTransaction) => Promise<T>, recordsChanged: () => boolean = () => true): Promise<T> { const tx = this.db.transaction(mode === 'readwrite' ? [...new Set([...stores, 'meta'])] : stores, mode); const done = new Promise<void>((ok, no) => { tx.oncomplete = () => ok(); tx.onabort = () => no(tx.error || Error('本機交易已取消')); tx.onerror = () => no(tx.error); }); try {
        if (mode === 'readwrite' && (await request<any>(tx.objectStore('meta').get('accountDeleted')))?.value) throw accountDeleted();
        const result = await fn(tx);
        if (mode === 'readwrite' && stores.includes('records') && recordsChanged()) {
            const meta = tx.objectStore('meta');
            const version = (await request<any>(meta.get('recordViewVersion')))?.value || 0;
            meta.put({ key: 'recordViewVersion', value: version + 1 });
        }
        await done;
        return result;
    }
    catch (e) {
        try {
            tx.abort();
        }
        catch { }
        await done.catch(() => { });
        throw e;
    } }
    async claimSyncLease(owner: string, ttlMs: number): Promise<boolean> {
        if (!owner || !Number.isSafeInteger(ttlMs) || ttlMs < 1000 || ttlMs > 300000) throw Error('Invalid sync lease');
        const locks = typeof navigator === 'undefined' ? undefined : navigator.locks;
        const renewing = this.syncLocks.has(owner);
        if (locks && !renewing) {
            const acquired = await new Promise<boolean>((resolve, reject) => {
                const held = locks.request('atlas-sync:' + this.db.name, { ifAvailable: true }, lock => {
                    if (!lock) { resolve(false); return; }
                    return new Promise<void>(release => {
                        this.syncLocks.set(owner, async () => { release(); await held; });
                        resolve(true);
                    });
                });
                held.catch(reject);
            });
            if (!acquired) return false;
        }
        let claimed = false;
        try {
            claimed = await this.transaction(['meta'], 'readwrite', async tx => {
                const meta = tx.objectStore('meta'), lease = (await request<any>(meta.get('syncLease')))?.value, now = Date.now();
                // Only a newly acquired exclusive Web Lock proves its previous holder is gone.
                const abandoned = locks && !renewing && lease?.webLock === true;
                if (!abandoned && lease?.owner !== owner && lease?.expiresAt > now && lease.expiresAt <= now + 300000) return false;
                meta.put({ key: 'syncLease', value: { owner, expiresAt: now + ttlMs, ...(locks ? { webLock: true } : {}) } }); return true;
            });
            return claimed;
        } finally {
            if (!claimed) { const release = this.syncLocks.get(owner); this.syncLocks.delete(owner); await release?.(); }
        }
    }
    async releaseSyncLease(owner: string) {
        try {
            await this.transaction(['meta'], 'readwrite', async tx => { const meta = tx.objectStore('meta'); if ((await request<any>(meta.get('syncLease')))?.value?.owner === owner) meta.delete('syncLease'); });
        } finally {
            const release = this.syncLocks.get(owner); this.syncLocks.delete(owner); await release?.();
        }
    }
    async readView(): Promise<RepositoryView> {
        const result = await this.transaction(['records', 'outbox', 'meta'], 'readonly', async tx => {
            const meta = tx.objectStore('meta');
            const [revision, privacy, pending, deleted, cursor, order] = await Promise.all([
                request<any>(meta.get('recordViewVersion')),
                request<any>(meta.get('privacyGeneration')),
                request<number>(tx.objectStore('outbox').count()),
                request<any>(meta.get('accountDeleted')),
                request<any>(meta.get('cursor')),
                request<any>(meta.get('order')),
            ]);
            const version = Number(revision?.value || 0), privacyGeneration = Number(privacy?.value || 0);
            // Already-open tabs from the previous Web release still write the
            // existing sync cursor/order but do not yet update recordViewVersion.
            const cached = this.cachedRows;
            const unchanged = cached?.version === version && cached.cursor === cursor?.value && cached.order === order?.value && cached.privacyGeneration === privacyGeneration;
            const rows: RecordRow[] = deleted?.value ? [] : unchanged ? cached.rows
                : (await request<any[]>(tx.objectStore('records').getAll())).map(({ key, ...row }) => row);
            const assets = rows.filter(row => row.kind === 'media_assets' && !row.deletedAt);
            const states = await Promise.all(assets.map(asset => request<any>(meta.get('media:' + asset.id + ':state'))));
            const attachments = { pending: 0, failed: 0, auth: false, retryable: true };
            for (const entry of states) {
                const state = entry?.value;
                if (!state || ['uploaded', 'removed'].includes(state.status)) continue;
                attachments.pending++;
                if (state.status === 'failed') {
                    attachments.failed++;
                    attachments.auth ||= state.errorStatus === 401;
                    if (state.retryable === false) attachments.retryable = false;
                }
            }
            return { version, cursor: cursor?.value, order: order?.value, rows, pending, privacyGeneration, attachments };
        });
        const { version, cursor, order, ...view } = result;
        this.cachedRows = { version, cursor, order, rows: view.rows, privacyGeneration: view.privacyGeneration };
        return view;
    }
    async readSummary(): Promise<RepositorySummary> {
        return this.transaction(['outbox', 'meta'], 'readonly', async tx => {
            const [pending, privacy] = await Promise.all([
                request<number>(tx.objectStore('outbox').count()),
                request<any>(tx.objectStore('meta').get('privacyGeneration')),
            ]);
            return { pending, privacyGeneration: Number(privacy?.value || 0) };
        });
    }
    async list(kind?: Kind, deleted = false) { return this.transaction(['records'], 'readonly', async (tx) => (await request<any[]>(kind && tx.objectStore('records').indexNames.contains('kind') ? tx.objectStore('records').index('kind').getAll(kind) : tx.objectStore('records').getAll())).filter(r => (!kind || r.kind === kind) && (deleted || !r.deletedAt)).map(({ key, ...row }) => row)); }
    async get(kind: Kind, entityId: string) { return this.transaction(['records'], 'readonly', async (tx) => { const r = await request<any>(tx.objectStore('records').get(key(kind, entityId))); if (!r)
        return undefined; const { key: _, ...row } = r; return row; }); }
    private async clearMediaMeta(tx: IDBTransaction, entityId: string) {
        const meta = tx.objectStore('meta'), prefix = `media:${entityId}:`;
        // Read keys only: a media entry may contain a 1 MiB base64 chunk.
        for (const name of await request<IDBValidKey[]>(meta.getAllKeys(IDBKeyRange.bound(prefix, prefix + '\uffff')))) meta.delete(name);
        // A content-free fence rejects late thumbnail/upload callbacks after deletion.
        meta.put({ key: prefix + 'state', value: { status: 'removed', chunks: 0 } });
    }
    private async redactRecognition(tx: IDBTransaction, kind: string, data: any) {
        if (kind !== 'nutrition_records' || !data?.recognitionId) return data;
        if (!(await request<any>(tx.objectStore('meta').get('forgottenRecognition:' + data.recognitionId)))?.value) return data;
        const clean = { ...data }; delete clean.recognitionId; return clean;
    }
    private async putInbound(tx: IDBTransaction, row: RecordRow) {
        row = { ...row, data: await this.redactRecognition(tx, row.kind, row.data) };
        if (row.kind === 'media_assets' && row.deletedAt) await this.clearMediaMeta(tx, row.id);
        tx.objectStore('records').put({ ...row, key: key(row.kind, row.id) });
    }
    private async clearCoachMeta(tx: IDBTransaction) {
        if (this.clearedCoachTransactions.has(tx)) return;
        const meta = tx.objectStore('meta');
        // Derived nutrition drafts can contain vision output and source snippets.
        // Inspect keys only so erasure never materializes cached media chunks.
        for (const key of await request<IDBValidKey[]>(meta.getAllKeys())) {
            const name = String(key);
            if (name === 'coachDraft' || name.startsWith('coachDraft:') || name.startsWith('coachActiveRun')
                || ['nutrition:draft', 'nutrition:photo-draft', 'nutrition:recognition-ready'].some(prefix => name === prefix || name.startsWith(prefix + ':'))) meta.delete(key);
        }
        this.clearedCoachTransactions.add(tx);
    }
    private async requirePrivacyEpoch(tx: IDBTransaction, epoch = 0) {
        if (!Number.isSafeInteger(epoch) || epoch < 0) throw Error('記憶清除狀態無法儲存');
        if (epoch < ((await request<any>(tx.objectStore('meta').get('privacyEpoch')))?.value || 0)) throw privacyChanged();
    }
    // Recovery uses the existing rejected-conflict path; it never sends a changed aggregate automatically.
    private park(tx: IDBTransaction, operations: Pending[], reason: string) {
        for (const operation of operations) {
            const blocked = id(), parked = { ...operation, blocked };
            tx.objectStore('outbox').put(parked);
            tx.objectStore('conflicts').put({ id: blocked, operation: parked, status: 'rejected', reason, server: null });
        }
    }
    private async purgePrivacyOperations(tx: IDBTransaction, obsolete: (op: Pending) => boolean, recognitionIds = new Set<string>()) {
        const out = tx.objectStore('outbox'), conflicts = tx.objectStore('conflicts');
        const pending = await request<Pending[]>(out.index('order').getAll());
        const stored = await request<any[]>(conflicts.getAll());
        const erased = [...pending, ...stored.map(c => c.operation).filter(Boolean)].filter(obsolete);
        for (const op of erased) if (op.kind === 'meal_recognitions') recognitionIds.add(op.entityId);
        for (const recognitionId of recognitionIds) tx.objectStore('meta').put({ key: 'forgottenRecognition:' + recognitionId, value: true });
        const redact = (value: any) => {
            if (!value || value.kind !== 'nutrition_records' || !recognitionIds.has(value.data?.recognitionId)) return false;
            value.data = { ...value.data }; delete value.data.recognitionId; return true;
        };
        const affected = pending.filter(op => obsolete(op) || op.kind === 'nutrition_records' && recognitionIds.has(op.data?.recognitionId));
        const groups = new Set(affected.map(op => op.groupId).filter(Boolean));
        const selected = pending.filter(op => affected.includes(op) || op.groupId && groups.has(op.groupId));
        const ids = new Set(selected.map(op => op.opId));
        for (const op of selected) out.delete(op.opId);
        for (const conflict of stored) if (conflict.operation && (obsolete(conflict.operation) || ids.has(conflict.operation.opId))) conflicts.delete(conflict.id);
        const survivors = selected.filter(op => !obsolete(op)), replacements = new Map<string, string>();
        const sizes = new Map<string, number>();
        for (const op of survivors) if (op.groupId) sizes.set(op.groupId, (sizes.get(op.groupId) || 0) + 1);
        for (const op of survivors) {
            redact(op); op.opId = id();
            if (op.groupId) {
                const prior = op.groupId;
                if (!replacements.has(prior)) replacements.set(prior, id());
                op.groupSize = sizes.get(prior);
                op.groupId = replacements.get(prior);
            }
        }
        this.park(tx, survivors, '來源已清除，請檢查並重新儲存這批編輯。');
        if (!recognitionIds.size) return;
        for (const name of ['records', 'snapshot']) await each(tx.objectStore(name), cursor => { const value = cursor.value; if (redact(value)) cursor.update(value); });
        await each(conflicts, cursor => { const value = cursor.value, operationChanged = redact(value.operation), serverChanged = redact(value.server); if (operationChanged || serverChanged) cursor.update(value); });
    }
    private async advancePrivacyEpoch(tx: IDBTransaction, epoch?: number, snapshotFinal = false) {
        if (epoch === undefined) return;
        if (!Number.isSafeInteger(epoch) || epoch < 0) throw Error('記憶清除狀態無法儲存');
        const meta = tx.objectStore('meta'), seen = (await request<any>(meta.get('privacyEpoch')))?.value || 0;
        if (epoch <= seen) return;
        const affected = new Set<string>();
        for (const op of await request<Pending[]>(tx.objectStore('outbox').getAll())) if (obsoletePrivacyEpoch(op, epoch)) affected.add(key(op.kind, op.entityId));
        for (const conflict of await request<any[]>(tx.objectStore('conflicts').getAll())) if (conflict.operation && obsoletePrivacyEpoch(conflict.operation, epoch)) affected.add(key(conflict.operation.kind, conflict.operation.entityId));
        await this.purgePrivacyOperations(tx, op => obsoletePrivacyEpoch(op, epoch));
        const dirty = new Set((await request<Pending[]>(tx.objectStore('outbox').getAll())).map(op => key(op.kind, op.entityId)));
        for (const entity of affected) if (!dirty.has(entity)) tx.objectStore('records').delete(entity);
        if (!snapshotFinal) { tx.objectStore('snapshot').clear(); meta.delete('snapshot'); }
        await this.clearCoachMeta(tx);
        const generation = (await request<any>(meta.get('privacyGeneration')))?.value || 0;
        if (!Number.isSafeInteger(generation + 1)) throw Error('記憶清除狀態無法儲存');
        meta.put({ key: 'privacyEpoch', value: epoch }); meta.put({ key: 'privacyGeneration', value: generation + 1 });
    }
    private async prepareInbound(tx: IDBTransaction, row: RecordRow): Promise<boolean> {
        if (!privacyKind(row.kind)) return true;
        const meta = tx.objectStore('meta'), name = privacySeenKey(row.kind, row.id);
        const seen = (await request<any>(meta.get(name)))?.value || 0, incoming = erasureRevision(row), barrier = Math.max(seen, incoming);
        if (!barrier) return true;
        const outbox = tx.objectStore('outbox');
        await this.purgePrivacyOperations(tx, op => obsoletePrivacyOperation(op, row.kind, row.id, barrier), new Set(row.kind === 'meal_recognitions' ? [row.id] : []));
        const stage = tx.objectStore('snapshot'), staged = await request<any>(stage.get(key(row.kind, row.id)));
        if (staged && erasureRevision(staged) < barrier) {
            const replacement = incoming >= barrier ? row : await request<any>(tx.objectStore('records').get(key(row.kind, row.id)));
            if (erasureRevision(replacement) >= barrier) stage.put({ ...replacement, key: key(row.kind, row.id) }); else stage.delete(key(row.kind, row.id));
        }
        if (incoming > seen) {
            await this.clearCoachMeta(tx);
            const generation = (await request<any>(meta.get('privacyGeneration')))?.value || 0;
            if (!Number.isSafeInteger(generation + 1)) throw Error('記憶清除狀態無法儲存');
            meta.put({ key: name, value: incoming }); meta.put({ key: 'privacyGeneration', value: generation + 1 });
        }
        if (incoming < barrier) return false;
        const current = await request<any>(tx.objectStore('records').get(key(row.kind, row.id)));
        const hasNewerPending = (await request<Pending[]>(outbox.getAll())).some(op => op.kind === row.kind && op.entityId === row.id);
        return !(erasureRevision(current) >= barrier && current.revision > row.revision && !hasNewerPending);
    }
    async write(kind: Kind, raw: any, entityId = id(), remove = false, expectedRevision?: number) {
        return this.writeOperation(kind, raw, entityId, remove ? 'delete' : 'put', expectedRevision);
    }
    async restoreMemory(entityId: string, raw: any, expectedRevision: number) {
        if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 1) throw Error('記憶版本無效');
        return this.writeOperation('memories', raw, entityId, 'restore', expectedRevision);
    }
    private groupWrites(tx: IDBTransaction, force: boolean) {
        const operations = this.queued.get(tx)!;
        if (force && operations.length > 500) throw Object.assign(Error('一次最多儲存 500 筆變更'), { code: 'BATCH_TOO_LARGE' });
        // 歷史快照可分批送出；動作修改固定排在所有快照之後。
        for (let offset = 0; offset < operations.length;) {
            let size = force ? operations.length : Math.min(500, operations.length - offset);
            const groupId = force || size > 1 ? id() : undefined;
            const group = () => operations.slice(offset, offset + size).map(operation => ({ ...operation, ...(groupId ? { groupId, groupSize: size } : {}) }));
            let wire = group();
            while (groupPayloadBytes(wire) > SYNC_AGGREGATE_LIMIT) {
                if (force || size === 1) throw batchTooLarge();
                size = Math.floor(size / 2); wire = group();
            }
            for (const operation of wire) tx.objectStore('outbox').put(operation);
            offset += size;
        }
    }
    async writeBatch(entries: BatchWrite[]): Promise<RecordRow[]> {
        if (!Array.isArray(entries) || entries.length < 1 || entries.length > 500) throw Object.assign(Error('一次需儲存 1 至 500 筆變更'), { code: 'BATCH_TOO_LARGE' });
        if (jsonArrayBytes(entries) > SYNC_AGGREGATE_LIMIT) throw batchTooLarge();
        const { validateData, validateTrainingWorkflowWrite } = await loadWriteValidators();
        const prepared = entries.map(entry => ({ ...entry, entityId: entry.entityId || id(), data: entry.remove ? {} : validateData(entry.kind, entry.data) }));
        const result = await this.transaction(['records', 'outbox', 'meta', 'conflicts'], 'readwrite', async tx => {
            this.queued.set(tx, []);
            const rows: RecordRow[] = [];
            for (const entry of prepared) rows.push(await this.writeInTransaction(tx, entry.kind, entry.data, entry.entityId, entry.remove ? 'delete' : 'put', entry.expectedRevision, validateTrainingWorkflowWrite));
            this.groupWrites(tx, true);
            return rows;
        });
        this.dirty(); return result;
    }
    private async writeOperation(kind: Kind, raw: any, entityId: string, action: Operation['action'], expectedRevision?: number) {
        const { validateData, validateTrainingWorkflowWrite } = await loadWriteValidators();
        const data = action === 'delete' ? {} : validateData(kind, raw);
        const result = await this.transaction(['records', 'outbox', 'meta', 'conflicts'], 'readwrite', async tx => {
            this.queued.set(tx, []);
            const row = await this.writeInTransaction(tx, kind, data, entityId, action, expectedRevision, validateTrainingWorkflowWrite);
            this.groupWrites(tx, false); return row;
        });
        this.dirty(); return result;
    }
    private async writeInTransaction(tx: IDBTransaction, kind: Kind, data: any, entityId: string, action: Operation['action'], expectedRevision?: number, validateWorkflow?: typeof import('../domain/training-workflow.ts').validateTrainingWorkflowWrite) {
        const remove = action === 'delete';
            data = await this.redactRecognition(tx, kind, data);
            const rs = tx.objectStore('records'), out = tx.objectStore('outbox'), meta = tx.objectStore('meta');
            const previous = await request<any>(rs.get(key(kind, entityId)));
            const privacyRevision = privacyKind(kind) ? Math.max((await request<any>(meta.get(privacySeenKey(kind, entityId))))?.value || 0, erasureRevision(previous)) : 0;
            const privacyEpoch = privacyKind(kind) ? (await request<any>(meta.get('privacyEpoch')))?.value || 0 : undefined;
            if (kind === 'memories' && privacyRevision) throw Object.assign(Error('這則記憶已永久清除'), { code: 'PERMANENTLY_FORGOTTEN' });
            if (privacyRevision && !remove) { data.privacyErased = true; data.erasureRevision = privacyRevision; }
            const operations = await request<Pending[]>(out.index('entity').getAll([kind, entityId]));
            const blocked = operations.find(o => o.kind === kind && o.entityId === entityId && o.blocked)?.blocked;
            if (expectedRevision !== undefined && (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0 || (previous?.revision || 0) !== expectedRevision)) throw Object.assign(Error('這筆資料已更新，請重新開啟後再操作。'), { code: 'MEMORY_CHANGED' });
            if (action === 'restore' && (!previous?.deletedAt || previous.revision !== expectedRevision)) throw Object.assign(Error('這筆資料已更新，請重新整理後再復原。'), { code: 'MEMORY_CHANGED' });
            if (kind === 'memories' && action === 'put' && previous?.deletedAt) throw Object.assign(Error('請從已刪除清單復原這則記憶。'), { code: 'MEMORY_DELETED' });
            if (!remove && validateWorkflow) await validateWorkflow(kind, data, entityId, this.userId, previous, (target, recordId) => request<RecordRow | undefined>(rs.get(key(target, recordId))));
            let order = (await request<any>(meta.get('order')))?.value || 0;
            const enqueue = (recordKind: Kind, recordData: any, recordId: string, before: RecordRow | undefined, recordAction: Operation['action'], revisionFence = 0, epoch?: number) => {
                const revision = before?.revision || 0, now = isoNow(), deleted = recordAction === 'delete';
                const blocked = operations.find(op => op.kind === recordKind && op.entityId === recordId && op.blocked)?.blocked;
                const row: RecordRow = { id: recordId, kind: recordKind, userId: this.userId, revision: revision + 1, createdAt: before?.createdAt || now, updatedAt: now, deletedAt: deleted ? now : null, data: deleted ? before?.data || {} : recordData };
                const operation: Pending = { opId: id(), deviceId: this.deviceId, schemaVersion: SCHEMA_VERSION, kind: recordKind, entityId: recordId, baseRevision: revision, action: recordAction, data: recordData, order: ++order, ...(blocked ? { blocked } : {}), ...(revisionFence ? { privacyRevision: revisionFence } : {}), ...(epoch === undefined ? {} : { privacyEpoch: epoch }) };
                rs.put({ ...row, key: key(recordKind, recordId) }); out.put(operation); meta.put({ key: 'order', value: order });
                this.queued.get(tx)!.push(operation);
                return row;
            };
            if (kind === 'blocks' && !remove) {
                const exercise = await request<RecordRow | undefined>(rs.get(key('exercises', data.exerciseId)));
                data = withBlockSnapshots(data, exercise?.userId === this.userId && !exercise.deletedAt ? exercise.data : undefined, previous?.data);
            }
            if (kind === 'exercises' && !remove && previous && !previous.deletedAt && previous.userId === this.userId) {
                const blocks = (await request<RecordRow[]>(rs.index('kind').getAll('blocks'))).filter(row => row.userId === this.userId && !row.deletedAt && row.data.exerciseId === entityId && (!Object.hasOwn(row.data, 'mediaSnapshot') || !Object.hasOwn(row.data, 'performanceSnapshot')));
                for (const block of blocks) {
                    operations.push(...await request<Pending[]>(out.index('entity').getAll(['blocks', block.id])));
                    enqueue('blocks', withBlockSnapshots(block.data, previous.data), block.id, block, 'put');
                }
            }
            if (kind === 'media_assets' && remove) await this.clearMediaMeta(tx, entityId);
            return enqueue(kind, data, entityId, previous, action, privacyRevision, privacyEpoch);
    }
    async pending() { return this.transaction(['outbox'], 'readonly', async tx => { const out = tx.objectStore('outbox'); return (await request<Pending[]>(out.indexNames.contains('order') ? out.index('order').getAll() : out.getAll())).sort((a, b) => a.order - b.order); }); }
    async acknowledge(receipts: Receipt[]) {
        for (const receipt of receipts) assertOwner(this.userId, receipt.row);
        return this.transaction(['records', 'outbox', 'conflicts', 'snapshot'], 'readwrite', async tx => {
            const epochs = receipts.map(receipt => receipt.privacyEpoch).filter((epoch): epoch is number => epoch !== undefined);
            if (epochs.length) await this.advancePrivacyEpoch(tx, Math.max(...epochs));
            const out = tx.objectStore('outbox'), rs = tx.objectStore('records'), cs = tx.objectStore('conflicts');
            const pending = new Map((await request<Pending[]>(out.getAll())).map(op => [op.opId, op]));
            const appliedRows = new Map<string, RecordRow>();
            const byEntity = new Map<string, Set<string>>();
            const add = (op: Pending) => { const entity = key(op.kind, op.entityId); if (!byEntity.has(entity)) byEntity.set(entity, new Set()); byEntity.get(entity)!.add(op.opId); pending.set(op.opId, op); };
            for (const op of pending.values()) add(op);
            const remove = (op: Pending) => { pending.delete(op.opId); byEntity.get(key(op.kind, op.entityId))?.delete(op.opId); };
            for (const r of [...receipts].sort((a, b) => (pending.get(a.opId)?.order ?? Infinity) - (pending.get(b.opId)?.order ?? Infinity))) {
                const usable = !r.row || await this.prepareInbound(tx, r.row);
                // Privacy barriers can delete pending edits while preparing an inbound row.
                if (r.row && privacyKind(r.row.kind)) {
                    pending.clear(); byEntity.clear();
                    for (const op of await request<Pending[]>(out.getAll())) add(op);
                }
                const op = pending.get(r.opId);
                if (!op) {
                    if (r.row && erasureRevision(r.row) && usable && !byEntity.get(key(r.row.kind, r.row.id))?.size) await this.putInbound(tx, r.row);
                    continue;
                }
                if (!usable) continue;
                if (r.status === 'applied') {
                    if (r.row && r.row.revision >= (appliedRows.get(key(op.kind, op.entityId))?.revision || 0)) appliedRows.set(key(op.kind, op.entityId), r.row);
                    out.delete(r.opId); remove(op);
                    if (r.row && !byEntity.get(key(op.kind, op.entityId))?.size) await this.putInbound(tx, r.row);
                } else {
                    const cid = r.conflictId || r.opId;
                    for (const opId of byEntity.get(key(op.kind, op.entityId)) || []) { const blocked = { ...pending.get(opId)!, blocked: cid }; pending.set(opId, blocked); out.put(blocked); }
                    cs.put({ id: cid, operation: op, status: r.status, reason: r.reason || '另一個版本需要處理', server: r.row || null });
                }
            }
            for (const [entity, row] of appliedRows) {
                const later = [...pending.values()].filter(op => key(op.kind, op.entityId) === entity).sort((a, b) => a.order - b.order);
                if (!later.length || later.some(op => op.blocked)) continue;
                let revision = row.revision;
                for (const op of later) {
                    if (op.baseRevision !== revision) out.put({ ...op, baseRevision: revision });
                    revision++;
                }
                const local = await request<any>(rs.get(entity));
                if (local && local.revision !== revision) rs.put({ ...local, revision });
            }
        });
    }
    async apply(changes: Change[], cursor: string, privacyEpoch?: number) { let changed = changes.length > 0; return this.transaction(['records', 'outbox', 'meta', 'conflicts', 'snapshot'], 'readwrite', async (tx) => {
        await this.requirePrivacyEpoch(tx, privacyEpoch);
        if (!changed && privacyEpoch !== undefined) changed = privacyEpoch > ((await request<any>(tx.objectStore('meta').get('privacyEpoch')))?.value || 0);
        await this.advancePrivacyEpoch(tx, privacyEpoch);
        let dirty = new Set((await request<Pending[]>(tx.objectStore('outbox').getAll())).map(x => key(x.kind, x.entityId)));
        for (const c of changes) {
        const row = c.row;
        if (row.userId !== this.userId)
            throw Error('跨帳號資料被拒絕');
        if (!await this.prepareInbound(tx, row)) continue;
        if (privacyKind(row.kind)) dirty = new Set((await request<Pending[]>(tx.objectStore('outbox').getAll())).map(x => key(x.kind, x.entityId)));
        if (!dirty.has(key(row.kind, row.id)))
            await this.putInbound(tx, row);
    } tx.objectStore('meta').put({ key: 'cursor', value: cursor }); }, () => changed); }
    async snapshot(records: RecordRow[], cursor: string, page: SnapshotPage = { id: id(), reset: true, complete: true }) {
        for (const row of records) assertOwner(this.userId, row);
        return this.transaction(['records', 'outbox', 'meta', 'snapshot', 'conflicts'], 'readwrite', async tx => {
            await this.requirePrivacyEpoch(tx, page.privacyEpoch);
            const stage = tx.objectStore('snapshot'), meta = tx.objectStore('meta');
            if (page.reset) {
                stage.clear();
                meta.put({ key: 'snapshot', value: { id: page.id, cursor, privacyEpoch: page.privacyEpoch } });
            }
            else {
                const current = (await request<any>(meta.get('snapshot')))?.value;
                if (current?.id !== page.id || current.cursor !== cursor || current.privacyEpoch !== page.privacyEpoch) throw Error('快照已更新，請重新同步');
            }
            for (const row of records) stage.put({ ...row, key: key(row.kind, row.id) });
            if (!page.complete) return;
            await this.advancePrivacyEpoch(tx, page.privacyEpoch, true);
            for (const kind of PRIVACY_ERASURE_KINDS) await each(stage, async cursor => {
                if (!await this.prepareInbound(tx, cursor.value)) {
                    const current = await request<any>(tx.objectStore('records').get(cursor.key));
                    if (erasureRevision(current)) cursor.update(current); else cursor.delete();
                }
            }, IDBKeyRange.bound(kind + ':', kind + ':\uffff'));
            const dirty = new Set((await request<Pending[]>(tx.objectStore('outbox').getAll())).map(x => key(x.kind, x.entityId)));
            const target = tx.objectStore('records');
            await each(target, async c => {
                if (dirty.has(c.key as string)) return;
                if (c.value.kind === 'media_assets') {
                    const replacement = await request<RecordRow | undefined>(stage.get(c.key));
                    if (!replacement || replacement.deletedAt) await this.clearMediaMeta(tx, c.value.id);
                }
                c.delete();
            });
            await each(stage, async c => { if (!dirty.has(c.key as string)) await this.putInbound(tx, c.value); });
            stage.clear();
            meta.delete('snapshot');
            meta.put({ key: 'cursor', value: cursor });
        }, () => page.complete);
    }
    async meta<T>(name: string, value?: T, expectedPrivacyGeneration?: number, expectedVersion?: number): Promise<T | undefined> { return this.transaction(['meta'], value === undefined ? 'readonly' : 'readwrite', async (tx) => { const s = tx.objectStore('meta'); if (value !== undefined) {
        const media = /^media:([^:]+):(.+)$/.exec(name);
        if (media) {
            if (media[2] === 'state' && (value as any)?.status === 'removed') { await this.clearMediaMeta(tx, media[1]); return value; }
            const state = (await request<any>(s.get(`media:${media[1]}:state`)))?.value;
            if (value === null) { if (media[2] !== 'state' || state?.status !== 'removed') s.delete(name); return value; }
            if ((media[2] !== 'state' || (value as any)?.status !== 'removed') && state?.status === 'removed') throw Object.assign(Error('附件已刪除'), { code: 'MEDIA_REMOVED', status: 410 });
        }
        if (expectedPrivacyGeneration !== undefined && ((await request<any>(s.get('privacyGeneration')))?.value || 0) !== expectedPrivacyGeneration) throw privacyChanged();
        if (expectedVersion !== undefined) {
            const previous = (await request<any>(s.get(name)))?.value;
            if (!Number.isSafeInteger(expectedVersion) || expectedVersion < 0 || (previous?.version ?? 0) !== expectedVersion || !Number.isSafeInteger((value as any)?.version) || (value as any).version !== expectedVersion + 1) throw Object.assign(Error('META_VERSION_MISMATCH'), { code: 'META_VERSION_MISMATCH' });
        }
        s.put({ key: name, value });
        return value;
    } return (await request<any>(s.get(name)))?.value; }); }
    async conflicts() { return this.transaction(['conflicts'], 'readonly', async (tx) => request<any[]>(tx.objectStore('conflicts').getAll())); }
    async resolveLocal(cid: string, row: RecordRow | null, resolution?: ConflictResolution) {
        const incoming = resolution?.rows || (row ? [row] : []);
        for (const item of [row, ...incoming]) assertOwner(this.userId, item);
        return this.transaction(['records', 'outbox', 'conflicts', 'snapshot'], 'readwrite', async tx => {
            const cs = tx.objectStore('conflicts'), out = tx.objectStore('outbox'), records = tx.objectStore('records');
            const existing = await request<any>(cs.get(cid));
            if (existing?.status === 'rejected' && !existing.server) throw Error('請檢查並復原保留的整批編輯。');
            const entities = new Set<string>(), usable = new Set<string>(), removed = new Set<string>();
            const canonicalRows = new Map<string, RecordRow>();
            for (const item of incoming) if (await this.prepareInbound(tx, item)) usable.add(key(item.kind, item.id));
            const pending = await request<Pending[]>(out.index('order').getAll());
            for (const conflictId of resolution?.conflictIds || [cid]) {
                const conflict = await request<any>(cs.get(conflictId)); if (!conflict) continue;
                const entity = key(conflict.operation.kind, conflict.operation.entityId);
                const canonical = incoming.find(item => item.kind === conflict.operation.kind && item.id === conflict.server?.id);
                if (incoming.some(item => key(item.kind, item.id) === entity) && !usable.has(entity)
                    || canonical && !usable.has(key(canonical.kind, canonical.id))) continue;
                entities.add(entity);
                if (canonical && canonical.id !== conflict.operation.entityId) {
                    canonicalRows.set(entity, canonical); entities.add(key(canonical.kind, canonical.id));
                }
                removed.add(conflict.operation.opId); cs.delete(conflictId);
            }
            // Expand only exact resolved operations to their original complete groups.
            for (const opId of resolution?.opIds || []) if (pending.some(op => op.opId === opId && entities.has(key(op.kind, op.entityId)))) removed.add(opId);
            const groups = new Set(pending.filter(op => removed.has(op.opId)).map(op => op.groupId).filter(Boolean));
            for (const op of pending) if (removed.has(op.opId) || op.groupId && groups.has(op.groupId)) { removed.add(op.opId); entities.add(key(op.kind, op.entityId)); out.delete(op.opId); }
            await each(cs, cursor => { if (removed.has(cursor.value.operation?.opId)) cursor.delete(); });
            // A later mixed group can connect more entities; park the transitive closure whole.
            const dependent = new Set<string>();
            let changed = true;
            while (changed) {
                changed = false;
                for (const op of pending) if (!removed.has(op.opId) && !dependent.has(op.opId) && entities.has(key(op.kind, op.entityId))) {
                    for (const member of pending.filter(member => member.opId === op.opId || op.groupId && member.groupId === op.groupId)) {
                        dependent.add(member.opId); entities.add(key(member.kind, member.entityId));
                    }
                    changed = true;
                }
            }
            const dependentOperations = pending.filter(op => dependent.has(op.opId));
            // Independent offline creates can resolve to an existing record ID.
            // Keep later edits attached to that record so recovery can read its revision.
            for (const [entity, canonical] of canonicalRows) {
                const target = key(canonical.kind, canonical.id);
                const latest = dependentOperations.filter(op => [entity, target].includes(key(op.kind, op.entityId))).at(-1);
                if (latest && key(latest.kind, latest.entityId) === entity) {
                    const local = await request<any>(records.get(entity));
                    if (local) records.put({ ...local, id: canonical.id, key: target, createdAt: canonical.createdAt });
                }
                for (const op of dependentOperations) if (key(op.kind, op.entityId) === entity) op.entityId = canonical.id;
            }
            await each(cs, cursor => { if (dependent.has(cursor.value.operation?.opId)) cursor.delete(); });
            this.park(tx, dependentOperations, '先前版本已處理，請檢查並重新儲存這批編輯。');
            const dirty = new Set((await request<Pending[]>(out.getAll())).map(op => key(op.kind, op.entityId)));
            for (const entity of entities) if (!dirty.has(entity) && !incoming.some(item => key(item.kind, item.id) === entity)) {
                if (entity.startsWith('media_assets:')) await this.clearMediaMeta(tx, entity.slice('media_assets:'.length));
                records.delete(entity);
            }
            for (const item of incoming) {
                const entity = key(item.kind, item.id);
                if (!usable.has(entity) || !entities.has(entity) && !erasureRevision(item)) continue;
                if (!(await request<Pending[]>(out.index('entity').getAll([item.kind, item.id]))).length) await this.putInbound(tx, item);
            }
        });
    }
    private async recoveryInTransaction(tx: IDBTransaction, conflictId: string): Promise<RecoverySnapshot> {
        const conflicts = await request<any[]>(tx.objectStore('conflicts').getAll());
        const root = conflicts.find(c => c.id === conflictId);
        if (!root || root.status !== 'rejected') throw Error('請重新檢查待復原的編輯。');
        const pending = await request<Pending[]>(tx.objectStore('outbox').index('order').getAll());
        const selected = new Set<string>(), entities = new Set([key(root.operation.kind, root.operation.entityId)]), groups = new Set<string>();
        let changed = true;
        while (changed) {
            changed = false;
            for (const op of pending) if (!selected.has(op.opId) && (entities.has(key(op.kind, op.entityId)) || op.groupId && groups.has(op.groupId))) {
                selected.add(op.opId); entities.add(key(op.kind, op.entityId)); if (op.groupId) groups.add(op.groupId); changed = true;
            }
        }
        const operations = pending.filter(op => selected.has(op.opId));
        if (!operations.some(op => op.opId === root.operation.opId) || operations.some(op => op.blocked && !conflicts.some(c => c.id === op.blocked && c.status === 'rejected'))) throw Error('請先處理這批編輯的其他同步衝突。');
        for (const group of groups) {
            const members = operations.filter(op => op.groupId === group);
            if (members.length > 500 || members.some(op => op.groupSize !== members.length) || pending.slice(pending.indexOf(members[0]), pending.indexOf(members[0]) + members.length).some(op => op.groupId !== group)) throw Error('本機整批變更不完整，請處理同步衝突');
        }
        const rows: RecordRow[] = [];
        for (const entity of new Set(operations.map(op => key(op.kind, op.entityId)))) {
            const stored = await request<any>(tx.objectStore('records').get(entity));
            if (!stored) throw Error('找不到保留的本機內容。');
            const { key: _, ...row } = stored; assertOwner(this.userId, row); rows.push(row);
        }
        return { userId: this.userId, conflictId, privacyGeneration: (await request<any>(tx.objectStore('meta').get('privacyGeneration')))?.value || 0, operations, rows };
    }
    recoverySnapshot(conflictId: string) {
        return this.transaction(['records', 'outbox', 'conflicts', 'meta'], 'readonly', tx => this.recoveryInTransaction(tx, conflictId));
    }
    async recoverGroup(preview: RecoverySnapshot, servers: (RecordRow | null)[], current = () => true) {
        const { validateData } = await loadWriteValidators();
        await this.transaction(['records', 'outbox', 'conflicts', 'meta'], 'readwrite', async tx => {
            const observed = await this.recoveryInTransaction(tx, preview.conflictId);
            if (!current() || JSON.stringify(observed) !== JSON.stringify(preview)) throw Error('編輯或隱私狀態已更新，請重新檢查。');
            if (servers.length !== observed.rows.length) throw Error('復原版本不完整。');
            this.queued.set(tx, []);
            let order = (await request<any>(tx.objectStore('meta').get('order')))?.value || 0;
            const revisions = new Map<string, number>();
            for (let i = 0; i < observed.rows.length; i++) {
                const local = observed.rows[i], server = servers[i]; assertOwner(this.userId, server);
                const ops = observed.operations.filter(op => op.kind === local.kind && op.entityId === local.id);
                if (server && (server.kind !== local.kind || server.id !== local.id || !Number.isSafeInteger(server.revision) || server.revision < 1 || server.deletedAt || server.data?.privacyErased)
                    || !server && (ops[0].baseRevision !== 0 || privacyKind(local.kind))) throw Error('伺服器紀錄已刪除或無法確認，已保留本機編輯。');
                revisions.set(key(local.kind, local.id), server?.revision || 0);
            }
            for (const prior of observed.operations) {
                const entity = key(prior.kind, prior.entityId), local = observed.rows.find(row => key(row.kind, row.id) === entity)!;
                if (privacyKind(prior.kind) && (prior.privacyEpoch !== ((await request<any>(tx.objectStore('meta').get('privacyEpoch')))?.value || 0) || (await request<any>(tx.objectStore('meta').get(privacySeenKey(prior.kind, prior.entityId))))?.value || local.data?.privacyErased || prior.data?.privacyErased)) throw privacyChanged();
                const last = observed.operations.filter(op => key(op.kind, op.entityId) === entity).at(-1)!.opId === prior.opId;
                const data = prior.action === 'delete' ? {} : await this.redactRecognition(tx, prior.kind, validateData(prior.kind, last ? local.data : prior.data));
                const baseRevision = revisions.get(entity)!;
                if (!Number.isSafeInteger(baseRevision + 1) || !Number.isSafeInteger(order + 1)) throw Error('復原版本不完整。');
                const operation: Pending = { ...prior, opId: id(), deviceId: this.deviceId, baseRevision, action: prior.action === 'delete' ? 'delete' : 'put', data, order: ++order };
                delete operation.blocked; delete operation.groupId; delete operation.groupSize;
                this.queued.get(tx)!.push(operation); revisions.set(entity, baseRevision + 1);
                if (last) tx.objectStore('records').put({ ...local, revision: baseRevision + 1, data: prior.action === 'delete' ? local.data : data, key: entity });
            }
            if (!current()) throw Error('帳號已切換，請重新檢查。');
            const ids = new Set(observed.operations.map(op => op.opId));
            for (const opId of ids) tx.objectStore('outbox').delete(opId);
            await each(tx.objectStore('conflicts'), cursor => { if (ids.has(cursor.value.operation?.opId)) cursor.delete(); });
            if (!current()) throw Error('帳號已切換，請重新檢查。');
            // Pack whole original atomic units, in order. Metadata counts toward wire bytes.
            const replacements = this.queued.get(tx)!, groupId = id();
            let packed: Pending[] = [];
            for (let start = 0; start < observed.operations.length;) {
                const prior = observed.operations[start];
                let end = start + 1;
                while (prior.groupId && end < observed.operations.length && observed.operations[end].groupId === prior.groupId) end++;
                const unit = replacements.slice(start, end), candidate = [...packed, ...unit];
                if (candidate.length > 500 || groupPayloadBytes(candidate.map(op => ({ ...op, groupId, groupSize: candidate.length }))) > SYNC_AGGREGATE_LIMIT) {
                    if (packed.length) { this.queued.set(tx, packed); this.groupWrites(tx, true); }
                    packed = unit;
                } else packed = candidate;
                start = end;
            }
            this.queued.set(tx, packed); this.groupWrites(tx, true);
            tx.objectStore('meta').put({ key: 'order', value: order });
        });
        this.dirty();
    }
    async purgeAccount() {
        const stores = [...this.db.objectStoreNames], tx = this.db.transaction(stores, 'readwrite');
        const done = new Promise<void>((ok, no) => { tx.oncomplete = () => ok(); tx.onabort = () => no(tx.error); tx.onerror = () => no(tx.error); });
        for (const name of stores) tx.objectStore(name).clear();
        // Keep only this non-content tombstone: already-open tabs must never reinsert an old outbox.
        tx.objectStore('meta').put({ key: 'accountDeleted', value: true });
        await done;
        this.cachedRows = undefined;
    }
    close() { this.cachedRows = undefined; this.dirtyListeners.clear(); this.db.close(); }
}
function supportsRawDeflate() {
    if (typeof DecompressionStream === 'undefined') return false;
    try { new DecompressionStream('deflate-raw'); return true; }
    catch { return false; }
}

async function decodeDeflatedRows(encoded: string): Promise<RecordRow[]> {
    const binary = atob(encoded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Response(stream).json();
}

/** Native implementation delegates atomic transactions to Kotlin/SQLite, never IndexedDB in Android. */
export class NativeRepository implements Repository {
    private viewEpoch = 0;
    private views = new Map<string | undefined, { version: string; rows: RecordRow[]; mediaIds: string[] }>();
    private dirtyListeners = new Set<() => void>();
    onDirty(listener: () => void) { this.dirtyListeners.add(listener); return () => { this.dirtyListeners.delete(listener); }; }
    private dirty() { for (const listener of this.dirtyListeners) { try { listener(); } catch {} } }
    constructor(public bridge: any, public readonly userId: string, public readonly deviceId: string) { }
    async call(action: string, args: any = {}) {
        try { return (await this.bridge.repository({ action, userId: this.userId, deviceId: this.deviceId, ...args })).result; }
        catch (error: any) {
            if (error?.message === 'PRIVACY_CHANGED' || error?.message === 'PERMANENTLY_FORGOTTEN') throw Object.assign(Error(error.message === 'PRIVACY_CHANGED' ? '記憶已更新，請重新開啟對話' : '這則記憶已永久清除'), { code: error.message });
            if (error?.message === 'LOCAL_BATCH_TOO_LARGE') throw batchTooLarge();
            if (error?.message === 'LOCAL_BATCH_INCOMPLETE') throw Object.assign(Error('本機整批變更不完整，請處理同步衝突'), { code: error.message });
            if (error?.message === 'MEDIA_REMOVED') throw Object.assign(Error('附件已刪除'), { code: error.message, status: 410 });
            throw error;
        }
    }
    claimSyncLease(owner: string, ttlMs: number) { return this.call('claimSyncLease', { owner, ttlMs }); }
    async releaseSyncLease(owner: string) { await this.call('releaseSyncLease', { owner }); }
    async readView(): Promise<RepositoryView> {
        return (await this.readViewSnapshot()).view;
    }
    async readScopedView(scopes: readonly RecordQuery[], options?: { allMedia?: true }): Promise<ScopedRepositoryView> {
        const { view, version } = await this.readViewSnapshot(scopes, options?.allMedia);
        if (!version) throw Error('Missing local record version');
        return { ...view, version };
    }
    private async readViewSnapshot(scopes?: readonly RecordQuery[], allMedia?: true): Promise<{ view: RepositoryView; version: string | undefined }> {
        const epoch = this.viewEpoch;
        const scope = scopes && JSON.stringify(scopes);
        const changed = (error: any) => error?.code === 'LOCAL_VIEW_CHANGED' || error?.message === 'LOCAL_VIEW_CHANGED';
        const checkOpen = () => { if (epoch !== this.viewEpoch) throw Error('Local repository closed'); };
        const readSummary = async (viewVersion: string | undefined, mediaIds: string[]): Promise<Omit<RepositoryView, 'rows'>> => {
            const summary = await this.call('readSummary', { viewVersion, mediaIds, ...(allMedia ? { allMedia } : {}) });
            checkOpen();
            return summary;
        };
        const cached = this.views.get(scope);
        if (cached) {
            try {
                // The native summary checks the row version while reading current outbox and media state.
                const summary = await readSummary(cached.version, cached.mediaIds);
                if (this.views.get(scope) === cached) { this.views.delete(scope); this.views.set(scope, cached); }
                return { view: { rows: cached.rows, ...summary }, version: cached.version };
            } catch (error) {
                if (this.views.get(scope) === cached) this.views.delete(scope);
                checkOpen();
                if (!changed(error)) throw error;
            }
        }
        const options = { encodedRows: true, deflatedRows: supportsRawDeflate(), ...(scopes ? { scopes, healthSummary: scopes.some(query => query.healthSummary) } : {}) };
        for (let attempt = 0; attempt < 3; attempt++) {
            const previous = this.views.get(scope);
            const rows: RecordRow[] = [];
            let version: string | undefined;
            try {
                let pending = this.call('readViewPage', { cursor: '0', ...options });
                for (;;) {
                    const page: { rows: string | RecordRow[]; deflated?: boolean; viewVersion: string; nextCursor: string | null } = await pending;
                    checkOpen();
                    version ??= page.viewVersion;
                    const next = page.nextCursor !== null
                        ? this.call('readViewPage', { cursor: page.nextCursor, ...options, viewVersion: version })
                        : null;
                    // Prefetch can reject while this page is decoding. Await its original result below.
                    next?.catch(() => {});
                    const entries: RecordRow[] = typeof page.rows !== 'string' ? page.rows
                        : page.deflated ? await decodeDeflatedRows(page.rows) : JSON.parse(page.rows);
                    checkOpen();
                    for (const row of entries) { assertOwner(this.userId, row); rows.push(row); }
                    if (!next) {
                        const mediaIds = rows.filter(row => row.kind === 'media_assets' && !row.deletedAt).map(row => row.id);
                        const summary = await readSummary(version, mediaIds);
                        if (version && this.views.get(scope) === previous) {
                            this.views.delete(scope); this.views.set(scope, { version, rows, mediaIds });
                            if (this.views.size > 4) this.views.delete(this.views.keys().next().value);
                        }
                        return { view: { rows, ...summary }, version };
                    }
                    pending = next;
                }
            } catch (error: any) {
                if (!changed(error)) throw error;
            }
        }
        throw Object.assign(Error('LOCAL_VIEW_CHANGED'), { code: 'LOCAL_VIEW_CHANGED' });
    }
    readSummary(): Promise<RepositorySummary> { return this.call('readSummary'); }
    list(kind?: Kind, deleted = false) { return this.call('list', { kind, deleted }); }
    get(kind: Kind, id: string) { return this.call('get', { kind, id }); }
    async write(kind: Kind, data: any, entityId = id(), remove = false, expectedRevision?: number) {
        if (expectedRevision !== undefined && (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0)) throw Error('記憶版本無效');
        const { validateData, validateTrainingWorkflowWrite, trainingWorkflowKind } = await loadWriteValidators();
        const canonical = remove ? {} : validateData(kind, data);
        if (!remove && trainingWorkflowKind(kind, canonical)) await validateTrainingWorkflowWrite(kind, canonical, entityId, this.userId, await this.get(kind, entityId), (target, recordId) => this.get(target, recordId));
        const row = await this.call('write', { kind, data: canonical, id: entityId, remove, ...(expectedRevision === undefined ? {} : { expectedRevision }) }); this.dirty(); return row;
    }
    async writeBatch(entries: BatchWrite[]): Promise<RecordRow[]> {
        if (!Array.isArray(entries) || entries.length < 1 || entries.length > 500) throw Object.assign(Error('一次需儲存 1 至 500 筆變更'), { code: 'BATCH_TOO_LARGE' });
        if (jsonArrayBytes(entries) > SYNC_AGGREGATE_LIMIT) throw batchTooLarge();
        const { validateData, validateTrainingWorkflowWrite, trainingWorkflowKind } = await loadWriteValidators();
        const prepared = entries.map(entry => ({ kind: entry.kind, id: entry.entityId || id(), data: entry.remove ? {} : validateData(entry.kind, entry.data), remove: !!entry.remove, ...(entry.expectedRevision === undefined ? {} : { expectedRevision: entry.expectedRevision }) }));
        for (const entry of prepared) if (entry.expectedRevision !== undefined && (!Number.isSafeInteger(entry.expectedRevision) || entry.expectedRevision < 0)) throw Error('記憶版本無效');
        const referenced = new Set(prepared.flatMap(entry => [...(entry.data.sourceRefs || []), ...(entry.data.provenance?.sourceRefs || [])].map((ref: { kind: Kind; id: string }) => key(ref.kind, ref.id))));
        const staged = new Map<string, RecordRow>();
        const read = async (kind: Kind, entityId: string): Promise<RecordRow | undefined> => staged.get(key(kind, entityId)) || this.get(kind, entityId);
        for (const entry of prepared) {
            const before = trainingWorkflowKind(entry.kind, entry.data) || entry.expectedRevision === undefined && referenced.has(key(entry.kind, entry.id)) ? await read(entry.kind, entry.id) : undefined;
            if (!entry.remove) await validateTrainingWorkflowWrite(entry.kind, entry.data, entry.id, this.userId, before, read);
            staged.set(key(entry.kind, entry.id), { id: entry.id, kind: entry.kind, userId: this.userId, revision: (before?.revision ?? entry.expectedRevision ?? 0) + 1, createdAt: before?.createdAt || isoNow(), updatedAt: isoNow(), deletedAt: entry.remove ? isoNow() : null, data: entry.remove ? before?.data || {} : entry.data });
        }
        const rows = await this.call('writeBatch', { entries: prepared }); this.dirty(); return rows;
    }
    async restoreMemory(entityId: string, data: any, expectedRevision: number) {
        if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 1) throw Error('記憶版本無效');
        const { validateData } = await loadWriteValidators();
        const row = await this.call('restoreMemory', { id: entityId, data: validateData('memories', data), expectedRevision }); this.dirty(); return row;
    }
    pending() { return this.call('pending'); }
    async acknowledge(receipts: Receipt[]) { for (const receipt of receipts)
        assertOwner(this.userId, receipt.row); return this.call('acknowledge', { receipts }); }
    apply(changes: Change[], cursor: string, privacyEpoch?: number) { return this.call('apply', { changes, cursor, ...(privacyEpoch === undefined ? {} : { privacyEpoch }) }); }
    snapshot(records: RecordRow[], cursor: string, page?: SnapshotPage) { return this.call('snapshot', { records, cursor, ...(page ? { page } : {}) }); }
    meta<T>(key: string, value?: T, expectedPrivacyGeneration?: number, expectedVersion?: number): Promise<T | undefined> { return this.call('meta', { key, ...(value === undefined ? {} : { value }), ...(expectedPrivacyGeneration === undefined ? {} : { expectedPrivacyGeneration }), ...(expectedVersion === undefined ? {} : { expectedVersion }) }); }
    conflicts() { return this.call('conflicts'); }
    async resolveLocal(conflictId: string, row: RecordRow | null, resolution?: ConflictResolution) { for (const item of [row, ...(resolution?.rows || [])]) assertOwner(this.userId, item); return this.call('resolveLocal', { conflictId, row, ...(resolution ? { resolution } : {}) }); }
    recoverySnapshot(conflictId: string): Promise<RecoverySnapshot> { return this.call('recoverySnapshot', { conflictId }); }
    async recoverGroup(preview: RecoverySnapshot, servers: (RecordRow | null)[], current = () => true) {
        if (!current() || preview.userId !== this.userId) throw Error('帳號已切換，請重新檢查。');
        for (const row of servers) assertOwner(this.userId, row);
        const { validateData } = await loadWriteValidators();
        // Canonical validation also runs before the native atomic write.
        for (const op of preview.operations) if (op.action !== 'delete') validateData(op.kind, op.data);
        for (const row of preview.rows) if (!row.deletedAt) validateData(row.kind, row.data);
        await this.call('recoverGroup', { preview, servers }); this.dirty();
    }
    private invalidateView() { this.viewEpoch++; this.views.clear(); }
    async purgeAccount() { await this.bridge.purgeAccount({ userId: this.userId, deviceId: this.deviceId }); this.invalidateView(); }
    close() { this.invalidateView(); this.dirtyListeners.clear(); }
}
export async function openRepository(userId: string, deviceId: string, bridge?: any): Promise<Repository> { return bridge ? new NativeRepository(bridge, userId, deviceId) : IndexedRepository.open(userId, deviceId); }
