import * as React from 'react';
import { id } from '../../../../packages/domain/types.ts';
import { readBackupFileHeader, validateBackupPolicy, type BackupPolicy } from '../../../../packages/domain/backup-manifest.ts';
import type { UIContext } from '../lib/context.ts';
import { Button } from './ui.tsx';
import { nativeBridge } from '../lib/api.ts';
import { uploadPendingMedia } from '../lib/media.ts';
import { createOfflineBackup, downloadLocalBackup } from '../lib/offline-backup.ts';
import { dateTime, fileSize } from '../lib/preferences.ts';
import { t } from '../lib/i18n.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import { backupContentsMessage, backupDownloadMessage } from '../lib/backup-copy.ts';
import { readBundleRestore, restoreBundle, type RestoreSelection, type BundleRestoreState } from '../lib/backup-restore.ts';
import { GoogleDriveBackup } from './GoogleDriveBackup.tsx';
import './BackupBundles.css';

const statusLabel = (status: string) => ({ ready: '可下載', completed: '已完成', queued: '等待執行', running: '處理中', failed: '未完成，可重試', cancelled: '已取消', expired: '已過期', uploading: '正在上傳' }[status] || status);
const networkFailure = /Failed to fetch|NetworkError|fetch failed|Load failed/i;
type BackupItem = { id: string; status: string; createdAt: string; error?: string; summary?: { mediaCount: number; recordCount: number; mode: string; totalBytes: number; newBytes: number } };

const restorePhase = (phase: BundleRestoreState['phase']) => ({
    reading: c('正在讀取備份', 'Reading backup', 'バックアップを読み込み中'),
    uploading: c('正在傳送備份', 'Transferring backup', 'バックアップを転送中'),
    records: c('正在還原紀錄', 'Restoring records', '記録を復元中'),
    media: c('正在儲存原始附件', 'Saving original attachments', '元の添付ファイルを保存中'),
    drafts: c('正在還原未完成草稿', 'Restoring unfinished drafts', '未完成の下書きを復元中'),
    finishing: c('正在完成還原', 'Finishing restore', '復元を完了中'),
    completed: c('還原已完成', 'Restore complete', '復元が完了しました'),
}[phase]);

/** File-system-backed downloads keep videos out of JavaScript's heap. */
async function downloadBundle(ctx: UIContext, backup: BackupItem, current: () => boolean, signal: AbortSignal, progress: (n: number) => void) {
    const name = `training-atlas-${backup.id}.atlas`, bridge = nativeBridge();
    if (bridge) { await bridge.downloadBackupFile({ backupId: backup.id, name }); return; }
    const directory = (navigator.storage as any)?.getDirectory ? await (navigator.storage as any).getDirectory() : null;
    let handle: any = null, tempName = '';
    if (!current() || signal.aborted) return;
    if (!handle && directory) { tempName = 'atlas-backup-' + backup.id; handle = await directory.getFileHandle(tempName, { create: true }); }
    if (!handle && !ctx.api.token) { const link = document.createElement('a'); link.href = ctx.api.base + `/v1/backups/${backup.id}/file`; link.download = name; link.click(); return; }
    const response = await fetch(ctx.api.base + `/v1/backups/${backup.id}/file`, { credentials: 'include', signal, headers: { 'x-atlas-account': ctx.user.id, ...(ctx.api.token ? { authorization: 'Bearer ' + ctx.api.token } : {}) } });
    if (!response.ok) throw Error((await response.json().catch(() => ({}))).message || t('備份下載失敗，請重試。'));
    if (!response.body || response.headers.get('content-type')?.split(';')[0] !== 'application/octet-stream') throw Error(t('備份下載格式無效。'));
    const expected = Number(response.headers.get('content-length')), reader = response.body.getReader(), writer = handle ? await handle.createWritable() : null, blocks: Uint8Array[] = []; let total = 0;
    try {
        while (true) { const next = await reader.read(); if (next.done) break; if (!current() || signal.aborted) throw new DOMException('Aborted', 'AbortError'); total += next.value.length;
            if (writer) await writer.write(next.value); else { if (total > 32 * 1024 ** 2) throw Error(t('此瀏覽器無法串流儲存大型備份，請使用支援檔案儲存的瀏覽器。')); blocks.push(next.value); }
            if (expected > 0) progress(total / expected);
        }
        if (expected > 0 && total !== expected) throw Error(t('備份下載不完整，請重試。'));
        await writer?.close();
        if (current()) { const blob = handle ? await handle.getFile() : new Blob(blocks as BlobPart[], { type: 'application/octet-stream' }), url = URL.createObjectURL(blob), link = document.createElement('a'); link.href = url; link.download = name; link.click(); setTimeout(() => { URL.revokeObjectURL(url); if (tempName) void directory.removeEntry(tempName).catch(() => {}); }, 60000); }
    } catch (error) { await writer?.abort().catch(() => {}); if (tempName) await directory.removeEntry(tempName).catch(() => {}); throw error; }
    finally { await reader.cancel().catch(() => {}); }
}

