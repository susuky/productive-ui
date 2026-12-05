from pathlib import Path
from datetime import datetime,timezone
import json,shutil
gallery=repo/'docs/assets/daily-24-23'
gallery.mkdir(exist_ok=True)
gallery_sources=[
 ('final-atlas-home-short-1440x900.png','atlas-home-after.png'),
 ('frozen-kanso-note-1440x900.png','kanso-writing-after.png')]
for source,dest in gallery_sources:
    shutil.copy2(repo/'docs/reviews/v08/daily-cold-23-followup'/source,gallery/dest)
home=repo/'docs/index.html'
text=home.read_text()
for old,new in [
 ('assets/daily-18-16/kanso-desk-after.png','assets/daily-24-23/kanso-writing-after.png'),
 ('assets/daily-18-16/atlas-journal-after.png','assets/daily-24-23/atlas-home-after.png'),
 ('Kanso presents a featured research note above a clear list of notebooks and related work','Kanso keeps a long research note, writing tools and notebook navigation in view'),
 ('Training Atlas journal with compact date controls and recorded and pending sets','Training Atlas pairs the current workout with a clearly dated recovery score and recent progress')]:
    assert old in text,old
    text=text.replace(old,new,1)
home.write_text(text)
entry_results=[]
for width,height in [(1440,900),(390,420)]:
  for doubled in [False,True]:
    label=f'entry-{width}x{height}-'+('2x' if doubled else 'normal')
    ec=pui_browser.new_context(viewport={'width':width,'height':height})
    ep=ec.new_page()
    try:
      ep.goto('http://127.0.0.1:5840/',wait_until='networkidle')
      if doubled:h26_double_text(ep,label)
      ep.screenshot(path=str(h26raw/(label+'-first.png')))
      link=ep.locator('.install-foot a[href^="demo/"]')
      assert link.count()==1
      assert link.inner_text().strip()=='Open workspace'
      link.scroll_into_view_if_needed()
      rect=link.bounding_box()
      assert rect['x']>=0 and rect['x']+rect['width']<=width+1,rect
      ep.screenshot(path=str(h26raw/(label+'-entry.png')))
      link.click()
      ep.wait_for_url('**/demo/?scene=inbox&mode=after')
      assert ep.locator('.inbox-workspace').is_visible()
      ep.screenshot(path=str(h26raw/(label+'-opened.png')))
      entry_results.append({'viewport':{'width':width,'height':height},'doubled':doubled,'label':'Open workspace','linkRect':rect,'actualWorkspaceNavigation':True})
    finally:ec.close()
(h26raw/'entry-results.json').write_text(json.dumps(entry_results,indent=2)+'\n')
assert h26_gate_proc.poll()==0
matrix=json.loads((h26raw/'five-viewport-final-results.json').read_text())
assert matrix['passed']==10 and not matrix['failures']
for rel in h26source+['docs/assets/daily-24-23/atlas-home-after.png','docs/assets/daily-24-23/kanso-writing-after.png']:
    dest=h26raw/'source-after'/rel
    dest.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(repo/rel,dest)
