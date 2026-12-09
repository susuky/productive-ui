import * as React from 'react';
import type { Kind, RecordRow } from '../../../../packages/domain/types.ts';
import type { UIContext } from '../lib/context.ts';
import { cacheMedia, uploadPendingMedia, localMediaBlob, mediaThumbnail } from '../lib/media.ts';
import { mediaSelection, type AttachmentTarget } from '../lib/media-selection.ts';
import { readScopedRows } from '../lib/scoped-records.ts';
import { Button, ControlLabel, Icon } from './ui.tsx';
import './MediaAttachments.css';
import { t } from '../lib/i18n.ts';
import { fileSize } from '../lib/preferences.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import { ImageViewer } from './ImageViewer.tsx';
import { TrainingRecordButton } from './TrainingRecordButton.tsx';
import { saveVideoLocally } from '../lib/video-local.ts';
const VideoAnnotationPlayer = React.lazy(() => import('./VideoAnnotationPlayer.tsx').then(module => ({ default: module.VideoAnnotationPlayer })));
const VideoEditor = React.lazy(() => import('./VideoEditor.tsx').then(module => ({ default: module.VideoEditor })));

type Props = { ctx: UIContext; addControls?: boolean; target?: AttachmentTarget; onAdded?: (rows: RecordRow[]) => void; onCaptured?: (rows: RecordRow[]) => void | Promise<void>; onSelected?: (rows: RecordRow[]) => void | Promise<void>; onRemoved?: (id: string) => void; imagesOnly?: boolean; capture?: boolean; draftOnly?: boolean; attachmentIds?: string[]; purpose?: 'meal' | 'training' | 'report' | 'exercise'; onBusyChange?: (busy: boolean) => void };

