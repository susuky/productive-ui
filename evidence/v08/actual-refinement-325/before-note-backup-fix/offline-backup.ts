import { BACKUP_CHUNK_BYTES, readBackupFileHeader, readBackupFileChunks, writeBackupEntry, writeBackupFile, type BackupEntry, type BackupManifest } from '../../../../packages/domain/backup-manifest.ts';
import { id, KINDS, type RecordRow } from '../../../../packages/domain/types.ts';
import type { UIContext } from './context.ts';
import { nativeBridge } from './api.ts';
import { localMediaBlob } from './media.ts';
import { stageDriveFile, restoreDriveBundle } from './google-drive-bundle.ts';
import { IndexedRepository } from '../../../../packages/storage/repository.ts';
import { pendingTrainingWrite } from './training.ts';
import { validateData } from '../../../../packages/domain/validate.ts';

type BackupContext = Pick<UIContext, 'repo' | 'api' | 'user'>;
type CachedBundle = { file: Blob; cursor: unknown; privacyGeneration: number };
const cacheKey = 'offline-native-backup';
const preparations = new WeakMap<object, Promise<void>>();
const scheduled = new WeakMap<object, ReturnType<typeof setTimeout>>();
const preparedSources = new WeakMap<object, number>();
export async function finishOfflineBackupSync(ctx: BackupContext, current: () => boolean) {
    const [cached, cursor, generation] = await Promise.all([
        ctx.repo.meta<CachedBundle>(cacheKey), ctx.repo.meta('cursor'), ctx.repo.meta<number>('privacyGeneration'),
    ]);
    if (!current()) return;
    if (cached?.file && cached.privacyGeneration === (generation || 0) && ctx.api.backupSourceVersion(ctx.user.id) === (preparedSources.get(ctx.repo) || 0)) {
        if (cached.cursor !== cursor) await ctx.repo.meta(cacheKey, { ...cached, cursor }, generation || 0);
        return;
    }
    clearTimeout(scheduled.get(ctx.repo));
    scheduled.set(ctx.repo, setTimeout(() => {
        scheduled.delete(ctx.repo);
        if (current()) void prepareOfflineBackup(ctx, current).catch(() => {});
    }, 2500));
}
const active = (current: () => boolean, signal?: AbortSignal) => {
    if (!current() || signal?.aborted) throw new DOMException('Aborted', 'AbortError');
};

/** Keep the native server snapshot: source/import frames are not part of record sync. */
export async function prepareOfflineBackup(ctx: BackupContext, current: () => boolean): Promise<void> {
    if (nativeBridge() || !navigator.onLine || !current()) return;
    const running = preparations.get(ctx.repo);
    if (running) { await running; if (current()) return prepareOfflineBackup(ctx, current); return; }
    const work = (async () => {
        const [cursor, privacyGeneration, cached] = await Promise.all([
            ctx.repo.meta('cursor'), ctx.repo.meta<number>('privacyGeneration'), ctx.repo.meta<CachedBundle>(cacheKey),
        ]);
        active(current);
        const generation = privacyGeneration || 0, sourceVersion = ctx.api.backupSourceVersion(ctx.user.id);
        if (cached?.file && cached.privacyGeneration === generation && sourceVersion === (preparedSources.get(ctx.repo) || 0)) {
            if (cached.cursor !== cursor) await ctx.repo.meta(cacheKey, { ...cached, cursor }, generation);
            return;
        }
        const key = 'offline-native-backup-request';
        const stored = await ctx.repo.meta<{ requestId: string; cursor: unknown; sourceVersion: number }>(key);
        const request = stored && stored.cursor === cursor && stored.sourceVersion === sourceVersion ? stored : { requestId: id(), cursor, sourceVersion };
        await ctx.repo.meta(key, request, generation);
        let backup = await ctx.api.request('/v1/backups', 'POST', { requestId: request.requestId, mode: 'incremental', reuseUnchanged: false });
        active(current);
        while (['queued', 'running'].includes(backup.status)) {
            await new Promise<void>(resolve => setTimeout(resolve, 700));
            active(current);
            if (!navigator.onLine) throw Error('離線備份尚未準備完成，連線後同步即可接續。');
            backup = await ctx.api.request('/v1/backups/' + backup.id);
        }
        if (backup.status !== 'ready') throw Error(backup.error || '完整備份尚未準備完成，請重試同步。');
        if (cached?.file && cached.privacyGeneration === generation && (await readBackupFileHeader(cached.file)).manifest.id === backup.id) {
            await ctx.repo.meta(cacheKey, { ...cached, cursor }, generation);
            await ctx.repo.meta(key, null, generation);
            preparedSources.set(ctx.repo, sourceVersion);
            return;
        }
        const response = await fetch(ctx.api.base + '/v1/backups/' + backup.id + '/file', {
            credentials: 'include', headers: { 'x-atlas-account': ctx.user.id, ...(ctx.api.token ? { authorization: 'Bearer ' + ctx.api.token } : {}) },
        });
        const staged = await stageDriveFile(response, current, new AbortController().signal);
        try {
            active(current);
            // Own the cached bytes before the temporary OPFS file is disposed.
            // Each JavaScript buffer stays within the existing native chunk size.
            const blocks: Blob[] = [];
            for await (const bytes of blobBytes(staged.file)) {
                active(current);
                blocks.push(new Blob([bytes as BlobPart]));
            }
            await ctx.repo.meta(cacheKey, { file: new Blob(blocks, { type: staged.file.type }), cursor, privacyGeneration: generation }, generation);
            await ctx.repo.meta(key, null, generation);
            preparedSources.set(ctx.repo, sourceVersion);
        } finally { await staged.dispose(); }
    })().finally(() => { if (preparations.get(ctx.repo) === work) preparations.delete(ctx.repo); });
    preparations.set(ctx.repo, work);
    return work;
}

