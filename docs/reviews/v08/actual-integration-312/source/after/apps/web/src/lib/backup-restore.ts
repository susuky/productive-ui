import { stableId } from '../../../../packages/domain/stable-id.ts';
import { readBackupFileChunks, type BackupManifest } from '../../../../packages/domain/backup-manifest.ts';
import type { UIContext } from './context.ts';
import { nativeBridge } from './api.ts';
import { restoreOfflineBackup, restoreBackupDrafts, type BackupRestoreStep } from './offline-backup.ts';
import { t } from './i18n.ts';

export type RestoreSelection = { file: File; manifest: BackupManifest; offset: number };
export type BundleRestoreState = {
    ownerId: string; generation: number; requestId: string; backupId: string; fileName: string;
    backupCreatedAt: string; status: 'running' | 'paused' | 'failed' | 'completed';
    phase: 'reading' | 'uploading' | BackupRestoreStep['phase'] | 'completed';
    recordCount: number; restoredRecords: number; mediaCount: number; completedMedia: number;
    draftCount: number | null; completedDrafts: number; receivedChunks: number; totalChunks: number;
    error?: string;
};
// The server restore job owns record application. This remembers its unfinished client stages.
const restoreKey = 'backup-bundle-restore';
const networkFailure = /Failed to fetch|NetworkError|fetch failed|Load failed/i;
const active = (current: () => boolean, signal: AbortSignal) => {
    if (!current() || signal.aborted) throw new DOMException('Aborted', 'AbortError');
};
const base64 = (bytes: Uint8Array) => {
    let value = '';
    for (let i = 0; i < bytes.length; i += 16384) value += String.fromCharCode(...bytes.subarray(i, i + 16384));
    return btoa(value);
};

export async function readBundleRestore(ctx: UIContext, refreshServer = false): Promise<BundleRestoreState | null> {
    let state = await ctx.repo.meta<BundleRestoreState>(restoreKey);
    if (!state || state.ownerId !== ctx.user.id || state.generation !== (ctx.privacyGeneration || 0)) return null;
    // A prior view or browser may have closed before its abort handler ran.
    if (state.status === 'running') state = { ...state, status: 'paused' };
    if (refreshServer && navigator.onLine && state.status !== 'completed') {
        // The same server job may finish its record stage after this view closes.
        // Original media and unfinished drafts still need this file on this device.
        const server = await ctx.api.request('/v1/backups/restore/' + state.requestId).catch(() => null);
        if (server?.status === 'completed' && state.restoredRecords < state.recordCount) {
            state = { ...state, restoredRecords: state.recordCount, phase: 'media', receivedChunks: server.received?.length || state.receivedChunks, totalChunks: server.totalChunks || state.totalChunks };
            await ctx.repo.meta(restoreKey, state, state.generation);
        }
    }
    return state;
}

export async function restoreBundle(
    ctx: UIContext, selection: RestoreSelection, current: () => boolean, signal: AbortSignal,
    update: (state: BundleRestoreState) => void,
) {
    const { file, manifest, offset } = selection;
    const requestId = stableId('backup-restore', JSON.stringify([ctx.user.id, manifest.checksum]));
    const previous = await readBundleRestore(ctx);
    const state: BundleRestoreState = previous?.requestId === requestId ? { ...previous, status: 'running', error: undefined } : {
        ownerId: ctx.user.id, generation: ctx.privacyGeneration || 0, requestId, backupId: manifest.id,
        fileName: file.name, backupCreatedAt: manifest.createdAt, status: 'running', phase: 'reading',
        recordCount: manifest.recordCount, restoredRecords: 0,
        mediaCount: manifest.entries.filter(entry => entry.type === 'media').length, completedMedia: 0,
        draftCount: null, completedDrafts: 0, receivedChunks: 0, totalChunks: 0,
    };
    const save = async (patch: Partial<BundleRestoreState>) => {
        Object.assign(state, patch);
        await ctx.repo.meta(restoreKey, { ...state }, state.generation);
        if (current()) update({ ...state });
    };
    const localProgress = async (step: BackupRestoreStep) => { active(current, signal); await save(step); };
    const finish = async () => {
        active(current, signal);
        await ctx.refresh();
        active(current, signal);
        await save({ status: 'completed', phase: 'completed' });
    };
    const restoreLocal = async () => {
        const restored = await restoreOfflineBackup(ctx, file, current, signal, localProgress);
        active(current, signal);
        await save({ restoredRecords: restored.recordCount, completedMedia: restored.completedMedia,
            mediaCount: restored.mediaCount, completedDrafts: restored.completedDrafts, draftCount: restored.draftCount });
        await finish();
    };
    try {
        active(current, signal);
        await save({ status: 'running', phase: 'reading', error: undefined });
        if (!nativeBridge() && !navigator.onLine) { await restoreLocal(); return; }
        if ((await ctx.repo.pending()).length || (await ctx.repo.conflicts()).length)
            throw Error(t('請先處理本機待同步資料與衝突。'));
        active(current, signal);
        const path = '/v1/backups/restore/' + requestId;
        let server;
        try {
            server = await ctx.api.request('/v1/backups/restore', 'POST', { requestId, manifest }, { signal });
        } catch (failure: any) {
            if (!nativeBridge() && !failure.status && networkFailure.test(failure.message)) { await restoreLocal(); return; }
            throw failure;
        }
        active(current, signal);
        const received = new Set<string>(server.status === 'failed' ? [] : server.received || []);
        await save({ phase: 'uploading', receivedChunks: received.size, totalChunks: server.totalChunks || 0 });
        for await (const chunk of readBackupFileChunks(file, manifest, offset)) {
            active(current, signal);
            if (!received.has(chunk.sha256)) {
                await ctx.api.request(`${path}/chunks/${chunk.sha256}`, 'PUT', { base64: base64(chunk.bytes) }, { signal });
                received.add(chunk.sha256);
            }
            active(current, signal);
            await save({ receivedChunks: received.size });
        }
        server = await ctx.api.request(path + '/complete', 'POST', {}, { signal });
        active(current, signal);
        await save({ phase: 'records' });
        while (['queued', 'running'].includes(server.status)) {
            await new Promise<void>(resolve => setTimeout(resolve, 1500));
            active(current, signal);
            server = await ctx.api.request(path, 'GET', undefined, { signal });
        }
        if (server.status !== 'completed') throw Error(server.error || t('還原尚未完成，重新選取同一檔案即可接續。'));
        active(current, signal);
        await ctx.sync();
        active(current, signal);
        await save({ restoredRecords: manifest.recordCount, phase: 'media' });
        await restoreBackupDrafts(ctx, file, current, signal, localProgress);
        await finish();
    } catch (failure: any) {
        await save({ status: failure.name === 'AbortError' ? 'paused' : 'failed', error: failure.name === 'AbortError' ? undefined : failure.message });
        throw failure;
    }
}
