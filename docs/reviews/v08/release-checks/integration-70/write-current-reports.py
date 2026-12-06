from pathlib import Path
import json,shutil,difflib
R=Path('/home/nvidia/ping/productive-ui'); E=R/'evidence/v08/stillwork-redo-74'; D=R/'docs/reviews/v08/stillwork-redo-74'
for n in [1,2,3]:shutil.copy2(R/f'.artifacts/stillwork-redo-74/replay-attempt{n}.log',E/(f'replay-attempt{n}.log'))
shutil.copy2(R/'.artifacts/stillwork-redo-74/canonical-replay.log',E/'canonical-replay.log')
patch=''.join(''.join(difflib.unified_diff((E/'source-before'/n).read_text().splitlines(True),(E/'source-after'/n).read_text().splitlines(True),fromfile='a/docs/demo/'+n,tofile='b/docs/demo/'+n)) for n in ['demo.js','index.html','sw.js'])
(D/'implementation.patch').write_text(patch)
(D/'README.md').write_text("""# Stillwork39 — complete document Redo

The fresh ordinary71 reviewer found that a document middle edit could be undone but neither Ctrl+Shift+Z nor Ctrl+Y restored it. The current frozen38 verdict remains 96/100. This follow-up implements a real forward history and preserves the original full document.

## Implemented behavior

The per-document edit history now retains past and future snapshots. Undo saves the current state before restoring its predecessor. Redo restores that saved forward state. A new edit clears the abandoned forward branch. Title and body changes share the document history. Switching documents and Delete/Undo retain the existing per-document history object.

The existing Undo button, keyboard shortcuts, save boundaries, native backup schema, document IDs and conversation links remain in use. The canonical demo receives exactly demo.js, index.html and sw.js from frozen39. The service-worker version changes with the corrected script.

## Same-input result

| Operation | Frozen38 | Frozen39 |
| --- | --- | --- |
| Native middle edit and full Undo | Pass | Pass |
| Ctrl+Shift+Z restores entire edit | Fails; remains original | Pass |
| Ctrl+Y restores entire edit | Fails; remains original | Pass |
| Title Undo/Redo preserves body | Recorded in follow-up | Pass |
| New edit after Undo discards old Redo branch | Recorded in follow-up | Pass |
| Complete final state after whole-browser offline restart | Recorded in follow-up | Pass |
| Fresh-profile native import/export | Recorded in follow-up | All complete fields exact |

The focused replay passes 26 checks. All unrelated conversations, replies, saved notes, unsaved note drafts, identities, order, prior activity and relationships remain exact. The final native backup preserves the intended full title and body. A separate canonical import/offline replay passes six checks, including the actual offline service-worker response and complete values after closing the whole browser.

## Evidence and replay

- [Complete replay outcome](../../../../evidence/v08/stillwork-redo-74/verification.json)
- [Before: full original/edit/Undo/Redo text](../../../../evidence/v08/stillwork-redo-74/before-complete-edit-values.json)
- [After: full original/edit/Undo/Redo text](../../../../evidence/v08/stillwork-redo-74/after-complete-edit-values.json)
- [Final native workspace](../../../../evidence/v08/stillwork-redo-74/after-native-final.json)
- [Offline reopened native workspace](../../../../evidence/v08/stillwork-redo-74/after-native-offline-reopened.json)
- [Fresh-transfer native workspace](../../../../evidence/v08/stillwork-redo-74/after-native-fresh-transfer.json)
- [Canonical verification](../../../../evidence/v08/stillwork-redo-74/canonical/verification.json)
- [Exact source patch](implementation.patch)
- [Replay](replay.py) and [canonical replay](canonical-replay.py)
- [Frozen application](../../../studies/stillwork/refinement-39/demo/)

The first two harness attempts used hidden desktop navigation selectors. Their scripts, full errors and partial observations are retained. The third uses the visible Documents control on desktop and its existing picker on phone, with no forced clicks.

The shipping interaction guidance now requires preserving Undo, Redo and the new branch after Undo whenever an editor manages its own history. The existing narrow-editor regression also checks both Redo shortcuts. No new independent score is assigned by the implementer.
""")
for name in ['README.md','README.zh-TW.md']:
 p=R/name;lines=p.read_text().splitlines()
 for i,line in enumerate(lines):
  if line.startswith('| Training Atlas |'):
   lines[i]='| Training Atlas | Evolution67 is deployed: four daily destinations, full session/meal writing with Save in reach, complete enlarged dates and truthful pending state. Actual integration passes 90 affected tests. | [Matched views, complete native data and deployment](docs/cases/products/atlas/v08/iteration-67/README.md) |' if name=='README.md' else '| Training Atlas | Evolution67 已上線：四個日常入口、完整訓練與餐點備註、可直接按到的儲存、放大後仍完整的日期，以及符合實際紀錄的儲存狀態。整合後 90 項受影響測試通過。 | [前後對比、完整原始資料與部署](docs/cases/products/atlas/v08/iteration-67/README.md) |'
  if line.startswith('| Kanso |'):
   lines[i]='| Kanso | Evolution68 is deployed: earlier prose, a readable notebook index and direct tag editing. On a short phone with 2× text, visible editor height grows 62%; complete native work survives offline restart and transfer. | [Matched views, failures and deployment](docs/cases/products/kanso/v08/iteration-68/README.md) |' if name=='README.md' else '| Kanso | Evolution68 已上線：正文提早出現、筆記本索引更清楚、標籤可直接編輯。短手機兩倍字體下，可見編輯區增加 62%；完整內容通過離線重開與原生移轉。 | [前後對比、原始失敗與部署](docs/cases/products/kanso/v08/iteration-68/README.md) |'
  lines[i]=lines[i].replace('399 paired views','414 paired views').replace('399 組前後對比','414 組前後對比')
 p.write_text('\n'.join(lines)+'\n')
