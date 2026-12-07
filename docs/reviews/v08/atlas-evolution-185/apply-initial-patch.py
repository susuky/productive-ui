from pathlib import Path
import json
P=Path('/home/nvidia/ping/productive-ui')
D=P/'docs/reviews/v08/atlas-evolution-185'
S=P/'.artifacts/atlas-evolution-185/source'
def edit(rel, transform):
    path=S/rel
    original=path.read_text()
    changed=transform(original)
    assert changed!=original, rel
    path.write_text(changed)
def replace_once(source, old, new):
    assert source.count(old)==1, (source.count(old),old[:100])
    return source.replace(old,new,1)

def backup(source):
    source=source.replace("import { stageDriveFile } from './google-drive-bundle.ts';", "import { stageDriveFile, restoreDriveBundle } from './google-drive-bundle.ts';\nimport { IndexedRepository } from '../../../../packages/storage/repository.ts';\nimport { validateData } from '../../../../packages/domain/validate.ts';")
    source=source.replace("/** Same native frames and chunk container; only saved local records replace their snapshot rows. */", """/** The native header can carry this device's unsaved plan forms alongside the saved rows. */
async function planDrafts(ctx: BackupContext) {
    if (!(ctx.repo instanceof IndexedRepository)) return [];
    const prefix = 'plan-form:v1:' + ctx.user.id + ':';
    const generation = await ctx.repo.meta<number>('privacyGeneration') || 0;
    return ctx.repo.transaction(['meta'], 'readonly', tx => new Promise<any[]>((resolve, reject) => {
        const request = tx.objectStore('meta').getAll(IDBKeyRange.bound(prefix, prefix + '\\uffff'));
        request.onsuccess = () => resolve(request.result.filter(entry => entry.value?.ownerId === ctx.user.id && entry.value.generation === generation));
        request.onerror = () => reject(request.error);
    }));
}

/** Keep the native container and every server frame; merge current saved rows and local plan forms. */""")
    source=source.replace("    const encoder = new TextEncoder();\n    async function* frames() {", "    const drafts = await planDrafts(ctx);\n    const encoder = new TextEncoder();\n    async function* frames() {")
    source=source.replace("{ ...header, ownerId: ctx.user.id }", "{ ...header, ownerId: ctx.user.id, planDrafts: drafts }")
    return source+"""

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

async function restorePlanDrafts(ctx: BackupContext, header: any, sourceOwner: string, current: () => boolean) {
    const generation = await ctx.repo.meta<number>('privacyGeneration') || 0;
    for (const entry of header?.planDrafts || []) {
        const draft = entry.value;
        if (!entry.key.startsWith('plan-form:v1:' + sourceOwner + ':') || draft?.ownerId !== sourceOwner) continue;
        active(current);
        const key = 'plan-form:v1:' + ctx.user.id + ':' + draft.sourceId;
        await ctx.repo.meta(key, { ...draft, ownerId: ctx.user.id, generation }, generation);
    }
}

export async function restoreBackupDrafts(ctx: BackupContext, file: Blob, current: () => boolean, signal: AbortSignal) {
    const bundle = await readLocalBundle(file, current, signal);
    await restorePlanDrafts(ctx, bundle.header, bundle.manifest.ownerId, current);
}

/** Restore a native file to an empty local account, retaining original IDs, revisions and times. */
export async function restoreOfflineBackup(ctx: BackupContext, file: Blob, current: () => boolean, signal: AbortSignal, progress: (value: number) => void) {
    if ((await ctx.repo.list(undefined, true)).length || (await ctx.repo.pending()).length || (await ctx.repo.conflicts()).length)
        throw Error('請還原到空白帳號，避免覆蓋現有資料。');
    const { manifest, chunks, rows, header } = await readLocalBundle(file, current, signal);
    if (header?.schemaVersion !== 2 || header.ownerId !== manifest.ownerId || rows.length !== manifest.recordCount)
        throw Error('備份來源不符。');
    for (const row of rows) {
        if (!KINDS.includes(row.kind) || row.userId !== manifest.ownerId) throw Error('備份紀錄無效。');
        if (!row.deletedAt) validateData(row.kind, row.data);
    }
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
        progress((index + 1) / (media.length + 1));
    }
    active(current, signal);
    await ctx.repo.snapshot(rows.map(row => ({ ...row, userId: ctx.user.id })), '0');
    await restorePlanDrafts(ctx, header, manifest.ownerId, current);
    await ctx.repo.meta(cacheKey, { file, cursor: '0', privacyGeneration: generation }, generation);
    await ctx.repo.meta('offline-native-restore', { file, privacyGeneration: generation }, generation);
    progress(1);
    return { status: 'completed', recordCount: rows.length, mediaCount: media.length, completedMedia: media.map(entry => entry.id), backupCreatedAt: manifest.createdAt };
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
"""
edit('apps/web/src/lib/offline-backup.ts',backup)

