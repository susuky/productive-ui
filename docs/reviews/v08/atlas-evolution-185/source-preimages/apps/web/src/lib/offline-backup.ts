import { BACKUP_CHUNK_BYTES, readBackupFileHeader, readBackupFileChunks, writeBackupEntry, writeBackupFile, type BackupEntry, type BackupManifest } from '../../../../packages/domain/backup-manifest.ts';
import { id, KINDS, type RecordRow } from '../../../../packages/domain/types.ts';
import type { UIContext } from './context.ts';
import { nativeBridge } from './api.ts';
import { localMediaBlob } from './media.ts';
import { stageDriveFile } from './google-drive-bundle.ts';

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
            await ctx.repo.meta(cacheKey, { file: staged.file, cursor, privacyGeneration: generation }, generation);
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

/** Same native frames and chunk container; only saved local records replace their snapshot rows. */
export async function createOfflineBackup(ctx: BackupContext, current: () => boolean, signal: AbortSignal, progress: (value: number) => void) {
    const [cached, cursor, privacyGeneration, localRows, conflicts] = await Promise.all([
        ctx.repo.meta<CachedBundle>(cacheKey), ctx.repo.meta('cursor'), ctx.repo.meta<number>('privacyGeneration'),
        ctx.repo.list(undefined, true), ctx.repo.conflicts(),
    ]);
    active(current, signal);
    if (conflicts.length) throw Error('請先處理同步衝突，再建立完整備份。');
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
    const encoder = new TextEncoder();
    async function* frames() {
        yield encoder.encode(JSON.stringify({ type: 'header', value: { ...header, ownerId: ctx.user.id } }) + '\n');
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
