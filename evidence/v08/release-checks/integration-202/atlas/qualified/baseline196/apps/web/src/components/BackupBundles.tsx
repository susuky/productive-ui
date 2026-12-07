import * as React from 'react';
import { id } from '../../../../packages/domain/types.ts';
import { stableId } from '../../../../packages/domain/stable-id.ts';
import { readBackupFileHeader, readBackupFileChunks, validateBackupPolicy, type BackupManifest, type BackupPolicy } from '../../../../packages/domain/backup-manifest.ts';
import type { UIContext } from '../lib/context.ts';
import { Button } from './ui.tsx';
import { nativeBridge } from '../lib/api.ts';
import { uploadPendingMedia } from '../lib/media.ts';
import { createOfflineBackup, downloadLocalBackup, prepareOfflineBackup, restoreOfflineBackup, restoreBackupDrafts } from '../lib/offline-backup.ts';
import { dateTime, fileSize } from '../lib/preferences.ts';
import { t } from '../lib/i18n.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import './BackupBundles.css';

const base64 = (bytes: Uint8Array) => { let value = ''; for (let i = 0; i < bytes.length; i += 16384) value += String.fromCharCode(...bytes.subarray(i, i + 16384)); return btoa(value); };
const statusLabel = (status: string) => ({ ready: '可下載', completed: '已完成', queued: '等待執行', running: '處理中', failed: '未完成，可重試', cancelled: '已取消', expired: '已過期', uploading: '正在上傳' }[status] || status);
const networkFailure = /Failed to fetch|NetworkError|fetch failed|Load failed/i;
type RestoreSelection = { file: File; manifest: BackupManifest; offset: number };
type BackupItem = { id: string; status: string; createdAt: string; error?: string; summary?: { mediaCount: number; recordCount: number; mode: string; totalBytes: number; newBytes: number } };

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
    const [backups, setBackups] = React.useState<BackupItem[]>([]), [policy, setPolicy] = React.useState<BackupPolicy | null>(null), [selection, setSelection] = React.useState<RestoreSelection | null>(null), [restoreState, setRestoreState] = React.useState<any>(null), [busy, setBusy] = React.useState(''), [error, setError] = React.useState(''), [loadError, setLoadError] = React.useState(''), [notice, setNotice] = React.useState(''), [progress, setProgress] = React.useState(0);
    const live = React.useRef(ctx), mounted = React.useRef(false), pending = React.useRef(false), controller = React.useRef<AbortController>(); live.current = ctx;
    const capture = () => { const owner = ctx; return () => mounted.current && live.current.repo === owner.repo && live.current.user.id === owner.user.id && live.current.privacyGeneration === owner.privacyGeneration && owner.api.accountId === owner.user.id; };
    const load = async (current: () => boolean) => { const response = await ctx.api.request('/v1/backups'); if (current()) { setBackups(response.backups || []); setLoadError(message => networkFailure.test(message) ? '' : message); } };
    const queuedBackup = backups.some(backup => ['queued', 'running'].includes(backup.status));
    React.useEffect(() => { mounted.current = true; return () => { mounted.current = false; controller.current?.abort(); }; }, [ctx.repo, ctx.user.id, ctx.privacyGeneration]);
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
            if (navigator.onLine) {
                await ctx.sync(); if (!current()) return;
                const [operations, conflicts] = await Promise.all([ctx.repo.pending(), ctx.repo.conflicts()]);
                if (operations.length || conflicts.length) throw Error(t('請先完成同步並處理衝突，再備份。'));
                const media = await uploadPendingMedia(ctx, current); if (!current()) return;
                if (media.pending || media.failed) throw Error(t('附件尚未上傳完成，請重試。'));
                await prepareOfflineBackup(ctx, current); if (!current()) return;
            }
            const backup = await createOfflineBackup(ctx, current, signal, setProgress);
            if (current()) {
                downloadLocalBackup(backup.file, backup.name);
                setNotice(c('已下載 ' + backup.recordCount + ' 筆紀錄的完整備份。', 'Downloaded a complete backup of ' + backup.recordCount + ' records.', backup.recordCount + ' 件の完全バックアップをダウンロードしました。'));
            }
            return;
        }
        await ctx.sync(); if (!current()) return; const [operations, conflicts] = await Promise.all([ctx.repo.pending(), ctx.repo.conflicts()]); if (!current()) return;
        if (operations.length || conflicts.length) throw Error(t('請先完成同步並處理衝突，再備份。')); const media = await uploadPendingMedia(ctx, current); if (!current()) return; if (media.pending || media.failed) throw Error(t('附件尚未上傳完成，請重試。'));
        if (!nativeBridge()) { await prepareOfflineBackup(ctx, current); if (!current()) return; }
        const key = 'backup-bundle-create', stored = await ctx.repo.meta<any>(key), request = stored?.userId === ctx.user.id ? stored : { userId: ctx.user.id, requestId: id(), mode: policy?.mode || 'incremental' }; await ctx.repo.meta(key, request); if (!current()) return;
        const response = await ctx.api.request('/v1/backups', 'POST', { requestId: request.requestId, mode: request.mode, reuseUnchanged: true }); if (!current()) return; if (!response.id) throw Error(t('備份要求尚未確認，請重試。')); await ctx.repo.meta(key, null); await load(current); if (current()) setNotice(response.reused && response.status === 'ready' ? t('備份已是最新。') : '');
    });
    const choose = (file: File) => run('select', async current => { const header = await readBackupFileHeader(file); if (current()) { setSelection({ file, ...header }); setRestoreState(null); } });
    const restore = () => run('restore', async (current, signal) => {
        if (!selection) return;
        if (!nativeBridge() && !navigator.onLine) {
            const restored = await restoreOfflineBackup(ctx, selection.file, current, signal, setProgress);
            await ctx.refresh();
            if (current()) { setRestoreState(restored); setSelection(null); }
            return;
        }
        const requestId = stableId('backup-restore', JSON.stringify([ctx.user.id, selection.manifest.checksum])), path = '/v1/backups/restore/' + requestId;
        if ((await ctx.repo.pending()).length || (await ctx.repo.conflicts()).length) throw Error(t('請先處理本機待同步資料與衝突。')); if (!current()) return;
        let state = await ctx.api.request('/v1/backups/restore', 'POST', { requestId, manifest: selection.manifest }, { signal }); if (!current()) return; setRestoreState(state);
        const received = new Set<string>(state.status === 'failed' ? [] : state.received || []);
        for await (const chunk of readBackupFileChunks(selection.file, selection.manifest, selection.offset)) { if (!current() || signal.aborted) return; if (!received.has(chunk.sha256)) await ctx.api.request(`${path}/chunks/${chunk.sha256}`, 'PUT', { base64: base64(chunk.bytes) }, { signal }); if (current()) setProgress(chunk.completedBytes / selection.file.size); }
        if (!current()) return; state = await ctx.api.request(path + '/complete', 'POST', {}, { signal }); if (!current()) return; setRestoreState(state);
        while (['queued', 'running'].includes(state.status)) { await new Promise<void>(resolve => setTimeout(resolve, 1500)); if (!current() || signal.aborted) return; state = await ctx.api.request(path, 'GET', undefined, { signal }); if (current()) setRestoreState(state); }
        if (state.status !== 'completed') throw Error(state.error || t('還原尚未完成，重新選取同一檔案即可接續。'));
        await ctx.sync(); if (current()) {
            await restoreBackupDrafts(ctx, selection.file, current, signal);
            if (!current()) return;
            const recordCount = selection.manifest.recordCount, mediaCount = selection.manifest.entries.filter(entry => entry.type === 'media').length;
            setRestoreState({ ...state, recordCount, mediaCount, backupCreatedAt: selection.manifest.createdAt });
            setSelection(null);
        }
    });
    const changePolicy = (patch: Partial<BackupPolicy>) => { if (policy) setPolicy({ ...policy, ...patch }); };
    const displayedError = error || loadError;
    return <section className="panel backup-bundles"><h2>{t('完整備份')}</h2>
        <div className="button-row"><Button kind="primary" disabled={!!busy} onClick={create}>{t('建立備份')}</Button><Button disabled={!!busy || !navigator.onLine} onClick={() => run('refresh', async current => load(current))}>{t('更新備份清單')}</Button></div>
        {displayedError && <p role="alert" className="error-box">{networkFailure.test(displayedError) ? (navigator.onLine ? t('連接失敗，請重試。') : c('離線，連線後可使用備份。', 'Offline. Connect to use backups.', 'オフラインです。接続するとバックアップを利用できます。')) : t(displayedError)}</p>}{notice && <p role="status">{notice}</p>}{busy && <p role="status">{t('處理中')} {progress > 0 && `${Math.round(progress * 100)}%`}</p>}{busy && progress > 0 && <progress value={progress} max="1" aria-label={t('備份處理進度')}/>}
        <div className="backup-bundles-list">{backups.slice(0, 20).map(backup => <article key={backup.id}><div><strong>{dateTime(backup.createdAt)}</strong><span>{t(statusLabel(backup.status))}</span>{backup.summary && <small>{backup.summary.recordCount} {t('筆紀錄')}{backup.summary.mediaCount > 0 && <> · {backup.summary.mediaCount} {t('個附件')}</>} · {fileSize(backup.summary.totalBytes)}</small>}{backup.error && <p className="error-box">{t(backup.error)}</p>}</div><div className="button-row">{backup.status === 'ready' && <Button disabled={!!busy} onClick={() => { void run('download', (current, signal) => downloadBundle(ctx, backup, current, signal, setProgress)); }}>{t('下載')}</Button>}{['queued', 'running'].includes(backup.status) && <Button disabled={!!busy} onClick={() => run('cancel', async current => { await ctx.api.request(`/v1/backups/${backup.id}/cancel`, 'POST', {}); if (current()) await load(current); })}>{t('取消備份')}</Button>}</div></article>)}</div>
        {policy && <details><summary>{t('自動備份與保留策略')}</summary><form onSubmit={event => { event.preventDefault(); void run('settings', async current => { const saved = await ctx.api.request('/v1/backups/settings', 'PUT', validateBackupPolicy(policy)); if (current()) { setPolicy(saved); setNotice(t('備份排程已儲存。')); } }); }}><fieldset disabled={!!busy}><label className="backup-check"><input type="checkbox" checked={policy.enabled} onChange={event => changePolicy({ enabled: event.target.checked })}/>{t('啟用自動備份')}</label><div className="backup-grid"><label>{t('頻率')}<select aria-label={t('頻率')} value={policy.frequency} onChange={event => changePolicy({ frequency: event.target.value as 'daily' | 'weekly' })}><option value="daily">{t('每天')}</option><option value="weekly">{t('每週')}</option></select></label>{policy.frequency === 'weekly' && <label>{t('星期')}<select aria-label={t('星期')} value={policy.weekday} onChange={event => changePolicy({ weekday: Number(event.target.value) })}>{['星期日','星期一','星期二','星期三','星期四','星期五','星期六'].map((label, index) => <option key={index} value={index}>{t(label)}</option>)}</select></label>}<label>{t('時間')}<input type="time" required value={policy.localTime} onChange={event => changePolicy({ localTime: event.target.value })}/></label><label>{t('時區')}<input required value={policy.timezone} onChange={event => changePolicy({ timezone: event.target.value })}/></label><label>{t('備份模式')}<select aria-label={t('備份模式')} value={policy.mode} onChange={event => changePolicy({ mode: event.target.value as 'full' | 'incremental' })}><option value="incremental">{t('增量儲存')}</option><option value="full">{t('完整快照')}</option></select></label><label>{t('最多保留份數')}<input type="number" min="1" max="365" required value={policy.keepCount} onChange={event => changePolicy({ keepCount: Number(event.target.value) })}/></label><label>{t('保留天數')}<input type="number" min="1" max="3650" required value={policy.keepDays} onChange={event => changePolicy({ keepDays: Number(event.target.value) })}/></label></div><p className="small">{t('自動備份保存伺服器已同步資料；最新一份會保留，較舊備份依份數與天數清理。')}</p><Button type="submit" kind="primary">{t('儲存備份排程')}</Button></fieldset></form></details>}
        <details><summary>{t('從完整備份還原')}</summary><p>{t('選擇備份檔案並確認內容，還原到空白帳號。中斷後可選取相同檔案接續。')}</p><label className="field"><span>{t('選擇完整備份')}</span><input type="file" accept=".atlas,application/octet-stream" disabled={!!busy} onChange={event => { const file = event.target.files?.[0]; if (file) void choose(file); event.target.value = ''; }}/></label>{selection && <div><p>{selection.file.name} · {dateTime(selection.manifest.createdAt)} · {selection.manifest.recordCount} {t('筆紀錄')} · {selection.manifest.entries.filter(entry => entry.type === 'media').length} {t('個附件')}</p><Button kind="primary" disabled={!!busy} onClick={restore}>{t('確認還原或接續')}</Button></div>}{restoreState && (restoreState.status === 'completed' && restoreState.recordCount != null ? <div className="backup-restore-result"><p role="status">{c('已還原 ' + restoreState.recordCount + ' 筆紀錄', 'Restored ' + restoreState.recordCount + (restoreState.recordCount === 1 ? ' record' : ' records'), restoreState.recordCount + ' 件の記録を復元しました')}{restoreState.mediaCount > 0 && c('與 ' + restoreState.mediaCount + ' 個附件', ' and ' + restoreState.mediaCount + (restoreState.mediaCount === 1 ? ' attachment' : ' attachments'), '・添付 ' + restoreState.mediaCount + ' 件')}{c('。', '.', '。')}</p><details className="backup-restore-details"><summary>{c('還原詳情', 'Restore details', '復元の詳細')}</summary>{restoreState.backupCreatedAt && <p><time dateTime={restoreState.backupCreatedAt}>{dateTime(restoreState.backupCreatedAt)}</time></p>}<p>{restoreState.received?.length || 0}/{restoreState.totalChunks || 0} {t('已驗證區塊')}{restoreState.mediaCount > 0 && <> · {restoreState.completedMedia?.length || 0}/{restoreState.mediaCount} {t('已還原附件')}</>}</p></details></div> : <p role="status">{t(statusLabel(restoreState.status))} · {restoreState.received?.length || 0}/{restoreState.totalChunks || 0} {t('已驗證區塊')}{restoreState.mediaCount > 0 && <> · {restoreState.completedMedia?.length || 0}/{restoreState.mediaCount} {t('已還原附件')}</>}</p>)}</details>
    </section>;
}
