from pathlib import Path
r=Path('.artifacts/actual-refinement-308/atlas/atlas-source')
p=r/'apps/web/src/components/BackupBundles.tsx'
s=p.read_text()
s=s.replace("import { stableId } from '../../../../packages/domain/stable-id.ts';\n",'')
s=s.replace('readBackupFileHeader, readBackupFileChunks, validateBackupPolicy, type BackupManifest, type BackupPolicy','readBackupFileHeader, validateBackupPolicy, type BackupPolicy')
s=s.replace('createOfflineBackup, downloadLocalBackup, restoreOfflineBackup, restoreBackupDrafts','createOfflineBackup, downloadLocalBackup')
s=s.replace("import './BackupBundles.css';","import { readBundleRestore, restoreBundle, type RestoreSelection, type BundleRestoreState } from '../lib/backup-restore.ts';\nimport './BackupBundles.css';")
start=s.index('const base64 = ')
end=s.index('const statusLabel',start)
s=s[:start]+s[end:]
s=s.replace('type RestoreSelection = { file: File; manifest: BackupManifest; offset: number };\n','')
s=s.replace('[restoreState, setRestoreState] = React.useState<any>(null)','[restoreState, setRestoreState] = React.useState<BundleRestoreState | null>(null)')
needle="    React.useEffect(() => { mounted.current = true; return () => { mounted.current = false; controller.current?.abort(); }; }, [ctx.repo, ctx.user.id, ctx.privacyGeneration]);"
s=s.replace(needle,needle+"""
    React.useEffect(() => {
        const current = capture();
        void readBundleRestore(ctx).then(state => { if (current()) setRestoreState(state); }).catch(failure => { if (current()) setLoadError(failure.message); });
    }, [ctx.repo, ctx.user.id, ctx.privacyGeneration]);
""")
start=s.index("    const choose = ")
end=s.index("    const changePolicy", start)
s=s[:start]+"""    const choose = (file: File) => run('select', async current => {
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
""" +s[end:]
s=s.replace("{busy && <p role=\"status\">","{busy && busy !== 'restore' && <p role=\"status\">")
s=s.replace("{busy && progress > 0 && <progress","{busy && busy !== 'restore' && progress > 0 && <progress")
start=s.index("        <details><summary>{t('從完整備份還原')}</summary>")
end=s.index('\n    </section>;',start)
s=s[:start]+"""        <details open={restoreState ? true : undefined}><summary>{t('從完整備份還原')}</summary>
            <p>{t('選擇備份檔案並確認內容，還原到空白帳號。中斷後可選取相同檔案接續。')}</p>
            {restoreState && <div className="backup-restore-status" data-restore-status={restoreState.status} data-restore-phase={restoreState.phase}>
                <p role="status"><strong>{restoreState.status === 'completed'
                    ? backupRestoreMessage(restoreState.recordCount, restoreState.mediaCount)
                    : busy === 'restore' ? restorePhase(restoreState.phase)
                    : c('還原未完成', 'Restore incomplete', '復元は未完了です')}</strong></p>
                {restoreState.status !== 'completed' && busy !== 'restore' && <p>{restorePhase(restoreState.phase)} · {c('選擇同一個備份檔案即可接續。', 'Choose the same backup file to resume.', '同じバックアップファイルを選択して再開できます。')}</p>}
                <dl className="backup-restore-counts">
                    <div><dt>{c('紀錄', 'Records', '記録')}</dt><dd>{restoreState.restoredRecords}/{restoreState.recordCount}</dd></div>
                    <div><dt>{c('原始附件', 'Original attachments', '元の添付ファイル')}</dt><dd>{restoreState.completedMedia}/{restoreState.mediaCount}</dd></div>
                    <div><dt>{c('未完成草稿', 'Unfinished drafts', '未完成の下書き')}</dt><dd>{restoreState.draftCount === null ? c('待還原', 'Pending', '待機中') : restoreState.completedDrafts + '/' + restoreState.draftCount}</dd></div>
                </dl>
                {busy === 'restore' && <progress aria-label={restorePhase(restoreState.phase)}/>}
                {restoreState.status === 'completed' && <p className="small">{c('所有還原步驟已完成', 'All restore steps complete', 'すべての復元手順が完了')} · 100%</p>}
                <p className="small backup-restore-file">{restoreState.fileName}</p>
                {restoreState.error && !error && <p role="alert" className="error-box">{t(restoreState.error)}</p>}
                <details className="backup-restore-details"><summary>{c('還原詳情', 'Restore details', '復元の詳細')}</summary>
                    <p><time dateTime={restoreState.backupCreatedAt}>{dateTime(restoreState.backupCreatedAt)}</time></p>
                    <p>{restoreState.receivedChunks}/{restoreState.totalChunks} {t('已驗證區塊')}</p>
                </details>
            </div>}
            <label className="field"><span>{t('選擇完整備份')}</span><input type="file" accept=".atlas,application/octet-stream" disabled={!!busy} onChange={event => { const file = event.target.files?.[0]; if (file) void choose(file); event.target.value = ''; }}/></label>
            {selection && <div className="backup-restore-selection"><p>{selection.file.name} · {dateTime(selection.manifest.createdAt)} · {backupContentsMessage(selection.manifest.recordCount, selection.manifest.entries.filter(entry => entry.type === 'media').length)}</p><Button kind="primary" disabled={!!busy} onClick={restore}>{t('確認還原或接續')}</Button></div>}
        </details>
""" +s[end:]
insert="""const restorePhase = (phase: BundleRestoreState['phase']) => ({
    reading: c('正在讀取備份', 'Reading backup', 'バックアップを読み込み中'),
    uploading: c('正在傳送備份', 'Transferring backup', 'バックアップを転送中'),
    records: c('正在還原紀錄', 'Restoring records', '記録を復元中'),
    media: c('正在儲存原始附件', 'Saving original attachments', '元の添付ファイルを保存中'),
    drafts: c('正在還原未完成草稿', 'Restoring unfinished drafts', '未完成の下書きを復元中'),
    finishing: c('正在完成還原', 'Finishing restore', '復元を完了中'),
    completed: c('還原已完成', 'Restore complete', '復元が完了しました'),
}[phase]);

"""
s=s.replace('/** File-system-backed downloads',insert+'/** File-system-backed downloads')
p.write_text(s)
p=r/'apps/web/src/components/BackupBundles.css'
p.write_text(p.read_text()+"""
.backup-restore-status { display: grid; gap: .75rem; margin-block: 1rem; padding: 1rem; border: 1px solid var(--line); border-inline-start: 3px solid var(--accent); border-radius: .5rem; min-inline-size: 0; }
.backup-restore-counts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .75rem; margin: 0; }
.backup-restore-counts div { display: grid; gap: .25rem; }
.backup-restore-counts dt { color: var(--muted); font-size: .875rem; }
.backup-restore-counts dd { margin: 0; font-size: 1.125rem; font-variant-numeric: tabular-nums; }
.backup-restore-file, .backup-restore-selection { overflow-wrap: anywhere; }
.backup-restore-selection { display: grid; justify-items: start; gap: .75rem; margin-block-start: 1rem; }
.backup-restore-status .backup-restore-details { padding-block-start: .5rem; }
@container backup-bundles (inline-size < 25rem) {
    .backup-restore-counts { grid-template-columns: minmax(0, 1fr); gap: .5rem; }
    .backup-restore-counts div { grid-template-columns: minmax(0, 1fr) auto; align-items: baseline; gap: .5rem; }
}
""")
print('Restore view now keeps the existing job stage and presents native resume after return.')