async function* blobBytes(blob: Blob): AsyncGenerator<Uint8Array> {
    for (let offset = 0; offset < blob.size; offset += BACKUP_CHUNK_BYTES)
        yield new Uint8Array(await blob.slice(offset, offset + BACKUP_CHUNK_BYTES).arrayBuffer());
}
async function* lines(blob: Blob): AsyncGenerator<string> {
    const decoder = new TextDecoder(); let pending = '';
    for await (const bytes of blobBytes(blob)) {
        pending += decoder.decode(bytes, { stream: true });
        let end: number;
        while ((end = pending.indexOf('\n')) >= 0) { yield pending.slice(0, end); pending = pending.slice(end + 1); }
    }
    pending += decoder.decode();
    if (pending) yield pending;
}

/** The native header can carry this device's unsaved plan forms alongside the saved rows. */
async function planDrafts(ctx: BackupContext) {
    if (!(ctx.repo instanceof IndexedRepository)) return [];
    const prefix = 'plan-form:v1:' + ctx.user.id + ':';
    const generation = await ctx.repo.meta<number>('privacyGeneration') || 0;
    return ctx.repo.transaction(['meta'], 'readonly', tx => new Promise<any[]>((resolve, reject) => {
        const request = tx.objectStore('meta').getAll(IDBKeyRange.bound(prefix, prefix + '\uffff'));
        request.onsuccess = () => resolve(request.result.filter(entry => entry.value?.ownerId === ctx.user.id && entry.value.generation === generation));
        request.onerror = () => reject(request.error);
    }));
}

/** Keep the logger's unfinished values separate from saved sets. */
async function trainingDrafts(ctx: BackupContext, rows: RecordRow[]) {
    const drafts: { key: string; value: any }[] = [];
    for (const block of rows.filter(row => row.kind === 'blocks' && !row.deletedAt && row.userId === ctx.user.id)) {
        const key = 'training-input:' + block.id;
        await pendingTrainingWrite(ctx.repo, key);
        const value = await ctx.repo.meta<any>(key);
        if (value && Array.isArray(value.drafts) && value.edits &&
            (value.drafts.length || Object.keys(value.edits).length || value.positions || value.batch))
            drafts.push({ key, value });
    }
    return drafts;
}

function trainingDraftEntries(header: any, rows: RecordRow[]) {
    const blocks = new Set(rows.filter(row => row.kind === 'blocks' && !row.deletedAt).map(row => 'training-input:' + row.id));
    return (header?.trainingDrafts || []).filter((entry: any) => blocks.has(entry.key) && Array.isArray(entry.value?.drafts) && entry.value.edits);
}

async function restoreTrainingDrafts(ctx: BackupContext, header: any, rows: RecordRow[], current: () => boolean, progress: (completed: number) => Promise<void> = async () => {}) {
    const generation = await ctx.repo.meta<number>('privacyGeneration') || 0;
    const entries = trainingDraftEntries(header, rows);
    for (let index = 0; index < entries.length; index++) {
        active(current);
        await ctx.repo.meta(entries[index].key, entries[index].value, generation);
        await progress(index + 1);
    }
}

