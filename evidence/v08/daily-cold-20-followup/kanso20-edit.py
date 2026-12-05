from pathlib import Path
import shutil
root=Path('/home/nvidia/ping/kanso')
ev=Path('/home/nvidia/ping/productive-ui/evidence/v08/daily-cold-20-followup')
for rel in ['src/components/CanvasEditor.tsx','src/components/NoteSurface.tsx','src/workspace-modern.css']:
 p=root/rel;q=ev/'kanso-before-source'/rel;q.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(p,q)
p=root/'src/components/CanvasEditor.tsx';s=p.read_text()
needle='  useEffect(() => {\n    if (!drawing) return;\n    drawing.updateScene({\n      appState: { viewBackgroundColor:'
assert s.count(needle)==1
insert='''  useEffect(() => {
    if (!drawing) return;
    let live = true, pending = true, queued = false;
    const fitText = () => {
      queued = false;
      if (!live || !pending || drawing.getAppState().editingTextElement) return;
      const scene = drawing.getSceneElementsIncludingDeleted();
      const automatic = scene.filter((el: any) => el.type === "text" && !el.isDeleted
        && el.autoResize !== false && !el.containerId && !el.customData?.noteCardId);
      if (!automatic.length) return;
      pending = false;
      const fitted = restoreElements(structuredClone(automatic), null, { refreshDimensions: true });
      const replacements = new Map();
      for (const measured of fitted) {
        const original = automatic.find((el: any) => el.id === measured.id);
        if (original && (Math.abs(original.width - measured.width) > 0.01 || Math.abs(original.height - measured.height) > 0.01))
          replacements.set(original.id, newElementWith(original, { width: measured.width, height: measured.height }));
      }
      if (replacements.size) drawing.updateScene({
        elements: scene.map((el: any) => replacements.get(el.id) || el),
        captureUpdate: CaptureUpdateAction.NEVER,
      });
    };
    const schedule = () => {
      if (!pending || queued) return;
      queued = true;
      queueMicrotask(fitText);
    };
    const fontsLoaded = () => { pending = true; schedule(); };
    const stop = drawing.onChange(schedule);
    document.fonts.addEventListener("loadingdone", fontsLoaded);
    void document.fonts.ready.then(() => { if (live) fontsLoaded(); });
    schedule();
    return () => { live = false; stop(); document.fonts.removeEventListener("loadingdone", fontsLoaded); };
  }, [drawing]);
'''
s=s.replace(needle,insert+needle);p.write_text(s)
p=root/'src/components/NoteSurface.tsx';s=p.read_text()
old='      aria-label="筆記標題"\n      value={value}'
new='      aria-label="筆記標題"\n      title={value}\n      value={value}'
assert s.count(old)==1;s=s.replace(old,new)
old='      onBlur={() => { pendingFocus.current?.disconnect(); onBlur(); }}'
new='      onBlur={(event) => { event.currentTarget.scrollTop = 0; pendingFocus.current?.disconnect(); onBlur(); }}'
assert s.count(old)==1;s=s.replace(old,new);p.write_text(s)
p=root/'src/workspace-modern.css';s=p.read_text()+'''
/* The phone keeps the opening paragraph in view; focusing the existing title
   field reveals its complete editable text. */
@media (max-width: 760px) {
  .kind-document .document-title:not(:focus) { max-block-size: 2.5em; overflow: hidden; }
  .kind-document .document-title:focus { max-block-size: none; }
}
'''
p.write_text(s)
print('Kanso native automatic text dimensions and mobile title edited; before copies retained.')