export function BackupBundles({ ctx }: { ctx: UIContext }) {
    const [backups, setBackups] = React.useState<BackupItem[]>([]), [policy, setPolicy] = React.useState<BackupPolicy | null>(null), [selection, setSelection] = React.useState<RestoreSelection | null>(null), [restoreState, setRestoreState] = React.useState<BundleRestoreState | null>(null), [busy, setBusy] = React.useState(''), [error, setError] = React.useState(''), [loadError, setLoadError] = React.useState(''), [notice, setNotice] = React.useState(''), [progress, setProgress] = React.useState(0);
    const live = React.useRef(ctx), mounted = React.useRef(false), pending = React.useRef(false), controller = React.useRef<AbortController>(); live.current = ctx;
    const capture = () => { const owner = ctx; return () => mounted.current && live.current.repo === owner.repo && live.current.user.id === owner.user.id && live.current.privacyGeneration === owner.privacyGeneration && owner.api.accountId === owner.user.id; };
    const load = async (current: () => boolean) => { const response = await ctx.api.request('/v1/backups'); if (current()) { setBackups(response.backups || []); setLoadError(message => networkFailure.test(message) ? '' : message); } };
    const queuedBackup = backups.some(backup => ['queued', 'running'].includes(backup.status));
    React.useEffect(() => { mounted.current = true; return () => { mounted.current = false; controller.current?.abort(); }; }, [ctx.repo, ctx.user.id, ctx.privacyGeneration]);
    React.useEffect(() => {
        const current = capture();
        void readBundleRestore(ctx, true).then(state => { if (current() && !pending.current) setRestoreState(state); }).catch(failure => { if (current()) setLoadError(failure.message); });
    }, [ctx.repo, ctx.user.id, ctx.privacyGeneration]);

    React.useEffect(() => { let timer: ReturnType<typeof setTimeout>, dead = false, failures = 0; const current = capture();
        const poll = async () => { if (dead || !current()) return; try { if (navigator.onLine && document.visibilityState !== 'hidden') { await load(() => !dead && current()); failures = 0; } } catch (failure: any) { if (current()) setLoadError(failure.message); failures++; } if (!dead) timer = setTimeout(poll, Math.min(60000, (queuedBackup ? 1000 : 5000) * 2 ** Math.min(failures, 4)) + (queuedBackup ? 0 : Math.random() * 1000)); };
        const loadPolicy = () => ctx.api.request('/v1/backups/settings').then(value => { if (current()) setPolicy(value); }).catch(failure => { if (current()) setLoadError(failure.message); });
        void poll(); if (navigator.onLine) void loadPolicy();
        const online = () => { clearTimeout(timer); void poll(); if (navigator.onLine) void loadPolicy(); }; window.addEventListener('online', online);
        return () => { dead = true; clearTimeout(timer); window.removeEventListener('online', online); };
    }, [ctx.repo, ctx.user.id, ctx.privacyGeneration, queuedBackup]);
    const run = async (action: string, work: (current: () => boolean, signal: AbortSignal) => Promise<void>) => { if (pending.current) return; pending.current = true; const current = capture(), abort = new AbortController(); controller.current = abort; setBusy(action); setError(''); setLoadError(''); setNotice(''); setProgress(0); try { await work(current, abort.signal); } catch (failure: any) { if (current() && failure.name !== 'AbortError') setError(failure.message); } finally { pending.current = false; if (current()) setBusy(''); } };
    const create = () => run('create', async (current, signal) => {
        if (!nativeBridge()) {
            const picker = (window as Window & { showSaveFilePicker?: (options: { suggestedName: string }) => Promise<FileSystemFileHandle> }).showSaveFilePicker;
            let handle: FileSystemFileHandle | undefined;
            if (picker) {
                try { handle = await picker.call(window, { suggestedName: `training-atlas-${new Date().toISOString().slice(0, 10)}.atlas` }); }
                catch (failure) {
                    const name = (failure as Error).name;
                    if (name === 'AbortError') return;
                    if (name !== 'SecurityError' && name !== 'NotAllowedError') throw failure;
                }
            }
            if (!current() || signal.aborted) return;
            const backup = await createOfflineBackup(ctx, current, signal, setProgress);
            if (current()) {
                if (handle) {
                    const writable = await handle.createWritable();
                    try {
                        await writable.write(backup.file);
                        if (!current() || signal.aborted) { await writable.abort(); return; }
                        await writable.close();
                    } catch (failure) { await writable.abort().catch(() => {}); throw failure; }
                    if (current()) setNotice(c('完整備份已儲存。', 'Complete backup saved.', '完全バックアップを保存しました。'));
                } else {
                    downloadLocalBackup(backup.file, backup.name);
                    setNotice(backupDownloadMessage(backup.recordCount));
                }
            }
            return;
        }
        await ctx.sync(); if (!current()) return; const [operations, conflicts] = await Promise.all([ctx.repo.pending(), ctx.repo.conflicts()]); if (!current()) return;
        if (operations.length || conflicts.length) throw Error(t('請先完成同步並處理衝突，再備份。')); const media = await uploadPendingMedia(ctx, current); if (!current()) return; if (media.pending || media.failed) throw Error(t('附件尚未上傳完成，請重試。'));
        const key = 'backup-bundle-create', stored = await ctx.repo.meta<any>(key), request = stored?.userId === ctx.user.id ? stored : { userId: ctx.user.id, requestId: id(), mode: policy?.mode || 'incremental' }; await ctx.repo.meta(key, request); if (!current()) return;
        const response = await ctx.api.request('/v1/backups', 'POST', { requestId: request.requestId, mode: request.mode, reuseUnchanged: true }); if (!current()) return; if (!response.id) throw Error(t('備份要求尚未確認，請重試。')); await ctx.repo.meta(key, null); await load(current); if (current()) setNotice(response.reused && response.status === 'ready' ? t('備份已是最新。') : '');
    });
    const choose = (file: File) => run('select', async current => {
        const header = await readBackupFileHeader(file);
        if (current()) {
            setSelection({ file, ...header });
            setRestoreState(state => state?.backupId === header.manifest.id ? state : null);
        }
    });
    const restore = () => run('restore', async (current, signal) => {
        if (!selection) return;
        await restoreBundle(ctx, selection, current, signal, setRestoreState);
        if (current()) setSelection(null);
    });
    const changePolicy = (patch: Partial<BackupPolicy>) => { if (policy) setPolicy({ ...policy, ...patch }); };
    const displayedError = error || loadError;
    const restoreStatus = restoreState && <div className="backup-restore-status" data-restore-status={restoreState.status} data-restore-phase={restoreState.phase}>
                <p role="status"><strong>{restoreState.status === 'completed'
                    ? c('已還原', 'Restored', '復元完了')
                    : busy === 'restore' ? restorePhase(restoreState.phase)
                    : c('還原未完成', 'Restore incomplete', '復元は未完了です')}</strong></p>
                {restoreState.status !== 'completed' && busy !== 'restore' && <p>{restorePhase(restoreState.phase)} · {c('選擇同一個備份檔案即可接續。', 'Choose the same backup file to resume.', '同じバックアップファイルを選択して再開できます。')}</p>}
                <dl className="backup-restore-counts">
                    <div><dt>{c('紀錄', 'Records', '記録')}</dt><dd>{restoreState.status === 'completed' ? restoreState.restoredRecords : restoreState.restoredRecords + '/' + restoreState.recordCount}</dd></div>
                    <div><dt>{c('附件', 'Files', '添付')}</dt><dd>{restoreState.status === 'completed' ? restoreState.completedMedia : restoreState.completedMedia + '/' + restoreState.mediaCount}</dd></div>
                    <div><dt>{c('草稿', 'Drafts', '下書き')}</dt><dd>{restoreState.draftCount === null ? c('待還原', 'Pending', '待機中') : restoreState.status === 'completed' ? restoreState.completedDrafts : restoreState.completedDrafts + '/' + restoreState.draftCount}</dd></div>
                </dl>
                {busy === 'restore' && <progress aria-label={restorePhase(restoreState.phase)}/>}
                {restoreState.error && !error && <p role="alert" className="error-box">{t(restoreState.error)}</p>}
                <details className="backup-restore-details"><summary>{c('還原詳情', 'Restore details', '復元の詳細')}</summary>
                <p className="small backup-restore-file">{restoreState.fileName}</p>

                    <p><time dateTime={restoreState.backupCreatedAt}>{dateTime(restoreState.backupCreatedAt)}</time></p>
                    <p>{restoreState.receivedChunks}/{restoreState.totalChunks} {t('已驗證區塊')}</p>
                </details>
            </div>;
    return <section className="panel backup-bundles"><h2 className="sr-only">{t('完整備份')}</h2>
        <div className="button-row"><Button kind="primary" disabled={!!busy} onClick={create}>{nativeBridge() ? t('建立備份') : c('下載目前完整備份','Download current backup','現在のバックアップをダウンロード')}</Button></div>
        {displayedError && <p role="alert" className="error-box">{networkFailure.test(displayedError) ? (navigator.onLine ? t('連接失敗，請重試。') : c('離線，連線後可使用備份。', 'Offline. Connect to use backups.', 'オフラインです。接続するとバックアップを利用できます。')) : t(displayedError)}</p>}{notice && <p role="status">{notice}</p>}{busy && busy !== 'restore' && <p role="status">{t('處理中')} {progress > 0 && `${Math.round(progress * 100)}%`}</p>}{busy && busy !== 'restore' && progress > 0 && <progress value={progress} max="1" aria-label={t('備份處理進度')}/>}
        {restoreState?.status === 'completed' && restoreStatus}
        <details className="backup-restore-entry" open={restoreState && restoreState.status !== 'completed' ? true : undefined}><summary>{t('從完整備份還原')}</summary>
            {restoreState?.status !== 'completed' && restoreStatus}
            {(!restoreState || restoreState.status !== 'completed') && <p className="small">{c('還原至空白帳號。','Restore into an empty account.','空のアカウントに復元します。')}</p>}
            <label className="field"><span>{t('選擇完整備份')}</span><input type="file" accept=".atlas,application/octet-stream" disabled={!!busy} onChange={event => { const file = event.target.files?.[0]; if (file) void choose(file); event.target.value = ''; }}/></label>
            {selection && <div className="backup-restore-selection"><p>{selection.file.name} · {dateTime(selection.manifest.createdAt)} · {backupContentsMessage(selection.manifest.recordCount, selection.manifest.entries.filter(entry => entry.type === 'media').length)}</p><Button kind="primary" disabled={!!busy} onClick={restore}>{t('確認還原或接續')}</Button></div>}
        </details>
        <details className="backup-history"><summary>{c('已保存的備份','Saved backups','保存済みバックアップ')}<span>{backups.length}</span></summary><div className="button-row"><Button disabled={!!busy || !navigator.onLine} onClick={() => run('refresh', async current => load(current))}>{t('更新備份清單')}</Button></div><div className="backup-bundles-list">{backups.slice(0, 20).map(backup => <article key={backup.id}><div><strong>{dateTime(backup.createdAt)}</strong><span>{t(statusLabel(backup.status))}</span>{backup.summary && <small>{backupContentsMessage(backup.summary.recordCount, backup.summary.mediaCount)} · {fileSize(backup.summary.totalBytes)}</small>}{backup.error && <p className="error-box">{t(backup.error)}</p>}</div><div className="button-row">{backup.status === 'ready' && <Button disabled={!!busy} onClick={() => { void run('download', (current, signal) => downloadBundle(ctx, backup, current, signal, setProgress)); }}>{c('下載這份','Download this copy','このコピーをダウンロード')}</Button>}{['queued', 'running'].includes(backup.status) && <Button disabled={!!busy} onClick={() => run('cancel', async current => { await ctx.api.request(`/v1/backups/${backup.id}/cancel`, 'POST', {}); if (current()) await load(current); })}>{t('取消備份')}</Button>}</div></article>)}</div><GoogleDriveBackup ctx={ctx}/></details>
        {policy && <details><summary>{t('自動備份與保留策略')}</summary><form onSubmit={event => { event.preventDefault(); void run('settings', async current => { const saved = await ctx.api.request('/v1/backups/settings', 'PUT', validateBackupPolicy(policy)); if (current()) { setPolicy(saved); setNotice(t('備份排程已儲存。')); } }); }}><fieldset disabled={!!busy}><label className="backup-check"><input type="checkbox" checked={policy.enabled} onChange={event => changePolicy({ enabled: event.target.checked })}/>{t('啟用自動備份')}</label><div className="backup-grid"><label>{t('頻率')}<select aria-label={t('頻率')} value={policy.frequency} onChange={event => changePolicy({ frequency: event.target.value as 'daily' | 'weekly' })}><option value="daily">{t('每天')}</option><option value="weekly">{t('每週')}</option></select></label>{policy.frequency === 'weekly' && <label>{t('星期')}<select aria-label={t('星期')} value={policy.weekday} onChange={event => changePolicy({ weekday: Number(event.target.value) })}>{['星期日','星期一','星期二','星期三','星期四','星期五','星期六'].map((label, index) => <option key={index} value={index}>{t(label)}</option>)}</select></label>}<label>{t('時間')}<input type="time" required value={policy.localTime} onChange={event => changePolicy({ localTime: event.target.value })}/></label><label>{t('時區')}<input required value={policy.timezone} onChange={event => changePolicy({ timezone: event.target.value })}/></label><label>{t('備份模式')}<select aria-label={t('備份模式')} value={policy.mode} onChange={event => changePolicy({ mode: event.target.value as 'full' | 'incremental' })}><option value="incremental">{t('增量儲存')}</option><option value="full">{t('完整快照')}</option></select></label><label>{t('最多保留份數')}<input type="number" min="1" max="365" required value={policy.keepCount} onChange={event => changePolicy({ keepCount: Number(event.target.value) })}/></label><label>{t('保留天數')}<input type="number" min="1" max="3650" required value={policy.keepDays} onChange={event => changePolicy({ keepDays: Number(event.target.value) })}/></label></div><p className="small">{t('自動備份保存伺服器已同步資料；最新一份會保留，較舊備份依份數與天數清理。')}</p><Button type="submit" kind="primary">{t('儲存備份排程')}</Button></fieldset></form></details>}


    </section>;
}