freeze={'frozenAt':datetime.now(timezone.utc).isoformat(),'candidate':'Home 26 / current docs homepage and Stillwork demo','sourceFiles':h26source+['docs/assets/daily-24-23/atlas-home-after.png','docs/assets/daily-24-23/kanso-writing-after.png'],'originalHome25Score':85,'newIndependentScore':None,'operatedViewportCases':10,'entryNavigationCases':4,'existingGatePassed':21}
(h26docs/'freeze.json').write_text(json.dumps(freeze,indent=2)+'\n')
lifecycle={'completedAt':datetime.now(timezone.utc).isoformat(),'matrixContextsClosed':10,'directionContextClosed':True,'sameContentContextClosed':True,'entryContextsClosed':4,'remainingRootBrowserContexts':len(pui_browser.contexts),'existingGatePid':h26_gate_proc.pid,'existingGateExit':h26_gate_proc.returncode,'sharedServer5840':'retained'}
(h26raw/'lifecycle.json').write_text(json.dumps(lifecycle,indent=2)+'\n')
report="""# Home 26: a clear selection, readable writing and a complete range control

[Open the homepage](https://susuky.github.io/productive-ui/) · [Open Stillwork](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after) · [Frozen candidate](freeze.json)

The [independent Home 25 review](../../ordinary-cold-24/phase1-review.md) remains 85/100. It found excellent ownership and working native transfers, a restrained workspace that was less distinctive than the entry, a small workspace entry beside the dominant hero, and cramped range text at 320px with enlarged type. Home 26 implements a separate candidate and assigns no replacement score.

## First view and continued work

Two rendered visual directions used the same original inbox, viewport and selected conversation. The selected direction uses a deep ink selection, warm reading surface and darker body text. It keeps the existing pane widths and conversation scan. The alternate direction gives more width and visual weight to a pale green rail. Both original captures remain in the evidence.

The homepage keeps its bookshop composition and installation command. Its existing installation-foot row now contains Open workspace, and the third product tab names Workspace directly. How to use remains in the existing footer links. The gallery presents the actual current Training Atlas and Kanso candidates.

[Direction decision](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-26-followup/direction-choice.json) · [Ink direction](../../../../../evidence/v08/home-26-followup/direction-ink-1440x900.png) · [Forest direction](../../../../../evidence/v08/home-26-followup/direction-forest-1440x900.png)

| Original workspace | Chosen direction |
|---|---|
| ![Home 25 original inbox](../../../../../evidence/v08/home-26-followup/before-first-inbox-1440x900.png) | ![Home 26 ink selection and reading pane](../../../../../evidence/v08/home-26-followup/direction-ink-1440x900.png) |

## Short screen with enlarged text

The native date-range control sizes with its text. The selected value reads “30 days”; the displayed date interval supplies the calendar context. On small screens the existing section chooser already identifies Analytics, so the repeated page title stays available to assistive technology without taking another visible row. The source caption reads Demo data · UTC.

| Actual 320 × 568 observation, doubled text | Home 25 | Home 26 |
|---|---:|---:|
| Selected range label | Last 30 days | 30 days |
| Native control width | 110 px | 174 px |
| Measured selected text width | 137.40 px | 84.80 px |
| Native control y | 122.70 px | 71.50 px |
| Original 30-day CSV bytes | Baseline | Exactly equal |

The full selected label, padding and native arrow fit at all ten operated viewport/text combinations. The date column remains fixed during horizontal table scrolling.

| Before | After |
|---|---|
| ![Clipped original native range](../../../../../evidence/v08/home-26-followup/before-analytics-320x568-2x.png) | ![Complete range and reclaimed working height](../../../../../evidence/v08/home-26-followup/after-analytics-320x568-2x.png) |

## Actual work survives the update

The same browser context imports the independent reviewer's actual full-workspace download, including its nonempty unsaved document. It exports the native file before the source update, reloads the updated product, exports again, then reloads offline and exports a third time. Every workspace field compares equal. The actual 30-day CSV before and after also compares byte for byte.

[Original-data comparison](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-26-followup/same-content-results.json) · [Before native workspace](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-26-followup/before-native-workspace.json) · [After native workspace](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-26-followup/after-native-workspace.json) · [Actual offline export](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-26-followup/after-offline-native-workspace.json)

## Operated verification

The final candidate completes ten meaningful workflows: 1440 × 900, 1024 × 768, 390 × 844, 320 × 568 and 390 × 420, each at normal and doubled text. Every case searches full note text, extends the complete original note, saves, reloads and downloads the workspace while retaining the neighboring unsaved note and original conversation data. It then completes a full original reply and exports the original Analytics CSV.

Text enlargement measures every HTMLElement including the root, doubles each original computed font size and each originally numeric line height, and records actual resulting values. Native appearance and browser page scale remain unchanged. Thirty current-node snapshots have no numeric discrepancies; original nonnumeric native line heights are retained in the records.

Four additional entry tasks click the actual Open workspace link on desktop and short phone, at normal and doubled text. The existing browser gate passes all 21 outcomes, including storage-error feedback, Undo, drafts, multiple-record saving, mobile navigation, analytics values, the embedded demo and application-console checks.

[Ten operated cases](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-26-followup/five-viewport-final-results.json) · [Four actual entry tasks](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-26-followup/entry-results.json) · [21-outcome gate](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-26-followup/existing-demo-gate.log) · [Owned-context closure](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-26-followup/lifecycle.json)

The complete original Home 25 report, sources, failed probes and scores remain unchanged. The next independent review operates Home 26 with its own original work.
"""
(h26docs/'README.md').write_text(report)
for folders,out in [([h25raw,h25docs],h25docs/'public-manifest.json'),([h26raw,h26docs],h26docs/'public-manifest.json')]:
    files=sorted({str(p.relative_to(repo)) for folder in folders for p in folder.rglob('*') if p.is_file() and '__pycache__' not in p.parts and p!=out})
    files.append(str(out.relative_to(repo)))
    out.write_text(json.dumps({'createdAt':datetime.now(timezone.utc).isoformat(),'count':len(files),'files':sorted(files)},indent=2)+'\n')
print('HOME26_FROZEN',json.dumps(freeze),flush=True)
print('HOME26_LIFECYCLE',json.dumps(lifecycle),flush=True)