export function MediaAttachments({ ctx, addControls = true, target, onAdded, onCaptured, onSelected, onRemoved, imagesOnly = false, capture, draftOnly = false, attachmentIds = [], purpose, onBusyChange }: Props) {
    const [busy, setBusy] = React.useState(false), [progress, setProgress] = React.useState(0), [error, setError] = React.useState('');
    const [preview, setPreview] = React.useState<{ asset: RecordRow; url: string } | null>(null), [details, setDetails] = React.useState<Record<string, { thumbnail?: string; status?: string }>>({});
    const [rows, setRows] = React.useState(ctx.rows), generation = React.useRef(0), locked = React.useRef(false), latest = React.useRef(ctx); latest.current = ctx;
    const latestAttachmentIds = React.useRef(attachmentIds); latestAttachmentIds.current = attachmentIds;
    const purposeValue = purpose || (target?.kind === 'report_templates' ? 'report' : imagesOnly ? 'meal' : undefined);
    const uploadLabel = purposeValue === 'exercise' ? t('上傳圖片或 GIF') : purposeValue === 'report' ? c('加入報告標誌', 'Add report logo', 'レポートのロゴを追加') : purposeValue === 'training' ? c('加入訓練圖片或影片', 'Add workout images or videos', 'トレーニングの写真・動画を追加') : t(imagesOnly ? '加入餐點照片' : '加入圖片或影片');
    const fileButtonClass = 'btn media-file-button ' + (busy ? 'disabled' : '');
    const captureImagesOnly = imagesOnly || purposeValue === 'meal';
    const captureLabel = captureImagesOnly ? c('拍攝照片', 'Take a photo', '写真を撮る') : c('拍照或錄影', 'Take a photo or video', '写真・動画を撮る');
    const accept = imagesOnly ? 'image/jpeg,image/png,image/webp,image/gif' : 'image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime';
    const current = (version: number) => version === generation.current && latest.current.repo === ctx.repo && latest.current.user.id === ctx.user.id && latest.current.privacyGeneration === ctx.privacyGeneration && ctx.api.accountId === ctx.user.id;
    const { target: targetRow, links, assets } = mediaSelection(rows, ctx.user.id, { target, draftOnly, attachmentIds });
    const refreshRows = React.useCallback(async () => {
        const version = generation.current;
        if (ctx.repo.readScopedView) {
            const [record, references] = await Promise.all([
                target && ctx.repo.get(target.kind, target.id),
                target && !draftOnly ? readScopedRows(ctx, [{ kinds: ['media_links'], targetKind: target.kind, targetIds: [target.id] }]) : [],
            ]);
            if (!current(version)) return;
            const storedIds = Array.isArray(record?.data.attachmentIds) ? record.data.attachmentIds : [];
            const ids = [...new Set<string>(draftOnly ? latestAttachmentIds.current : [...storedIds, ...references.filter(row => !row.deletedAt).map(row => row.data.mediaId)])];
            const media = ids.length ? await readScopedRows(ctx, [{ kinds: ['media_assets'], ids }]) : [];
            if (current(version)) setRows([...media, ...references, ...(record ? [record] : [])]);
            return;
        }
        const [media, references, record] = await Promise.all([ctx.repo.list('media_assets'), ctx.repo.list('media_links'), target ? ctx.repo.get(target.kind, target.id) : undefined]);
        if (current(version)) setRows([...media, ...references, ...(record ? [record] : [])]);
    }, [ctx.repo, ctx.user.id, ctx.privacyGeneration, target?.kind, target?.id, draftOnly]);
    React.useEffect(() => {
        generation.current++;
        let disposed = false, queued = false;
        const refresh = () => { if (queued || disposed) return; queued = true; void refreshRows().catch(() => {}).finally(() => { queued = false; }); };
        refresh(); const unsubscribe = ctx.repo.onDirty?.(refresh);
        window.addEventListener('focus', refresh);
        return () => { disposed = true; generation.current++; unsubscribe?.(); window.removeEventListener('focus', refresh); };
    }, [refreshRows]);
    React.useEffect(() => { void refreshRows().catch(() => {}); }, [ctx.rows, refreshRows, busy, ctx.repo.readScopedView && attachmentIds.join(',')]);
    React.useEffect(() => () => { if (preview?.url.startsWith('blob:')) URL.revokeObjectURL(preview.url); }, [preview]);
    const fingerprint = assets.map(row => row.id + ':' + row.revision).join(',');
    React.useEffect(() => { const version = generation.current; void (async () => {
        const next: typeof details = {};
        for (const asset of assets) {
            try { const state = await ctx.repo.meta<any>(`media:${asset.id}:state`), thumbnail = await mediaThumbnail(ctx, asset); if (!current(version)) return; next[asset.id] = { status: state?.status, thumbnail: thumbnail || undefined }; } catch {}
        }
        if (current(version)) setDetails(next);
    })(); }, [fingerprint, ctx.repo, busy]);
    const verifyAsset = async (asset: RecordRow) => {
        const row = await ctx.repo.get('media_assets', asset.id);
        if (!row || row.deletedAt || row.userId !== ctx.user.id) throw Error(c('附件已移除或無法取得。', 'The attachment was removed or is unavailable.', '添付ファイルは削除されたか、取得できません。'));
        return row;
    };
    React.useEffect(() => {
        if (!preview) return;
        const version = generation.current;
        const check = () => { void verifyAsset(preview.asset).catch(() => { if (current(version)) { setPreview(null); void refreshRows().catch(() => {}); } }); };
        const timer = window.setInterval(check, 2000); return () => window.clearInterval(timer);
    }, [preview?.asset.id, ctx.repo]);
    const show = async (asset: RecordRow, download = false) => {
        const version = generation.current;
        try {
            const verified = await verifyAsset(asset), blob = await localMediaBlob(ctx, verified);
            if (!blob && !navigator.onLine) throw Error(c('此裝置尚未保存此附件，重新連線後可開啟。', 'This attachment is not saved on this device. Reconnect to open it.', 'この添付ファイルは端末に保存されていません。再接続して開いてください。'));
            const url = blob ? URL.createObjectURL(blob) : (await ctx.api.request(`/v1/media/${asset.id}/playback`)).url;
            if (!current(version)) { if (blob) URL.revokeObjectURL(url); return; }
            setError('');
            const address = blob ? url : ctx.api.base + url;
            if (download) {
                const link = document.createElement('a');
                link.href = address; link.download = verified.data.name;
                document.body.append(link); link.click(); link.remove();
                if (blob) window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
            } else setPreview({ asset: verified, url: address });
        } catch (failure: any) { if (current(version)) setError(failure.message); }
    };
    const annotate = (asset: RecordRow) => {
        const link = links.find(row => row.data.mediaId === asset.id); if (!target) return;
        ctx.modal(t('附件註解'), <form onSubmit={async event => {
            event.preventDefault(); const values = new FormData(event.currentTarget), data: any = { schemaVersion: 1, mediaId: asset.id, targetKind: target.kind, targetId: target.id, note: String(values.get('note') || '') };
            for (const key of ['startSeconds', 'endSeconds']) if (values.get(key) !== null && values.get(key) !== '') data[key] = Number(values.get(key));
            try { await verifyAsset(asset); await ctx.write('media_links', data, link?.id, false, link?.revision || 0); ctx.close(); } catch (failure: any) { ctx.toast(t(failure.message)); }
        }}><ControlLabel label={t('註解')}><textarea name="note" maxLength={20000} defaultValue={link?.data.note}/></ControlLabel>{asset.data.mediaType === 'video' && <div className="form-grid">{[['startSeconds', '開始秒數'], ['endSeconds', '結束秒數']].map(([name, label]) => <ControlLabel key={name} label={t(label)}><input type="number" min="0" max={asset.data.durationSeconds || 86400} step=".01" name={name} defaultValue={link?.data[name]}/></ControlLabel>)}</div>}<Button type="submit" kind="primary">{t('保存')}</Button></form>);
    };
    const detach = async (asset: RecordRow) => {
        try {
            if (draftOnly) { onRemoved?.(asset.id); if (preview?.asset.id === asset.id) setPreview(null); return; }
            const changes = links.filter(link => link.data.mediaId === asset.id).map(link => ({ kind: 'media_links' as Kind, data: {}, entityId: link.id, remove: true, expectedRevision: link.revision }));
            if (targetRow?.data.attachmentIds?.includes(asset.id)) changes.push({ kind: targetRow.kind, data: { ...targetRow.data, attachmentIds: targetRow.data.attachmentIds.filter((value: string) => value !== asset.id) }, entityId: targetRow.id, remove: false, expectedRevision: targetRow.revision });
            if (ctx.writeBatch && changes.length) await ctx.writeBatch(changes); else for (const change of changes) await ctx.write(change.kind, change.data, change.entityId, change.remove, change.expectedRevision);
            onRemoved?.(asset.id); if (preview?.asset.id === asset.id) setPreview(null); await refreshRows();
        } catch (failure: any) { setError(failure.message); }
    };
    const addFiles = async (files: File[], captured = false) => {
        if (locked.current || !files.length) return; locked.current = true; onBusyChange?.(true);
        const owner = ctx, version = generation.current, added: RecordRow[] = []; let saved = false; setBusy(true); setError(''); setProgress(0);
        try {
            const savedTarget = target && !draftOnly ? await ctx.repo.get(target.kind, target.id) : undefined;
            if (target && !draftOnly && (!savedTarget || savedTarget.deletedAt || savedTarget.userId !== ctx.user.id)) throw Error(c('請先保存這筆紀錄，再加入附件。', 'Save this record before attaching files.', '記録を保存してからファイルを添付してください。'));
            if (purposeValue === 'exercise' && attachmentIds.length + files.length > 20) throw Error(t('動作最多保留 20 張圖片。'));
            for (const file of files) {
                if (!current(version)) return;
                if (purposeValue === 'exercise' && (!file.type.startsWith('image/') || file.size > 25 * 1024 ** 2)) throw Error(t('動作圖片或 GIF 上限 25 MB。'));
                added.push(await cacheMedia(owner, file, savedTarget ? target : undefined, setProgress));
                if (!current(version)) return;
                onAdded?.([...added]); await refreshRows();
            }
            if (!current(version)) return;
            await owner.refresh(); owner.toast(t('附件已加入')); saved = true;
        } catch (failure: any) { if (current(version)) setError(failure.message); }
        finally {
            if (current(version)) await refreshRows().catch(() => {});
            locked.current = false; onBusyChange?.(false); if (current(version)) setBusy(false);
        }
        if (!saved || !current(version)) return;
        try {
            const completed = captured ? onCaptured : onSelected;
            if (completed) await completed(added);
            else if (navigator.onLine && await owner.sync()) await uploadPendingMedia(owner, () => current(version));
        } catch (failure: any) { if (current(version)) setError(failure.message); }
    };
    const chooseFiles = (event: React.ChangeEvent<HTMLInputElement>, captured = false) => { const files = Array.from(event.target.files || []); event.target.value = ''; void addFiles(files, captured); };
    return <section className={'media-attachments' + (purposeValue === 'meal' ? ' meal-media' : '')} aria-label={t('圖片與影片')}>
        {addControls && <div className="button-row media-upload-actions"><label className={fileButtonClass}><Icon name="plus" size={18}/>{purposeValue === 'training' ? c('加入附件', 'Add attachments', '添付ファイルを追加') : uploadLabel}<input type="file" aria-label={uploadLabel} multiple accept={accept} disabled={busy} onChange={event => chooseFiles(event)}/></label>{purposeValue === 'training' && <TrainingRecordButton ctx={ctx} target={draftOnly ? undefined : target} disabled={busy} onAdded={async asset => { onAdded?.([asset]); await refreshRows(); }}/>} {capture && <label className={fileButtonClass + ' media-capture-button'} title={captureLabel}><Icon name="camera" size={19}/><input type="file" aria-label={captureLabel} capture="environment" accept={captureImagesOnly ? 'image/*' : accept} disabled={busy} onChange={event => chooseFiles(event, true)}/></label>}</div>}
        {busy && <p role="status">{t('保存附件…')} {Math.round(progress * 100)}%</p>}
        {error && <p role="alert" className="error-box">{t(error)}</p>}
        {assets.map(asset => <div key={asset.id} className="media-row">
            <button type="button" className="media-open" aria-label={c('預覽附件 ', 'Preview attachment ', '添付ファイルを表示 ') + asset.data.name} onClick={() => void show(asset)}>
                <span className="media-thumbnail" aria-hidden="true">{details[asset.id]?.thumbnail ? <img loading="lazy" decoding="async" width="56" height="44" src={details[asset.id].thumbnail} alt=""/> : <Icon name={asset.data.mediaType === 'video' ? 'train' : 'journal'} size={22}/>}</span>
                <span className="media-file"><strong>{asset.data.name}</strong><small>{fileSize(asset.data.byteLength)}{details[asset.id]?.status && ['saving', 'queued', 'uploading', 'failed'].includes(details[asset.id].status!) ? ' · ' + t(({ saving: '保存中', queued: '待同步', uploading: '同步中', failed: '同步失敗' } as Record<string, string>)[details[asset.id].status!]) : ''}</small></span>
            </button>
            <div className="media-actions"><Button kind="text icon small" aria-label={c('下載原始附件 ', 'Download original ', '元の添付ファイルをダウンロード ') + asset.data.name} title={c('下載原始附件', 'Download original', '元のファイルをダウンロード')} onClick={() => void show(asset, true)}><Icon name="download" size={18}/></Button>{!draftOnly && target && <Button kind="text icon small" aria-label={t('附件註解') + ' ' + asset.data.name} title={t('附件註解')} onClick={() => annotate(asset)}><Icon name="edit" size={17}/></Button>}<Button kind="text icon small" aria-label={t('移除附件') + ' ' + asset.data.name} title={t('移除附件')} onClick={() => void detach(asset)}><Icon name="close" size={17}/></Button></div>
            {links.find(row => row.data.mediaId === asset.id)?.data.note && <p className="media-note">{links.find(row => row.data.mediaId === asset.id)!.data.note}</p>}
            {asset.data.mediaType === 'video' && <><Button kind="text small" onClick={() => ctx.modal(c('剪輯影片', 'Edit video', '動画を編集'), <React.Suspense fallback={<p role="status">{c('載入中…', 'Loading…', '読み込み中…')}</p>}><VideoEditor ctx={ctx} asset={asset} target={draftOnly ? undefined : target} onAdded={created => onAdded?.([created])} onClose={ctx.close}/></React.Suspense>)}>{c('剪輯', 'Edit', '編集')}</Button><Button kind="text small" onClick={() => void saveVideoLocally(ctx, asset).catch(reason => setError(reason.message))}>{c('另存影片', 'Save video', '動画を保存')}</Button><Button kind="text small" onClick={() => { ctx.close(); ctx.ask({ videoIds: [asset.id] }, c('分析這組動作，回看關鍵片段，檢查離胸、抬臀或膝髖啟動順序。', 'Analyze this set. Review key moments for the bar leaving the chest, hip lift, and the timing of knee and hip movement.', 'このセットの重要な場面を見返し、胸からの挙上、臀部の浮き、膝と股関節の動き出す順序を分析してください。')); }}>{c('分析動作', 'Analyze movement', '動作を分析')}</Button></>}
        </div>)}
        {preview && preview.asset.data.mediaType !== 'video' && <ImageViewer src={preview.url} name={preview.asset.data.name} onClose={() => setPreview(null)}/>}
        {preview && preview.asset.data.mediaType === 'video' && <div className="media-preview"><div className="media-preview-tools"><strong>{preview.asset.data.name}</strong><a className="btn text icon" href={preview.url} download={preview.asset.data.name} aria-label={c('下載原始附件 ', 'Download original ', '元の添付ファイルをダウンロード ') + preview.asset.data.name} title={c('下載原始附件', 'Download original', '元のファイルをダウンロード')}><Icon name="download" size={19}/></a><Button kind="text icon" aria-label={t('關閉')} title={t('關閉')} onClick={() => setPreview(null)}><Icon name="close" size={19}/></Button></div>{preview.asset.data.mediaType === 'video' ? <React.Suspense fallback={<p role="status">{c('載入中…', 'Loading…', '読み込み中…')}</p>}><VideoAnnotationPlayer key={preview.asset.id} ctx={ctx} asset={preview.asset} src={preview.url}/></React.Suspense> : <img src={preview.url} alt={preview.asset.data.name} onLoad={event => event.currentTarget.closest(".media-preview")?.scrollIntoView({ block: "nearest", inline: "nearest" })}/>}</div>}
    </section>;
}