def component(source):
    source=source.replace("createOfflineBackup, downloadLocalBackup, prepareOfflineBackup", "createOfflineBackup, downloadLocalBackup, prepareOfflineBackup, restoreOfflineBackup, restoreBackupDrafts")
    source=source.replace("getPreferences, dateTime", "dateTime, fileSize")
    start=source.index('const bytesLabel =')
    end=source.index('\n',start)
    source=source[:start]+source[end+1:]
    source=source.replace('bytesLabel(backup.summary.totalBytes)','fileSize(backup.summary.totalBytes)')
    source=replace_once(source,"        if (!nativeBridge() && !navigator.onLine) {\n            const backup", """        if (!nativeBridge()) {
            if (navigator.onLine) {
                await ctx.sync(); if (!current()) return;
                const [operations, conflicts] = await Promise.all([ctx.repo.pending(), ctx.repo.conflicts()]);
                if (operations.length || conflicts.length) throw Error(t('請先完成同步並處理衝突，再備份。'));
                const media = await uploadPendingMedia(ctx, current); if (!current()) return;
                if (media.pending || media.failed) throw Error(t('附件尚未上傳完成，請重試。'));
                await prepareOfflineBackup(ctx, current); if (!current()) return;
            }
            const backup""")
    source=replace_once(source,"        if (!selection) return; const requestId", """        if (!selection) return;
        if (!nativeBridge() && !navigator.onLine) {
            const restored = await restoreOfflineBackup(ctx, selection.file, current, signal, setProgress);
            await ctx.refresh();
            if (current()) { setRestoreState(restored); setSelection(null); }
            return;
        }
        const requestId""")
    source=replace_once(source,"        await ctx.sync(); if (current()) {\n            const recordCount", """        await ctx.sync(); if (current()) {
            await restoreBackupDrafts(ctx, selection.file, current, signal);
            if (!current()) return;
            const recordCount""")
    return source
edit('apps/web/src/components/BackupBundles.tsx',component)

def app(source):
    needle="        if (this.syncClient !== client) return false;\n        await client.sync();"
    replacement="""        if (this.syncClient !== client) return false;
        if (repo && this.state.user && !nativeBridge()) {
            const { finishOfflineRestoreSync } = await import('./lib/offline-backup.ts');
            try {
                await finishOfflineRestoreSync({ repo, api: this.api, user: this.state.user }, () => sameAccount() && this.syncClient === client);
            } catch (error: any) {
                if (sameAccount()) {
                    client.lastResult = { ...client.lastResult, state: 'failed', retryable: true };
                    this.setState({ status: '同步待重試' });
                }
                return false;
            }
        }
        if (this.syncClient !== client) return false;
        await client.sync();"""
    return replace_once(source,needle,replacement)
edit('apps/web/src/App.tsx',app)

def logger(source):
    return replace_once(source,'    return <tbody data-reorder-id={draft.id} hidden={hidden} data-next-set={next||undefined}>',"""    return <tbody data-reorder-id={draft.id} hidden={hidden} data-next-set={next||undefined} onBlurCapture={event => {
        if (previouslyRecorded && !recorded && event.target instanceof HTMLElement && event.target.matches('input,select,textarea')) void record();
    }}>""")
edit('apps/web/src/components/SetLogger.tsx',logger)

