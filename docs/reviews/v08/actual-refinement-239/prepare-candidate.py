"""Prepare scoped frontend candidates from the verified 231 source copies."""
from pathlib import Path
import difflib,json
ROOT=Path('/home/nvidia/ping/productive-ui')
WORK=ROOT/'.artifacts/actual-refinement-239'
OUT=ROOT/'evidence/v08/actual-refinement-239'
changes=[]
def edit(product,relative,old,new):
    path=WORK/(product+'-source')/relative
    original=path.read_text()
    assert original.count(old)==1,(product,relative,original.count(old))
    before=OUT/'source-before'/product/relative
    if not before.exists():
        before.parent.mkdir(parents=True,exist_ok=True);before.write_text(original)
    revised=original.replace(old,new)
    path.write_text(revised)
    target=OUT/'source'/product/relative
    target.parent.mkdir(parents=True,exist_ok=True);target.write_text(revised)
    if (product,relative) not in changes:changes.append((product,relative))
edit('atlas','apps/web/src/components/SetLogger.tsx',
     "+recordedCount+' / '+rows.length+' '+t('組')",
     "+recordedCount+' '+t('組')")
edit('atlas','apps/web/src/components/SetLogger.tsx',
     '<span>{recordedCount} / {rows.length}</span>',
     '<span>{recordedCount}</span>')
edit('kanso','src/localization-layout.css',
     '.notes-pane .list-header h1,\n.notes-pane .note-row-title,\n.notes-pane .note-row-meta > span {',
     '.notes-pane .list-header h1 {')
edit('kanso','src/App.tsx',
     '                    className="note-open"\n                    data-note-id={n.id}',
     '                    className="note-open"\n                    title={n.title || uiText("未命名")}\n                    data-note-id={n.id}')
edit('kanso','src/App.tsx',
     '<span>{notebookNames.get(n.notebook_id) || kindLabels[n.kind]}</span>',
     '<span title={notebookNames.get(n.notebook_id) || kindLabels[n.kind]}>{notebookNames.get(n.notebook_id) || kindLabels[n.kind]}</span>')
edit('kanso','src/App.tsx',
'''            onOpen={(id, block, beside) =>
              void openNote(id, block, beside ? "new" : "current")
            }''',
'''            onOpen={(id, block, beside) => {
              void openNote(id, block, beside ? "new" : "current").then(() => {
                if (block || activeId.current !== id) return;
                requestAnimationFrame(() => {
                  if (activeId.current !== id) return;
                  document.querySelector<HTMLElement>(
                    '[aria-labelledby="note-tab-' + CSS.escape(id) + '"] .document-title',
                  )?.focus({ preventScroll: true });
                });
              }).catch(report);
            }}''')
patch=[]
for product,relative in changes:
    before=OUT/'source-before'/product/relative
    after=OUT/'source'/product/relative
    patch.extend(difflib.unified_diff(before.read_text().splitlines(True),after.read_text().splitlines(True),fromfile=product+'/'+relative,tofile='candidate/'+product+'/'+relative))
(OUT/'source.patch').write_text(''.join(patch))
(OUT/'source-changes.json').write_text(json.dumps([{'product':p,'path':r} for p,r in changes],indent=2)+'\n')
print(json.dumps({'files':len(changes),'products':['atlas','kanso']}))