/** Keep the native container and every server frame; merge saved rows and unfinished forms. */
export async function createOfflineBackup(ctx: BackupContext, current: () => boolean, signal: AbortSignal, progress: (value: number) => void) {
    const [stored, cursor, privacyGeneration, localRows, conflicts] = await Promise.all([
        ctx.repo.meta<CachedBundle>(cacheKey), ctx.repo.meta('cursor'), ctx.repo.meta<number>('privacyGeneration'),
        ctx.repo.list(undefined, true), ctx.repo.conflicts(),
    ]);
    active(current, signal);
    if (conflicts.length) throw Error('請先處理同步衝突，再建立完整備份。');
    let cached = stored;
    // Pending local work is already merged below; it does not need a server acknowledgement.
    if (!cached?.file || cached.cursor !== cursor || cached.privacyGeneration !== (privacyGeneration || 0)) {
        await prepareOfflineBackup(ctx, current);
        active(current, signal);
        cached = await ctx.repo.meta<CachedBundle>(cacheKey);
    }
    if (!cached?.file || cached.cursor !== cursor || cached.privacyGeneration !== (privacyGeneration || 0))
        throw Error('完整備份尚未存到本機，連線後同步即可準備。');
    const { manifest: original, offset } = await readBackupFileHeader(cached.file);
    const chunks = new Map<string, Blob>();
    for await (const chunk of readBackupFileChunks(cached.file, original, offset)) {
        active(current, signal);
        chunks.set(chunk.sha256, new Blob([chunk.bytes as BlobPart]));
    }
    const recordsEntry = original.entries.find(entry => entry.type === 'records')!;
    const recordsBlob = new Blob(recordsEntry.chunks.map(chunk => chunks.get(chunk.sha256)!));
    const rows = new Map<string, RecordRow>(), otherFrames: string[] = [];
    let header: any;
    for await (const line of lines(recordsBlob)) {
        active(current, signal);
        if (!line) continue;
        const frame = JSON.parse(line);
        if (frame.type === 'record') rows.set(frame.value.kind + ':' + frame.value.id, frame.value);
        else if (frame.type === 'header') header = frame.value;
        else otherFrames.push(line);
    }
    for (const row of localRows) rows.set(row.kind + ':' + row.id, row);
    const ordered = [...rows.values()].sort((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind) || a.id.localeCompare(b.id));
    const drafts = await planDrafts(ctx);
    const inputs = await trainingDrafts(ctx, localRows);
    const encoder = new TextEncoder();
    async function* frames() {
        yield encoder.encode(JSON.stringify({ type: 'header', value: { ...header, ownerId: ctx.user.id, planDrafts: drafts, trainingDrafts: inputs } }) + '\n');
        for (const row of ordered) { active(current, signal); yield encoder.encode(JSON.stringify({ type: 'record', value: row }) + '\n'); }
        for (const frame of otherFrames) { active(current, signal); yield encoder.encode(frame + '\n'); }
    }
    const records = await writeBackupEntry({ id: 'records', type: 'records' }, frames(), current);
    for (const [key, blob] of records.chunks) chunks.set(key, blob);
    const entries: BackupEntry[] = [records.entry];
    const assets = ordered.filter(row => row.kind === 'media_assets' && !row.deletedAt);
    for (let index = 0; index < assets.length; index++) {
        active(current, signal);
        const asset = assets[index], prior = original.entries.find(entry => entry.type === 'media' && entry.id === asset.id);
        if (prior && prior.sha256 === asset.data.sha256 && prior.byteLength === asset.data.byteLength) {
            entries.push({ ...prior, mimeType: asset.data.mimeType, name: asset.data.name });
        } else {
            const file = await localMediaBlob(ctx, asset);
            if (!file) throw Error('附件「' + asset.data.name + '」尚未存到本機，請連線同步後再備份。');
            const media = await writeBackupEntry({ id: asset.id, type: 'media', mimeType: asset.data.mimeType, name: asset.data.name }, blobBytes(file), current);
            entries.push(media.entry);
            for (const [key, blob] of media.chunks) chunks.set(key, blob);
        }
        progress((index + 1) / (assets.length + 1));
    }
    active(current, signal);
    const totalBytes = entries.reduce((sum, entry) => sum + entry.byteLength, 0);
    const manifest: Omit<BackupManifest, 'checksum'> = {
        format: original.format, schemaVersion: original.schemaVersion, id: id(), ownerId: ctx.user.id,
        createdAt: new Date().toISOString(), snapshotRevision: original.snapshotRevision, privacyEpoch: original.privacyEpoch,
        mode: 'full', selfContained: true, recordCount: ordered.length, entries, newBytes: totalBytes, totalBytes,
    };
    const file = writeBackupFile(manifest, chunks);
    progress(1);
    return { file, name: 'training-atlas-' + manifest.id + '.atlas', recordCount: ordered.length, mediaCount: assets.length };
}

