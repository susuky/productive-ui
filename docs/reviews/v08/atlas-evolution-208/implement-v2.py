from pathlib import Path
import shutil, json
ROOT=Path('/home/nvidia/ping/productive-ui')
S=ROOT/'.artifacts/atlas-evolution-208/source'
EV=ROOT/'evidence/v08/atlas-evolution-208'
changed=[]
def write(rel,text):
    path=S/rel
    before=EV/'preimages'/rel
    if path.exists() and not before.exists():
        before.parent.mkdir(parents=True,exist_ok=True)
        shutil.copy2(path,before)
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(text)
    changed.append(rel)
def replace(rel,old,new):
    text=(S/rel).read_text()
    assert text.count(old)==1,(rel,text.count(old),old[:100])
    write(rel,text.replace(old,new))
# All existing entry points use the complete, ordered plan application.
replace('apps/web/src/components/WorkoutForm.tsx','referenceOnly: true, name:','name:')
replace('apps/web/src/pages/Plans.tsx','{ referenceOnly: true }, ctx.writeBatch','{}, ctx.writeBatch')
replace('apps/web/src/lib/plan-schedule.ts','referenceOnly: true, timezone,','timezone,')
# Share the exact existing local media restoration between online and offline import.
rel='apps/web/src/lib/offline-backup.ts'
text=(S/rel).read_text()
start=text.index("    const generation = await ctx.repo.meta<number>('privacyGeneration') || 0;",text.index('export async function restoreOfflineBackup'))
end=text.index('    active(current, signal);\n    await ctx.repo.snapshot',start)
loop=text[start:end]
helper="""async function restoreBackupMedia(ctx: BackupContext, manifest: BackupManifest, chunks: Map<string, Blob>, current: () => boolean, signal: AbortSignal, progress: (value: number) => void = () => {}) {
"""+loop+"""    return { generation, media };
}

"""
text=text[:start]+"    const { generation, media } = await restoreBackupMedia(ctx, manifest, chunks, current, signal, progress);\n"+text[end:]
text=text.replace('export async function restoreBackupDrafts',helper+'export async function restoreBackupDrafts',1)
text=text.replace('    await restorePlanDrafts(ctx, bundle.header, bundle.manifest.ownerId, current);','    await restoreBackupMedia(ctx, bundle.manifest, bundle.chunks, current, signal);\n    await restorePlanDrafts(ctx, bundle.header, bundle.manifest.ownerId, current);',1)
write(rel,text)
# Keep the complete session note in its existing action context, with Start before detail.
rel='apps/web/src/components/TrainingProgram.tsx'
text=(S/rel).read_text().replace("import { Button, Field } from './ui.tsx';","import { Button, Field, Icon } from './ui.tsx';")
old="""                    <ProgramPrescription targets={version.data.targets} rows={ctx.rows} owner={ctx.user.id}/>{version.data.note && <p className="preserve">{version.data.note}</p>}
                    <div className="button-row">{scheduled?.status"""
new="""                    <div className="button-row program-session-actions">{scheduled?.status"""
assert text.count(old)==1
text=text.replace(old,new)
old="""</Button>}<Button kind="small" onClick={() => onEdit(plan, latestVersions.get(plan.id) || version)}>{c('編輯課表', 'Edit plan', 'プランを編集')}</Button><Button kind="danger small" onClick={() => onDeleteSession(plan)}>{c('刪除這一堂', 'Delete session', 'セッションを削除')}</Button></div>"""
new="""</Button>}{version.data.note && <Button kind="text small" onClick={() => ctx.modal(c('課程筆記', 'Session notes', 'セッションのメモ'), <div className="program-notes"><h3>{plan.data.name}</h3><p className="preserve">{version.data.note}</p></div>)}>{c('筆記', 'Notes', 'メモ')}</Button>}<Button kind="text icon small" aria-label={c('編輯課表', 'Edit plan', 'プランを編集')} title={c('編輯課表', 'Edit plan', 'プランを編集')} onClick={() => onEdit(plan, latestVersions.get(plan.id) || version)}><Icon name="edit" size={18}/></Button><Button kind="text icon small" aria-label={c('刪除這一堂', 'Delete session', 'セッションを削除')} title={c('刪除這一堂', 'Delete session', 'セッションを削除')} onClick={() => onDeleteSession(plan)}><Icon name="trash" size={18}/></Button></div>
                    <ProgramPrescription targets={version.data.targets} rows={ctx.rows} owner={ctx.user.id}/>"""