def logger_css(source):
    source=source.replace("grid-template-columns: 44px minmax(0,1.1fr) minmax(0,.8fr) minmax(0,1.1fr);","grid-template-columns: minmax(44px,max-content) minmax(0,1.1fr) minmax(0,.8fr) minmax(0,1.1fr);")
    source=source.replace("grid-template-columns: max(44px,2em) minmax(0,1fr) minmax(0,1fr);","grid-template-columns: minmax(44px,max-content) minmax(0,1fr) minmax(0,1fr);")
    source=source.replace(".routine-block .set-complete-label{display:block;font-size:.75rem;line-height:1.1;color:inherit;margin-top:2px}",".routine-block .set-complete-label{display:block;font-size:.75rem;line-height:1.1;color:inherit;margin-top:2px;white-space:nowrap;padding-inline:.2em}")
    return source
edit('apps/web/src/components/SetLogger.css',logger_css)

def shell(source):
    source=source.replace("gap: .75rem; min-block-size: 2.75rem; padding: .5625rem .875rem;", "gap: .5rem; min-block-size: 2.75rem; padding: .5625rem .5rem;")
    source=source.replace(".sidebar nav a svg, .sidebar-settings-row > a svg", ".sidebar nav a { flex-wrap: wrap; overflow-wrap: anywhere; }\n.sidebar nav a svg, .sidebar-settings-row > a svg",1)
    source=source.replace(".mobile-nav {display:flex;gap:4px;padding-inline:2px}", ".mobile-nav {display:flex;flex-wrap:wrap;gap:4px;padding-inline:4px}")
    source=source.replace(".mobile-nav a,.mobile-nav .mobile-more {flex:1 1 auto;min-inline-size:max-content;padding-inline:0;", ".mobile-nav a,.mobile-nav .mobile-more {flex:1 1 auto;min-inline-size:max-content;padding-inline:.2em;")
    return source
edit('apps/web/src/styles/shell.css',shell)

def names(source):
    source=replace_once(source,"    if (names) add(exercise.name, names[0], names[1], exercise.id === '0327' ? ['Chest-supported dumbbell row', 'Chest supported row', '胸靠椅啞鈴划船'] : []);", """    const aliases = exercise.id === '0327' ? ['Chest-supported dumbbell row', 'Chest supported row', '胸靠椅啞鈴划船']
        : exercise.id === '0381' ? ['Dumbbell reverse lunge', 'Reverse lunge', 'Reverse lunges', '啞鈴反向弓箭步'] : [];
    const title = exercise.name.replace(/\\b[a-z]/g, letter => letter.toUpperCase());
    if (names) add(title, names[0], names[1], aliases);""")
    return source
edit('apps/web/src/lib/exercise-names.ts',names)

def exercises(source):
    source=source.replace("import { t } from './i18n.ts';", "import { t } from './i18n.ts';\nimport { coachText as c } from './coach-copy.ts';")
    source=source.replace("        return [row.id, { aliases, equipment: t(text(row.data.equipment) || text(fallback?.equipment)),", """        const equipment = text(row.data.equipment) || text(fallback?.equipment);
        const shownEquipment = equipment === '單槓' ? c('單槓', 'Pull-up bar', '懸垂バー')
            : equipment === '雙槓' ? c('雙槓', 'Parallel bars', '平行棒')
            : equipment === '羅馬椅' ? c('羅馬椅', 'Roman chair', 'ローマンチェア') : t(equipment);
        return [row.id, { aliases, equipment: shownEquipment,""")
    return source
edit('apps/web/src/lib/exercises.ts',exercises)

edit('apps/web/src/lib/preferences.ts',lambda s:s+"""
/** Use a readable unit for small original attachments as well as full bundles. */
export function fileSize(bytes: number) {
    const index = bytes >= 1024 ** 3 ? 3 : bytes >= 1024 ** 2 ? 2 : bytes >= 1024 ? 1 : 0;
    return number(bytes / 1024 ** index, index ? 1 : 0) + ' ' + ['B', 'KiB', 'MiB', 'GiB'][index];
}
""")
edit('apps/web/src/components/MediaAttachments.tsx',lambda s:s.replace("import { t } from '../lib/i18n.ts';","import { t } from '../lib/i18n.ts';\nimport { fileSize } from '../lib/preferences.ts';").replace("{(asset.data.byteLength / 1024 ** 2).toFixed(1)} MB","{fileSize(asset.data.byteLength)}"))
print('Applied isolated frontend patch: 10 files')
