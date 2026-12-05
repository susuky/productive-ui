import pathlib,json,datetime
ROOT=pathlib.Path('/home/nvidia/ping')
a=ROOT/'training-atlas';k=ROOT/'kanso'
def replace(path,old,new):
 s=path.read_text()
 if old not in s:raise RuntimeError('Expected source section absent: '+str(path))
 path.write_text(s.replace(old,new,1))
replace(a/'apps/web/src/components/TodayOverview.css','.today-heading { flex-wrap:nowrap; }','.today-heading { flex-wrap:nowrap; }')
with (a/'apps/web/src/components/TodayOverview.css').open('a') as f:f.write("""
/* Keep enlarged labels intact and let metric columns follow their text. */
.today-heading-identity { min-inline-size:0; }
.today-heading-identity h1 { white-space:nowrap; }
.today-workout-heading { flex-wrap:wrap; }
.today-workout-heading > svg,.today-workout-status { flex:none; }
.today-workout-status { white-space:nowrap; }
.today-energy { grid-template-columns:repeat(auto-fit,minmax(min(100%,9em),1fr)); column-gap:1rem; }
.today-energy a > span { min-inline-size:0; }
.today-energy > a:nth-child(2) { padding-inline-start:0; border-inline-start:0; }
@media(max-width:760px) {
 .today-heading-actions :is(.btn.icon,.page-coach-anchor .btn) { inline-size:44px; min-inline-size:44px; padding:8px; }
 .today-heading-identity time { white-space:normal; }
 .today-workout { padding:14px 16px; }
 .today-workout h2 { order:1; display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden; }
 .today-workout > .btn.primary { order:2; min-block-size:44px; padding:10px 12px; margin-block:4px 12px; }
 .today-workout-progress { order:3; }
 .today-workout-advice { order:4; }
 .today-workout-preview { order:5; margin-block-end:0; }
 .today-plan-list { order:6; }
}
@media(max-width:760px) and (max-height:450px) {
 .today-workout h2 { -webkit-line-clamp:1; }
}
""")
with (a/'apps/web/src/pages/Journal.css').open('a') as f:f.write("""
/* Card width follows readable text; dates reserve room for their native picker. */
.journal-shell .day-grid:not(.single) { grid-template-columns:repeat(auto-fit,minmax(min(100%,24em),1fr)); }
.journal-shell .day-card > header { flex-wrap:wrap; }
.journal-shell .day-card > header > div:first-child { flex:1 1 16em; }
.journal-shell .day-card .day-actions { flex:1 1 12em; justify-content:flex-start; }
.journal-period-bar > .journal-date-controls { min-inline-size:0; max-inline-size:100%; }
.journal-shell .journal-date-controls input[type=date] { inline-size:12em; width:12em; max-inline-size:100%; max-width:100%; min-inline-size:0; }
""")
p=a/'apps/web/src/components/WorkoutForm.tsx'
replace(p,'interface SessionFormProps { ctx: UIContext; row?: RecordRow; initialDate?: string; onCreated?: (session: RecordRow) => void; }','interface SessionFormProps { ctx: UIContext; row?: RecordRow; initialDate?: string; onCreated?: (session: RecordRow) => void; focusNote?: boolean; }')
replace(p,'export function SessionForm({ ctx, row, initialDate, onCreated }: SessionFormProps)','export function SessionForm({ ctx, row, initialDate, onCreated, focusNote = false }: SessionFormProps)')
note='<label className="field"><span>{t(\'當日筆記\')}</span><textarea name="note" value={note} onChange={event => setNote(event.target.value)}/></label>'
replace(p,note,'')
needle='<label className="field"><span>{t(\'訓練名稱（選填）\')}</span><input name="name" value={name} maxLength={160} onChange={event => setName(event.target.value)}/></label>'
replace(p,needle,needle+'\n            {row && <label className="field"><span>{t(\'當日筆記\')}</span><textarea name="note" rows={5} autoFocus={focusNote} value={note} onChange={event => setNote(event.target.value)}/></label>}')
p=a/'apps/web/src/pages/Training.tsx'
replace(p,'function WorkoutActions({ children, more, timerToggle, planReference, disabled }: { children: React.ReactNode; more: React.ReactNode; timerToggle: React.ReactNode; planReference: React.ReactNode; disabled: boolean })','function WorkoutActions({ children, more, timerToggle, planReference, noteAction, disabled }: { children: React.ReactNode; more: React.ReactNode; timerToggle: React.ReactNode; planReference: React.ReactNode; noteAction: React.ReactNode; disabled: boolean })')
replace(p,'}}><div className="workout-quick-actions" role="group" aria-label={t(\'訓練紀錄\')}>','}}><div className="workout-quick-actions" role="group" aria-label={t(\'訓練紀錄\')}>{noteAction}')
old='<Button kind="text small" disabled={disabled} aria-label={c(\'日期與訓練目的\', \'Date and intent\', \'日付・目的\')} title={c(\'日期與訓練目的\', \'Date and intent\', \'日付・目的\')} onClick={() => ctx.modal(c(\'訓練設定\', \'Workout settings\', \'トレーニング設定\'), <SessionForm ctx={ctx} row={session}/>)}><Icon name="calendar" size={18}/>{t(\'訓練設定\')}</Button>'
replace(p,old,'')
needle='planReference={<WorkoutPlanReference ctx={ctx} date={session.data.date} session={session} disabled={disabled}/>}'
action='noteAction={<Button kind="text small workout-icon-action" disabled={disabled} aria-label={c(\'當日筆記與訓練設定\', \'Workout notes and settings\', \'当日のメモと設定\')} title={c(\'當日筆記與訓練設定\', \'Workout notes and settings\', \'当日のメモと設定\')} onClick={() => ctx.modal(c(\'訓練設定\', \'Workout settings\', \'トレーニング設定\'), <SessionForm ctx={ctx} row={session} focusNote/>)}><Icon name="edit" size={18}/></Button>}'
replace(p,needle,needle+'\n                    '+action)

