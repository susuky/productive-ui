from pathlib import Path
import json, shutil
from datetime import datetime, timezone
root=Path('/home/nvidia/ping/productive-ui')
ev=root/'evidence/v08/daily-cold-22-followup'
docs=root/'docs/reviews/v08/daily-cold-22-followup'
a=Path('/tmp/atlas-v08/daily-cold-22-isolated-source')
k=Path('/tmp/kanso-v08/daily-cold-22-isolated-source')
touched=[]
def edit(base, product, rel, change):
    p=base/rel
    old=p.read_text()
    snap=ev/'source-before'/product/rel
    snap.parent.mkdir(parents=True,exist_ok=True)
    if not snap.exists():snap.write_text(old)
    else:old=snap.read_text()
    new=change(old)
    if new==old:raise RuntimeError('No change '+rel)
    p.write_text(new)
    touched.append({'product':product,'path':rel,'before':str(snap.relative_to(root))})
def replace(old, before, after):
    if old.count(before)!=1:raise RuntimeError('Expected one match: '+before[:90]+' got '+str(old.count(before)))
    return old.replace(before,after,1)
edit(a,'atlas','apps/web/src/pages/PlanEditor.css',lambda s:
    replace(replace(replace(s,
      'position: sticky; inset-block-start: -1.5rem; z-index: 1;',
      'position: static;'),
      '  .plan-form .plan-editor-section-heading { inset-block-start: -1rem; }\n',''),
      '.plan-form .plan-target-metrics { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .5rem; }',
      '.plan-form .plan-target-metrics { grid-template-columns:repeat(auto-fit,minmax(min(100%,7em),1fr)); gap:.5rem; }')
    + '\n/* On short screens the form is one scrolling surface, including its actions. */\n@media (max-height:600px) {\n .plan-form { overflow-y:auto; overscroll-behavior:contain; }\n .plan-form > .plan-form-scroll { flex:none; overflow:visible; }\n .plan-form .plan-form-actions { flex:none; }\n}\n')
edit(a,'atlas','apps/web/src/pages/Settings.tsx',lambda s:replace(s,
    '<Icon name="download" size={16}/>{t("下載 CSV")}</Button>',
    '<Icon name="download" size={16}/>{c("下載 Strength Level CSV", "Download Strength Level CSV", "Strength Level CSV をダウンロード")}</Button>'))
edit(a,'atlas','apps/web/src/pages/Training.tsx',lambda s:replace(s,
    "onClick={() => ctx.modal(c('訓練設定', 'Workout settings', 'トレーニング設定'), <SessionForm ctx={ctx} row={session} focusNote/>)}",
    "onClick={() => ctx.modal(c('當日筆記與設定', 'Workout notes and settings', '当日のメモと設定'), <SessionForm ctx={ctx} row={session} focusNote/>)}"))
def overview(s):
    start=s.index('            {visible.map((entry,index)=>{')
    end=s.index('            })}',start)+len('            })}')
    block=s[start:end]
    body=block[len('            {visible.map((entry,index)=>{'):-len('            })}')]
    render='    const pairedDetails = composed && ["energy","hrv-trend","timeline","strength"].every((id,index)=>visible[index+6]?.id===id&&visible[index+6]?.width===6);\n    const renderBlock = (entry:Entry,index:number) => {'+body+'\n    };\n'
    s=s[:start]+'''            {pairedDetails ? <>
                {visible.slice(0,6).map(renderBlock)}
                <div className="overview-detail-pair">
                    <div className="overview-detail-column">{renderBlock(visible[6],6)}{renderBlock(visible[8],8)}</div>
                    <div className="overview-detail-column">{renderBlock(visible[7],7)}{renderBlock(visible[9],9)}</div>
                </div>
                {visible.slice(10).map((entry,index)=>renderBlock(entry,index+10))}
            </> : visible.map(renderBlock)}'''+s[end:]
    return replace(s,'    return <>\n        {heading',render+'    return <>\n        {heading')
edit(a,'atlas','apps/web/src/components/OverviewBlocks.tsx',overview)
edit(a,'atlas','apps/web/src/components/OverviewBlocks.css',lambda s:s+'''
/* Daily readings and logs follow their own column, without borrowing a chart's height. */
.overview-detail-pair { grid-column:1/-1; display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:1rem; min-inline-size:0; }
.overview-detail-column { display:flex; flex-direction:column; gap:1rem; min-inline-size:0; }
@container workspace (max-width:52rem) {
 .overview-detail-pair { grid-template-columns:minmax(0,1fr); gap:.75rem; }
 .overview-detail-column { gap:.75rem; }
}
''')
def canvas(s):
    s=replace(s,'FilePlus2, ArrowUpRight, Network, StickyNote, MoreHorizontal, PencilRuler, Plus, Scan, BookOpen, ArrowLeft','FilePlus2, ArrowUpRight, Network, StickyNote, MoreHorizontal, PencilRuler, Plus, Scan, BookOpen, ArrowLeft, Download')
    s=replace(s,'''    let initialized = false;
    const restoreCamera = () => {
      const content = drawing.getSceneElements();''','''    // An empty restored scene already has its camera. Its first authored element
    // must never become an initial-fit target while a pointer gesture is in flight.
    let initialized = !(initial.current?.elements || []).some((element: any) => !element.isDeleted);
    if (initialized) cameraViewportSize.current = { width, height };
    const restoreCamera = () => {
      if (initialized) return;
      const content = drawing.getSceneElements();''')
    s=replace(s,'onClick={() => { setDrawingTools(value => !value); if (drawingTools) drawing?.setActiveTool({type:"selection"}); }}','onClick={() => setDrawingTools(value => !value)}')
    s=replace(s,'aria-label="白板選單" title="白板選單"><MoreHorizontal size={17}/>','aria-label="白板檔案與操作" title="白板檔案與操作"><Download size={17}/>')
    return s