export function downloadLocalBackup(file: Blob, name: string) {
    const url = URL.createObjectURL(file), link = document.createElement('a');
    link.href = url; link.download = name; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
}


async function readLocalBundle(file: Blob, current: () => boolean, signal: AbortSignal) {
    const { manifest, offset } = await readBackupFileHeader(file);
    const chunks = new Map<string, Blob>();
    for await (const chunk of readBackupFileChunks(file, manifest, offset)) {
        active(current, signal);
        chunks.set(chunk.sha256, new Blob([chunk.bytes as BlobPart]));
    }
    const entry = manifest.entries.find(entry => entry.type === 'records')!;
    const records = new Blob(entry.chunks.map(chunk => chunks.get(chunk.sha256)!));
    const rows: RecordRow[] = [];
    let header: any;
    for await (const line of lines(records)) {
        if (!line) continue;
        const frame = JSON.parse(line);
        if (frame.type === 'header') header = frame.value;
        else if (frame.type === 'record') rows.push(frame.value);
    }
    active(current, signal);
    return { manifest, chunks, rows, header };
}

function planDraftEntries(header: any, sourceOwner: string) {
    return (header?.planDrafts || []).filter((entry: any) => entry.key.startsWith('plan-form:v1:' + sourceOwner + ':') && entry.value?.ownerId === sourceOwner);
}

async function restorePlanDrafts(ctx: BackupContext, header: any, sourceOwner: string, current: () => boolean, progress: (completed: number) => Promise<void> = async () => {}) {
    const generation = await ctx.repo.meta<number>('privacyGeneration') || 0;
    const entries = planDraftEntries(header, sourceOwner);
    for (let index = 0; index < entries.length; index++) {
        const draft = entries[index].value;
        active(current);
        const key = 'plan-form:v1:' + ctx.user.id + ':' + draft.sourceId;
        await ctx.repo.meta(key, { ...draft, ownerId: ctx.user.id, generation }, generation);
        await progress(index + 1);
    }
}

export type BackupRestoreStep = {
    phase: 'records' | 'media' | 'drafts' | 'finishing';
    restoredRecords: number;
    completedMedia: number;
    mediaCount: number;
    completedDrafts: number;
    draftCount: number;
};
type RestoreProgress = (step: BackupRestoreStep) => Promise<void>;

async function restoreBackupMedia(ctx: BackupContext, manifest: BackupManifest, chunks: Map<string, Blob>, current: () => boolean, signal: AbortSignal, progress: (completed: number) => Promise<void> = async () => {}) {
    const generation = await ctx.repo.meta<number>('privacyGeneration') || 0;
    const media = manifest.entries.filter(entry => entry.type === 'media');
    for (let index = 0; index < media.length; index++) {
        const entry = media[index];
        const blob = new Blob(entry.chunks.map(chunk => chunks.get(chunk.sha256)!));
        let count = 0;
        for await (const bytes of blobBytes(blob)) {
            active(current, signal);
            let raw = '';
            for (let offset = 0; offset < bytes.length; offset += 16384) raw += String.fromCharCode(...bytes.subarray(offset, offset + 16384));
            await ctx.repo.meta('media:' + entry.id + ':' + count++, btoa(raw), generation);
        }
        await ctx.repo.meta('media:' + entry.id + ':state', { status: 'uploaded', chunks: count }, generation);
        await progress(index + 1);
    }
    return { generation, media };
}