p=k/'src/components/CanvasEditor.tsx'
replace(p,'    let frame = requestAnimationFrame(() => {\n      if (Object.keys(restoredSelection.current).length) {','    let initialized = false;\n    const restoreCamera = () => {\n      const content = drawing.getSceneElements();\n      // The API can arrive before initialData. Frame the restored native scene.\n      if (initial.current.elements.some((element: any) => !element.isDeleted) && !content.length) return;\n      initialized = true;\n      if (Object.keys(restoredSelection.current).length) {')
replace(p,'        const content = drawing.getSceneElements(), state = drawing.getAppState();\n        const selected = content.filter((el: any) => state.selectedElementIds[el.id] || restoredSelection.current[el.id]);','        const state = drawing.getAppState();\n        const selected = content.filter((el: any) => state.selectedElementIds[el.id] || restoredSelection.current[el.id]);')
replace(p,'        preserveCenter(saved.width, saved.height, width, height, initial.current.appState);\n      }\n    });\n    const observer = new ResizeObserver(() => {','        preserveCenter(saved.width, saved.height, width, height, initial.current.appState);\n      }\n    };\n    let frame = requestAnimationFrame(restoreCamera);\n    const stopInitial = drawing.onChange(() => {\n      if (initialized) return;\n      cancelAnimationFrame(frame);\n      frame = requestAnimationFrame(restoreCamera);\n    });\n    const observer = new ResizeObserver(() => {')
replace(p,'      frame = requestAnimationFrame(() => {\n        width = nextWidth;\n        height = nextHeight;','      frame = requestAnimationFrame(() => {\n        width = nextWidth;\n        height = nextHeight;\n        if (!initialized) { restoreCamera(); return; }')
replace(p,'    return () => { observer.disconnect(); cancelAnimationFrame(frame); };\n  }, [drawing]);','    return () => { stopInitial(); observer.disconnect(); cancelAnimationFrame(frame); };\n  }, [drawing]);')
needle='      drawing.updateScene({ appState: { scrollX, scrollY }, captureUpdate: CaptureUpdateAction.NEVER });'
insert="""      const scene = drawing.getSceneElements();
      const intersects = (element: any, x: number, y: number, w: number, h: number) => {
        const [left, top, right, bottom] = getCommonBounds([element]);
        return (right + x) * zoom > 0 && (left + x) * zoom < w
          && (bottom + y) * zoom > 0 && (top + y) * zoom < h;
      };
      const previouslyVisible = scene.filter((element: any) => intersects(element, state.scrollX, state.scrollY, previousWidth, previousHeight));
      if (previouslyVisible.length && !scene.some((element: any) => intersects(element, scrollX, scrollY, nextWidth, nextHeight))) {
        const [x1, y1, x2, y2] = getCommonBounds(previouslyVisible);
        scrollX = nextWidth / (2 * zoom) - (x1 + x2) / 2;
        scrollY = nextHeight / (2 * zoom) - (y1 + y2) / 2;
      }
"""
replace(p,needle,insert+needle)
p=k/'src/App.tsx'
replace(p,'  const rowHeight = sourceList ? 60 : 82,','  const [measuredRowHeight, setMeasuredRowHeight] = useState(0);\n  const rowHeight = Math.max(sourceList ? 60 : 82, measuredRowHeight),')
needle='  const trail: TrailItem[] = [];'
effect="""  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const copies = Array.from(list.querySelectorAll<HTMLElement>(".note-row-copy"));
    const measure = () => {
      const height = Math.ceil(Math.max(sourceList ? 60 : 82, ...copies.map(copy => {
        const style = getComputedStyle(copy.closest(".note-open")!);
        return copy.getBoundingClientRect().height + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      })));
      if (height === rowHeight) return;
      const index = Math.floor(list.scrollTop / rowHeight);
      if (sorted[index]) scrollAnchor.current = { id: sorted[index].id, top: list.scrollTop, inset: list.scrollTop - index * rowHeight };
      setMeasuredRowHeight(height);
    };
    const observer = new ResizeObserver(measure);
    copies.forEach(copy => observer.observe(copy));
    measure();
    return () => observer.disconnect();
  }, [sourceList, visible[0]?.id, visible.length, rowHeight]);
"""
replace(p,needle,effect+needle)
replace(p,'  }, [sorted]);\n  useEffect(() => {\n    const id = active?.id;','  }, [sorted, rowHeight]);\n  useEffect(() => {\n    const id = active?.id;')
p=k/'src/components/active-workspace.css'
replace(p,'/* The existing tab control carries identity when a short canvas needs height. */\n@media (max-width:760px) and (max-height:450px) {','/* The existing tab control carries canvas identity and preserves its workspace. */\n@media (max-width:760px) {')
with (k/'src/workspace-modern.css').open('a') as f:f.write("""
/* Text enlargement grows controls and virtual rows instead of overlapping them. */
.sidebar { container:sidebar / inline-size; }
.sidebar .brand { block-size:auto; min-block-size:52px; }
.sidebar .new-note-control { align-items:stretch; }
.sidebar .new-note-control > .primary-button,.sidebar .new-kind-toggle { block-size:auto; min-block-size:36px; }
.sidebar .new-note-control > .primary-button { min-inline-size:0; white-space:normal; }
.notes-pane .list-header { block-size:auto; min-block-size:52px; }
.notes-pane .list-search { block-size:auto; min-block-size:34px; }
.notes-pane .note-row-meta { flex-wrap:wrap; }
.notes-pane .note-row-meta time { white-space:nowrap; }
@container sidebar (max-width:12em) {
 .sidebar .workspace-search kbd { display:none; }
}
""")
p=pathlib.Path('/home/nvidia/ping/productive-ui/docs/cases/products/atlas/v08/iteration-19/verify.py')
replace(p,"   ns['E']=EA if cmd.get('product','atlas')=='atlas' else EK","   ns['E']=EA if cmd.get('product','atlas')=='atlas' else EK\n   globals()['E']=ns['E']")
print(json.dumps({'appliedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'atlas':['TodayOverview.css','Journal.css','WorkoutForm.tsx','Training.tsx'],'kanso':['CanvasEditor.tsx','App.tsx','active-workspace.css','workspace-modern.css']}))