edit(k,'kanso','src/components/CanvasEditor.tsx',canvas)
edit(k,'kanso','src/components/canvas-focus.css',lambda s:s+'''
/* Canvas titles stay complete while giving the working surface the available height. */
@media (min-width:761px) {
 .note-workspace.kind-canvas > .document-heading { padding-block:8px 6px; gap:4px 12px; }
 .note-workspace.kind-canvas .document-title { font-size:20px; line-height:1.3; flex-basis:100%; }
 .note-workspace.kind-canvas .document-properties { margin:0; }
}
''')
def desk(s):
    s=replace(s,'''  .desk-feature { padding:16px 26px 12px; }
  .desk-feature-open { padding:14px 0; }
  .desk-feature-open p { -webkit-line-clamp:2; }
  .desk-opening { margin-bottom:24px; }''','''  .desk-feature { padding:12px 26px 8px; }
  .desk-feature-open { padding:10px 0; }
  .desk-feature-open h2 { font-size:clamp(28px,2.3vw,36px); line-height:1.3; }
  .desk-feature-open p { -webkit-line-clamp:2; margin:0; }
  .desk-resume-link { display:none; }
  .desk-feature-foot { padding-top:6px; }
  .desk-opening { margin-bottom:20px; }''')
    return s
edit(k,'kanso','src/components/knowledge-desk.css',desk)
edit(k,'kanso','src/components/NoteExportMenu.tsx',lambda s:replace(s,
    '{format === "zip" ? "ZIP（含附件）" : format.toUpperCase()}',
    '{format === "zip" ? "ZIP（含附件）" : format === "json" ? "Kanso JSON" : format.toUpperCase()}'))
def app(s):
    s='import { importableCanvasFile } from "./lib/nativeCanvasImport";\n'+s
    s=replace(s,'    for (const file of selectedFiles) form.append("files", file, file.name);\n','')
    s=replace(s,'''    try {
      const response = await fetch("/api/import?metadata=1", { method: "POST", body: form });''','''    try {
      for (const file of selectedFiles) {
        const upload = await importableCanvasFile(file);
        form.append("files", upload, upload.name);
      }
      const response = await fetch("/api/import?metadata=1", { method: "POST", body: form });''')
    s=replace(s,'''<button className="nav-capture icon-button" title="快速記錄" aria-label="快速記錄" onClick={() => void openCapture()}>
          <SquarePen size={16} />
        </button>''','''<button className="nav-capture icon-button" title="快速記錄" aria-label="快速記錄" onClick={() => void openCapture()}>
          速記
        </button>''')
    return s
edit(k,'kanso','src/App.tsx',app)
p=k/'src/lib/nativeCanvasImport.ts'
p.write_text('''// Route a native Excalidraw scene through the existing editable-canvas importer.
export async function importableCanvasFile(file: File): Promise<File> {
  if (!/\\.excalidraw$/i.test(file.name)) return file;
  const scene = JSON.parse(await file.text());
  if (scene?.type !== "excalidraw" || !Array.isArray(scene.elements)) {
    throw new Error("白板檔案格式不正確");
  }
  const title = file.name.replace(/\\.excalidraw$/i, "");
  return new File([JSON.stringify({
    title,
    kind: "canvas",
    content: {
      elements: scene.elements,
      files: scene.files || {},
      appState: scene.appState || {},
    },
  })], title + ".json", { type: "application/json", lastModified: file.lastModified });
}
''')
touched.append({'product':'kanso','path':'src/lib/nativeCanvasImport.ts','before':None})
(ev/'touched-files.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'files':touched},indent=2))
(docs/'working-brief.md').write_text('''# Daily cold 22 — builder follow-up

The sealed cold review remains Atlas 84 and Kanso 86. This follow-up assigns no score.

## Goal and preservation contract
Make the exact observed short-screen lesson entry and the first native canvas stroke work; reduce the observed retrieval and discovery cost within existing surfaces. Preserve the current dark olive Atlas identity and quiet cream/green Kanso identity, full authored title/body, record IDs, scene geometry/bindings, Undo, offline transactions, and actual file roundtrips.

## Actual owners
- Atlas lesson modal: PlanEditor.css fixes both the oversize sticky section and the body/footer scroll partition. The whole form becomes one scroll surface on short viewports; numeric columns follow text size.
- Atlas overview: OverviewBlocks owns equal grid rows. Default energy/log and HRV/strength pairs receive independent columns. Changed/custom arrangements keep the existing layout machinery.
- Atlas CSV entry: the existing Settings button names Strength Level before download. Session modal uses the same notes/settings name as its entry.
- Kanso blank scene: CanvasEditor camera restoration was waiting for a nonempty scene, treating the first authored rectangle as restored content and fitting during its gesture. Empty initial scenes now complete camera initialization immediately.
- Kanso tool selection: collapsing drawing controls preserves the actual native tool.
- Kanso transfer: the visible existing file picker accepts .excalidraw through a small frontend adaptation to the existing native canvas JSON importer, preserving all elements/files/appState. Menus name native JSON; the board file icon and existing quick capture cell become recognizable.
- Kanso height: canvas-only full title typography and desktop desk feature spacing. No new explanation row.

## Validation required
Use the original downloaded native files and original long bilingual inputs. Record actual first blank-board drag events/geometry at original pace, matching original scene fields after import and fresh context, actual short-screen exact2× input/blur/save, native exports, Undo/hand pan, and normal/2× workspace geometry across the original five viewports. Preserve unsuccessful attempts and method corrections.
''')
print(json.dumps({'changed':touched},indent=2))
