from pathlib import Path
atlas=Path('/home/nvidia/ping/training-atlas')
kanso=Path('/home/nvidia/ping/kanso')
p=atlas/'apps/web/src/pages/Training.tsx'
s=p.read_text()
old="""            if (action === 'progress') {
                owner.toast(c('訓練進度已儲存', 'Workout progress saved', 'トレーニングの進捗を保存しました'));
                return;
            }"""
new="""            if (action === 'progress' || action === 'save' && hasPlanned) {
                owner.toast(action === 'progress' ? c('訓練進度已儲存', 'Workout progress saved', 'トレーニングの進捗を保存しました')
                    : c('已儲存，' + plannedCount + ' 組待記錄', 'Saved, ' + plannedCount + ' sets remaining', '保存済み・残り ' + plannedCount + ' セット'));
                return;
            }"""
assert s.count(old)==1;s=s.replace(old,new);p.write_text(s)
p=atlas/'apps/web/src/components/SetLogger.tsx';s=p.read_text()
needle="    const [orderAnnouncement, setOrderAnnouncement] = React.useState('');"
assert s.count(needle)==1
s=s.replace(needle,needle+"""
    const [removedDraft, setRemovedDraft] = React.useState<Draft | null>(null);
    React.useEffect(() => setRemovedDraft(null), [block.id, ctx.repo, ctx.user.id, ctx.privacyGeneration]);""")
needle="""        update({ ...state, drafts: state.drafts.filter(item => item.id !== draft.id), edits, positions: Object.keys(positions).length ? positions : undefined });
        return true;
    }
    function addSet"""
assert s.count(needle)==1
s=s.replace(needle,"""        update({ ...state, drafts: state.drafts.filter(item => item.id !== draft.id), edits, positions: Object.keys(positions).length ? positions : undefined });
        setRemovedDraft(row ? null : draft);
        return true;
    }
    function restoreRemovedDraft() {
        if (!removedDraft || !loaded.current || !isCurrent() || disabled || busy.current) return;
        update({ ...current.current, drafts: [...current.current.drafts, removedDraft] });
        setRemovedDraft(null);
    }
    function addSet""")
needle="""<Icon name="plus" size={16}/>{t('新增組')}</Button></div>"""
assert s.count(needle)==1
s=s.replace(needle,"""<Icon name="plus" size={16}/>{t('新增組')}</Button>{removedDraft && <Button kind="text small" disabled={!!saving || disabled} onClick={restoreRemovedDraft}>{c('復原刪除', 'Undo delete', '削除を元に戻す')}</Button>}</div>""")
p.write_text(s)
p=kanso/'src/App.tsx';s=p.read_text();old='if (meta?.kind === "canvas" && !restoringList) setDeskReading(true);'
assert s.count(old)==1;s=s.replace(old,'if ((meta?.kind === "canvas" || meta?.kind === "document") && !restoringList) setDeskReading(true);');p.write_text(s)
p=kanso/'src/components/CanvasEditor.tsx';s=p.read_text()
old='            <NoteExportMenu note={note} onCanvasExport={exportCanvas} busy={!drawing || exporting}/>'
assert s.count(old)==1;s=s.replace(old,'')
needle='        {sourceAction && <button className="canvas-open-source"'
assert s.count(needle)==1;s=s.replace(needle,'        <NoteExportMenu note={note} onCanvasExport={exportCanvas} busy={!drawing || exporting} compact/>\n'+needle);p.write_text(s)
p=kanso/'src/components/NoteExportMenu.tsx';s=p.read_text()
s=s.replace('busy = false }: {','busy = false, compact = false }: {')
s=s.replace('  busy?: boolean;','  busy?: boolean;\n  compact?: boolean;')
s=s.replace('return <details className="export-submenu">','return <details className={"export-submenu" + (compact ? " canvas-export-menu" : "")}>')
s=s.replace('<summary><Download size={15}/><span>匯出</span><ChevronRight size={14}/></summary>','<summary className={compact ? "icon-button" : undefined} aria-label={compact ? "匯出白板" : undefined} title={compact ? "匯出白板" : undefined}><Download size={compact ? 17 : 15}/>{!compact && <><span>匯出</span><ChevronRight size={14}/></>}</summary>')
s=s.replace('          event.currentTarget.closest("details.document-menu,details.canvas-actions-menu")?.removeAttribute("open");','          event.currentTarget.closest("details.export-submenu")?.removeAttribute("open");\n          event.currentTarget.closest("details.document-menu,details.canvas-actions-menu")?.removeAttribute("open");')
s=s.replace('onClick={event => event.currentTarget.closest("details.document-menu,details.canvas-actions-menu")?.removeAttribute("open")}','onClick={event => { event.currentTarget.closest("details.export-submenu")?.removeAttribute("open"); event.currentTarget.closest("details.document-menu,details.canvas-actions-menu")?.removeAttribute("open"); }}')
p.write_text(s)
p=kanso/'src/components/canvas-focus.css';s=p.read_text();s+="""

/* Canvas export shares the existing tools row. */
.canvas-export-menu { position:relative; flex:none; }
.canvas-export-menu > summary { display:flex; align-items:center; justify-content:center; min-width:34px; min-height:34px; padding:5px; list-style:none; cursor:pointer; }
.canvas-export-menu > summary::-webkit-details-marker { display:none; }
.canvas-export-menu > .export-formats { position:absolute; z-index:30; inset-block-start:100%; inset-inline-end:0; min-width:180px; width:max-content; max-width:calc(100vw - 24px); max-height:calc(100dvh - 80px); overflow:auto; padding:6px; background:var(--surface); border:1px solid var(--line); border-radius:8px; box-shadow:0 8px 24px #0002; }
@media(max-width:760px) { .canvas-export-menu > summary { width:44px; height:44px; padding:6px; } }
"""
p.write_text(s)
print('updated Save route, new-draft Undo, document reading width, direct canvas export')