for product,it,summary in [('training-atlas',67,'Four daily destinations, complete session and meal writing, native date reflow and truthful save state.'),('kanso',68,'Earlier prose, readable notebook context and direct tag authoring; 62% more visible editor height on a short phone at 2× text.')]:
 p=R/f'docs/cases/{product}.md';s=p.read_text();pos=s.index('\n\n')+2;slug='atlas' if product=='training-atlas' else 'kanso'
 s=s[:pos]+f'## Current deployed evolution {it}\n\n{summary} [Current matched views and deployment](products/{slug}/v08/iteration-{it}/README.md).\n\n## Earlier study\n\n'+s[pos:];p.write_text(s)
p=R/'docs/cases/README.md';s=p.read_text().replace('[Selected-day detail and browser history](training-atlas.md)','[Daily navigation and complete note writing](products/atlas/v08/iteration-67/README.md)').replace('[Mobile database editing and return context](kanso.md)','[Earlier prose and direct tag authoring](products/kanso/v08/iteration-68/README.md)');p.write_text(s)
p=R/'docs/compare/index.html';p.write_text(p.read_text().replace('399 matched real-product views','414 matched real-product views'))
p=R/'docs/reviews/v08/release-checks/integration-70/README.md';s=p.read_text();s+='\n## Daily applications and working cases\n\nAtlas67 and Kanso68 are integrated into their actual source trees and deployed as frontend updates. Atlas passes 90 affected tests, typecheck and build; 2,999 build files match the frozen candidate, with only the existing service-worker build time differing. Kanso retains the concurrent database-toolbar changes and serves its exact actual build from the existing container. The public Kanso entry is the established authentication gateway.\n\nMANRI5 is integrated into its canonical application and passes full native import and offline browser restart. Stillwork39 restores document Redo, with 26 focused checks and six canonical native/offline checks. [Its replay and exact patch](../../stillwork-redo-74/README.md) retain the original failed behavior and harness attempts.\n\nThe gallery adds 15 same-data pairs, for 414 total. [Publication record](../../../../../evidence/v08/release-integration-70/case-publication.json), [Atlas deployment](../../../../../evidence/v08/release-integration-70/atlas67/deployment.json), [Kanso deployment](../../../../../evidence/v08/release-integration-70/kanso68/deployment.json).\n';p.write_text(s)
print('PUBLIC_REPORTS_UPDATED')