export async function restoreBackupDrafts(ctx: BackupContext, file: Blob, current: () => boolean, signal: AbortSignal, progress: RestoreProgress = async () => {}) {
    const bundle = await readLocalBundle(file, current, signal);
    const planCount = planDraftEntries(bundle.header, bundle.manifest.ownerId).length;
    const draftCount = planCount + trainingDraftEntries(bundle.header, bundle.rows).length;
    const step: BackupRestoreStep = { phase: 'media', restoredRecords: bundle.rows.length, completedMedia: 0, mediaCount: bundle.manifest.entries.filter(entry => entry.type === 'media').length, completedDrafts: 0, draftCount };
    const report = async (patch: Partial<BackupRestoreStep>) => { Object.assign(step, patch); await progress({ ...step }); };
    await report({});
    await restoreBackupMedia(ctx, bundle.manifest, bundle.chunks, current, signal, completedMedia => report({ completedMedia }));
    await report({ phase: 'drafts' });
    await restorePlanDrafts(ctx, bundle.header, bundle.manifest.ownerId, current, completedDrafts => report({ completedDrafts }));
    await restoreTrainingDrafts(ctx, bundle.header, bundle.rows, current, completed => report({ completedDrafts: planCount + completed }));
    active(current, signal);
    await report({ phase: 'finishing' });
    return { ...step, completedMediaIds: bundle.manifest.entries.filter(entry => entry.type === 'media').map(entry => entry.id) };
}

/** Restore a native file to an empty local account, retaining original IDs, revisions and times. */
export async function restoreOfflineBackup(ctx: BackupContext, file: Blob, current: () => boolean, signal: AbortSignal, progress: RestoreProgress) {
    if ((await ctx.repo.list(undefined, true)).length || (await ctx.repo.pending()).length || (await ctx.repo.conflicts()).length)
        throw Error('請還原到空白帳號，避免覆蓋現有資料。');
    const { manifest, chunks, rows, header } = await readLocalBundle(file, current, signal);
    if (header?.schemaVersion !== 2 || header.ownerId !== manifest.ownerId || rows.length !== manifest.recordCount)
        throw Error('備份來源不符。');
    for (const row of rows) {
        if (!KINDS.includes(row.kind) || row.userId !== manifest.ownerId) throw Error('備份紀錄無效。');
        if (!row.deletedAt) validateData(row.kind, row.data);
    }
    const planCount = planDraftEntries(header, manifest.ownerId).length;
    const step: BackupRestoreStep = { phase: 'media', restoredRecords: 0, completedMedia: 0, mediaCount: manifest.entries.filter(entry => entry.type === 'media').length, completedDrafts: 0, draftCount: planCount + trainingDraftEntries(header, rows).length };
    const report = async (patch: Partial<BackupRestoreStep>) => { Object.assign(step, patch); await progress({ ...step }); };
    await report({});
    const { generation, media } = await restoreBackupMedia(ctx, manifest, chunks, current, signal, completedMedia => report({ completedMedia }));
    active(current, signal);
    await report({ phase: 'records' });
    await ctx.repo.snapshot(rows.map(row => ({ ...row, userId: ctx.user.id })), '0');
    await report({ phase: 'drafts', restoredRecords: rows.length });
    await restorePlanDrafts(ctx, header, manifest.ownerId, current, completedDrafts => report({ completedDrafts }));
    await restoreTrainingDrafts(ctx, header, rows, current, completed => report({ completedDrafts: planCount + completed }));
    await report({ phase: 'finishing' });
    await ctx.repo.meta(cacheKey, { file, cursor: '0', privacyGeneration: generation }, generation);
    await ctx.repo.meta('offline-native-restore', { file, privacyGeneration: generation }, generation);
    active(current, signal);
    return { ...step, status: 'completed', recordCount: rows.length, mediaCount: media.length, completedMediaIds: media.map(entry => entry.id), backupCreatedAt: manifest.createdAt };
}

/** Finish the same native restore before ordinary sync can read the empty server account. */
export async function finishOfflineRestoreSync(ctx: BackupContext, current: () => boolean) {
    if (!navigator.onLine) return;
    const pending = await ctx.repo.meta<{ file: Blob; privacyGeneration: number }>('offline-native-restore');
    if (!pending?.file) return;
    const generation = await ctx.repo.meta<number>('privacyGeneration') || 0;
    if (pending.privacyGeneration !== generation) return;
    active(current);
    await restoreDriveBundle(ctx as UIContext, pending.file, current, new AbortController().signal);
    active(current);
    await ctx.repo.meta('offline-native-restore', null, generation);
}
