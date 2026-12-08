from pathlib import Path
r=Path('.artifacts/actual-refinement-308/atlas/atlas-source')
p=r/'apps/web/src/lib/offline-backup.ts'
s=p.read_text()
start=s.index('async function restoreTrainingDrafts(')
end=s.index('\n/** Keep the native container', start)
s=s[:start]+"""function trainingDraftEntries(header: any, rows: RecordRow[]) {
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
""" +s[end:]
start=s.index('async function restorePlanDrafts(')
end=s.index('\n/** Finish the same native restore', start)
s=s[:start]+"""function planDraftEntries(header: any, sourceOwner: string) {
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
""" +s[end:]
p.write_text(s)
print('Updated restore progress at actual media and draft write boundaries.')