assert text.count(old)==1
write(rel,text.replace(old,new))
rel='apps/web/src/components/TrainingProgram.css'
write(rel,(S/rel).read_text()+"""
/* The session action stays beside its notes, ahead of the full prescription. */
.program-session>.program-session-actions {gap:4px;padding-block:0 12px;margin:0;align-items:center}
.program-session-actions>.btn {min-block-size:44px}
.program-session-actions>.btn.primary {margin-inline-end:auto}
.program-session-actions>.btn.icon {inline-size:44px;min-inline-size:44px;padding:8px}
.program-session>.program-prescriptions {margin-block:0 20px;padding-inline-start:1.35em}
.program-session>.program-prescriptions>li {padding-inline-start:.25em;margin-block:12px}
.program-session>.program-prescriptions>li::marker {color:var(--muted);font-variant-numeric:tabular-nums}
.program-session {border-color:var(--line)}
@media(max-width:600px) {
 .program-session>summary {padding-block:12px;gap:3px}
 .program-session-actions>.btn:not(.icon) {padding-inline:10px}
}
""")
# One compact attachment object; original-byte download shares the preview header.
rel='apps/web/src/components/MediaAttachments.tsx'
text=(S/rel).read_text()
text=text.replace("import { Button, ControlLabel } from './ui.tsx';","import { Button, ControlLabel, Icon } from './ui.tsx';\nimport './MediaAttachments.css';")
text=text.replace("const fileButtonClass = (purposeValue === 'meal' ? 'btn media-file-button ' : 'button ') + (busy ? 'disabled' : '');","const fileButtonClass = 'btn media-file-button ' + (busy ? 'disabled' : '');")
text=text.replace("throw Error('此裝置尚未保存可預覽的附件，重新連線後可開啟。');","throw Error(c('此裝置尚未保存此附件，重新連線後可開啟。', 'This attachment is not saved on this device. Reconnect to open it.', 'この添付ファイルは端末に保存されていません。再接続して開いてください。'));")
text=text.replace("            setPreview({ asset: verified, url: blob ? url : ctx.api.base + url });","            setError('');\n            setPreview({ asset: verified, url: blob ? url : ctx.api.base + url });")
text=text.replace('<div className="button-row"><label className={fileButtonClass}>{uploadLabel}', '<div className="button-row media-upload-actions"><label className={fileButtonClass}><Icon name="plus" size={18}/>{purposeValue === \'training\' ? c(\'加入附件\', \'Add attachments\', \'添付ファイルを追加\') : uploadLabel}')
start=text.index('        {assets.map(asset => ')
end=text.index('        {preview && ',start)
old=text[start:end]
video_start=old.index("{asset.data.mediaType === 'video' && <>")
video_end=old.index("{!draftOnly && target &&",video_start)
video_actions=old[video_start:video_end]
new="""        {assets.map(asset => <div key={asset.id} className="media-row">
            <button type="button" className="media-open" aria-label={c('預覽附件 ', 'Preview attachment ', '添付ファイルを表示 ') + asset.data.name} onClick={() => void show(asset)}>
                <span className="media-thumbnail" aria-hidden="true">{details[asset.id]?.thumbnail ? <img loading="lazy" decoding="async" width="56" height="44" src={details[asset.id].thumbnail} alt=""/> : <Icon name={asset.data.mediaType === 'video' ? 'train' : 'journal'} size={22}/>}</span>
                <span className="media-file"><strong>{asset.data.name}</strong><small>{fileSize(asset.data.byteLength)}{details[asset.id]?.status && ['saving', 'queued', 'uploading', 'failed'].includes(details[asset.id].status!) ? ' · ' + t(({ saving: '保存中', queued: '待同步', uploading: '同步中', failed: '同步失敗' } as Record<string, string>)[details[asset.id].status!]) : ''}</small></span>
            </button>
            <div className="media-actions">{!draftOnly && target && <Button kind="text icon small" aria-label={t('附件註解') + ' ' + asset.data.name} title={t('附件註解')} onClick={() => annotate(asset)}><Icon name="edit" size={17}/></Button>}<Button kind="text icon small" aria-label={t('移除附件') + ' ' + asset.data.name} title={t('移除附件')} onClick={() => void detach(asset)}><Icon name="close" size={17}/></Button></div>
            {links.find(row => row.data.mediaId === asset.id)?.data.note && <p className="media-note">{links.find(row => row.data.mediaId === asset.id)!.data.note}</p>}
            """+video_actions+"""
        </div>)}
"""
text=text[:start]+new+text[end:]
old='<div className="media-preview"><Button onClick={() => setPreview(null)}>{t(\'關閉\')}</Button>'
new="""<div className="media-preview"><div className="media-preview-tools"><strong>{preview.asset.data.name}</strong><a className="btn text icon" href={preview.url} download={preview.asset.data.name} aria-label={c('下載原始附件 ', 'Download original ', '元の添付ファイルをダウンロード ') + preview.asset.data.name} title={c('下載原始附件', 'Download original', '元のファイルをダウンロード')}><Icon name="download" size={19}/></a><Button kind="text icon" aria-label={t('關閉')} title={t('關閉')} onClick={() => setPreview(null)}><Icon name="close" size={19}/></Button></div>"""
assert text.count(old)==1
write(rel,text.replace(old,new))
write('apps/web/src/components/MediaAttachments.css',"""
.media-attachments .media-upload-actions {gap:6px;align-items:center;margin-block:0 12px}
.media-attachments .media-file-button {position:relative;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-block-size:44px;overflow:hidden;cursor:pointer}
.media-attachments .media-file-button input[type=file] {position:absolute;inset:0;inline-size:100%;block-size:100%;opacity:0;cursor:pointer}
.media-attachments .media-file-button:has(input:focus-visible) {outline:2px solid var(--accent);outline-offset:2px}
.media-attachments .media-row {display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 8px;padding:10px 0;border-block-end:1px solid var(--line);align-items:center}
.media-attachments .media-row>.media-open {display:flex;align-items:center;gap:12px;inline-size:100%;min-inline-size:0;min-block-size:52px;padding:4px;border:0;border-radius:8px;background:transparent;color:var(--ink);font:inherit;cursor:pointer;text-align:start}
.media-attachments .media-open:hover {background:var(--raised)}
.media-attachments .media-open:focus-visible {outline:2px solid var(--accent);outline-offset:2px}
.media-thumbnail {display:grid;place-items:center;flex:none;inline-size:56px;block-size:44px;border-radius:6px;background:var(--raised);color:var(--muted);overflow:hidden}
.media-thumbnail>img {inline-size:100%;block-size:100%;object-fit:cover}
.media-file {display:flex;flex-direction:column;gap:4px;min-inline-size:0}
.media-file>strong {font-size:.875rem;font-weight:550;line-height:1.4;overflow-wrap:anywhere}
.media-file>small {font-size:.75rem;color:var(--muted)}
.media-actions {display:flex;gap:0;align-items:center}
.media-actions>.btn {inline-size:44px;min-inline-size:44px;min-block-size:44px;padding:8px}
.media-attachments .media-row>.media-note {grid-column:1/-1;margin:4px 4px 0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:.875rem;color:var(--muted)}
.media-attachments .media-preview {margin-block-start:16px;border:1px solid var(--line);border-radius:10px;background:var(--surface);overflow:hidden}
.media-preview-tools {display:flex;align-items:center;gap:4px;padding:6px 8px;border-block-end:1px solid var(--line)}
.media-preview-tools>strong {flex:1;min-inline-size:0;font-size:.8125rem;font-weight:550;overflow-wrap:anywhere}
.media-preview-tools>.btn {flex:none;inline-size:44px;min-inline-size:44px;min-block-size:44px;padding:8px}
.media-attachments .media-preview>img {inline-size:100%;max-block-size:65dvh;margin:0;padding:8px;object-fit:contain}
@media(max-width:400px) {
 .media-attachments .media-row {gap:4px}
 .media-attachments .media-row>.media-open {gap:8px}
 .media-thumbnail {inline-size:40px;block-size:40px}
 .media-actions {flex-direction:column}
 .media-attachments .media-upload-actions>.btn,.media-attachments .media-file-button {padding-inline:10px;font-size:.8125rem}
}
""")
# Empty health data remains reachable without occupying a dashboard hero.
rel='apps/web/src/components/TodayOverview.tsx'
text=(S/rel).read_text()
text=text.replace('const healthHero=<div className="today-health-hero">','const healthHero=<div className={\'today-health-hero\' + (sleepScore==null&&recoveryScore==null&&strain==null&&monitorCount===0&&!latestStress ? \' is-empty\' : \'\')}>')
write(rel,text)
# Sidebar width follows enlarged descendant text, while native appearance remains the palette owner.
rel='apps/web/src/styles/shell.css'
write(rel,(S/rel).read_text()+"""
.main-shell {min-block-size:100dvh}
@media(min-width:761px) {
 .app-shell {--sidebar-width:clamp(12.5rem,14em,23vw)}
 .sidebar nav a,.sidebar .sidebar-settings-row>a {display:grid;grid-template-columns:20px minmax(0,1fr);gap:.625rem;align-items:center;overflow-wrap:normal;word-break:normal}
 .sidebar nav a svg,.sidebar .sidebar-settings-row>a svg {grid-column:1}
 .brand {flex-wrap:nowrap}
 .sidebar nav {margin-block-start:1.25rem}
}
@media(max-width:760px) {
 .mobile-nav {display:flex;overflow-x:auto;justify-content:space-between;overscroll-behavior-inline:contain;scrollbar-width:thin}
 .mobile-nav a,.mobile-nav .mobile-more {flex:1 0 auto;min-inline-size:3.25em;white-space:nowrap;overflow-wrap:normal}
}
""")
(EV/'changed-files-initial.json').write_text(json.dumps(list(dict.fromkeys(changed)),indent=2))
print('CHANGED',list(dict.fromkeys(changed)))
