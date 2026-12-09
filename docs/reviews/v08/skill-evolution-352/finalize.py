from pathlib import Path
from datetime import datetime,timezone
import json,shutil
root=Path(__file__).resolve().parent;repo=root.parents[3]
after=root/'after';ev=repo/'evidence/v08/skill-evolution-352';private=repo/'.artifacts/skill-evolution-352'
licenses=root/'materials/licenses';licenses.mkdir(exist_ok=True)
for source,target in [('jakub-license.md','Jakub-MIT.txt'),('taste-license.md','Taste-MIT.txt')]:
 shutil.copyfile(private/'official'/source,licenses/target)
sources=json.loads((ev/'official-acquisition.json').read_text())+json.loads((ev/'motion-api-acquisition.json').read_text())
(root/'source-references.json').write_text(json.dumps({'routing':'after/scripts/design-catalog.py fetch_material_source; theme CLI for Hallmark','official':sources,'hallmark':json.loads((root/'materials/almanac/SOURCE.json').read_text()),'fontDecision':'Available system sans, Georgia and monospace; no font download.','implementation':'Original code and fictional demo data; external guides informed focused recipes.'},indent=2)+'\n')
(root/'sources.md').write_text("""# Sources and licenses

All 13 official guide/API/source files were acquired in full through the existing catalog's `fetch_material_source` function. Hallmark uses the actual `theme` CLI. [source-references.json](source-references.json) records original URLs, timestamps, byte counts and full-file locations. Raw results are in [official acquisition](../../../../evidence/v08/skill-evolution-352/official-acquisition.json), [motion API acquisition](../../../../evidence/v08/skill-evolution-352/motion-api-acquisition.json) and [Hallmark acquisition](../../../../evidence/v08/skill-evolution-352/hallmark-acquisition.json).

| Material | Use | Retained notice/source |
|---|---|---|
| [Jakub better-motion](https://github.com/jakubkrehel/skills/tree/main/skills/better-motion), transitions and slow-motion guides | Interruption, retargeting, reduced motion and middle-frame inspection informed original helper/guide work | [Complete MIT notice](materials/licenses/Jakub-MIT.txt); full guides in acquisition record |
| [Taste production](https://github.com/Leonxlnx/taste-skill/tree/main/skills/taste-skill) | Distinct first frame, composed materials and active states | [Complete MIT notice](materials/licenses/Taste-MIT.txt); full guide retained |
| [Hallmark Almanac](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/references/themes/almanac.md) | Actual slate/pale-sheet/ink/magenta material | [Full reference](materials/almanac/theme.md), [preview](materials/almanac/preview.jpg), [tokens](materials/almanac/tokens.css), [MIT notice](materials/almanac/LICENSE.txt), [record](materials/almanac/SOURCE.json) |
| [Microsoft keyboard](https://learn.microsoft.com/en-us/windows/apps/develop/input/keyboard-interactions), [ContentDialog](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/dialogs-and-flyouts/dialogs), [navigation](https://learn.microsoft.com/en-us/windows/apps/develop/ui/navigation/navigation-history-and-backwards-navigation), [accessibility](https://learn.microsoft.com/en-us/windows/apps/design/accessibility/accessibility) | Native focus/AccessKey, ContentDialog/XamlRoot and Frame/back-stack routes | Full official pages retained with provider URLs |
| [MDN animate](https://developer.mozilla.org/en-US/docs/Web/API/Element/animate), [playback rate](https://developer.mozilla.org/en-US/docs/Web/API/Animation/updatePlaybackRate), [reduced motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) | Web Animation return object, synchronized speed change and preference | Full official pages retained; facts paraphrased with provider links |

The original implementation and fictional field notes use the repository's existing license. Adopted Hallmark files retain their complete MIT notice. Microsoft/MDN pages remain reference evidence with original provider terms. Original upstream guides are kept separately from the authored Skill.

The theme recommends Hanken Grotesk, Newsreader and IBM Plex Mono. The demo chooses available system sans, Georgia and monospace faces; the acquired reference remains intact. No provider login, search engine, personal Skill installation or font service was used.
""")
first=json.loads((ev/'first/capture-summary.json').read_text());final=json.loads((ev/'verified/capture-summary.json').read_text())
rows=[]
for case in final:
 before=next((x for x in first if x['name']==case['name'].replace('-after','-before')),None)
 rows.append('| '+case['name']+' | '+(str(len(before['differences']))+' differing fields; complete' if before else 'Adjacent after case')+' | '+str(len(case['differences']))+' differing fields; '+case['captureStatus']+' |')
(root/'benchmark.md').write_text("""# Same-input benchmark and first failures

The actual 345 minimal HTML and 343 material-preview/C resources were copied into `fixtures/`. The exact 313- and 754-character input notes retain leading/trailing newlines and multilingual content. Frozen 342 and the candidate receive the same visible control actions, values and viewport. Every source and recipient has a separate fresh profile. The recipient is offline before its first file navigation.

| Capture case | Frozen 342 | Final 352 |
|---|---|---|
"""+'\n'.join(rows)+"""

[Original same-input results](../../../../evidence/v08/skill-evolution-352/first/capture-summary.json) and [final results](../../../../evidence/v08/skill-evolution-352/verified/capture-summary.json) retain full observations. The final seven cases have exact complete values, geometry, scroll, selection, modal/backdrop and focus; unchanged sources; offline recipients; no external network requests; and only inert JSON plus fixed presentation replay. The internal comparison additionally checks every surviving element.

## Preserved first failures

- 345 before: full value retained; scrollTop 491 → 0, caret 313 → 0, modal true → false, backdrop 0.5 → transparent. The tool falsely reported complete.
- 343 before: desktop scroll 259 → 0, caret 754 → 0, missing modal/backdrop/focus and 1/64 px geometry changes. At 320 px, window scroll 337 → 0 and textarea scroll 617 → 0. The tool reported complete.
- Candidate first: presentation state restored, but new exact verification correctly returned partial for CSSOM's shortened pixel dimensions. `first`, `second`, `third` and `fourth` preserve those precise differences. Final code retains sampled dimensions and compares exactly.
- Extra normal case: a closed dialog's backdrop CSS was omitted. `final` preserves it; the code now captures that pseudo-style.
- Source check: a full-page mobile screenshot changed window scroll 337 → 322. `final2` records it. The helper restores source scroll; `final3` and `verified` have unchanged sources.
- Motion before: repeated arrival resets opacity 0.903365 → 0 and y 0.579812 → 6. Reorder reversal jumps x 266.87481689453125 → 292 (25.12518310546875 px). After retains exact arrival values and x; jump 0 px.
- Demo first: inherited body typography flattened display/prose contrast. First images remain in `demo-first`; final CSS applies the real display role.
- Demo observer correction: DOMMatrix parses a translate list with float rounding (520.4099731445312) while computed matrix text says 520.41. `demo-final` and `demo-verified` preserve that failed assertion. The final observer compares all serialized CSS numeric values directly and checks the full latest note plus zero remaining animations. Product code did not change for this observer correction.

## Platform retrieval

`search winui "focus keyboard navigation" --kind stack` returns SwiftUI/JavaFX/Avalonia before and WinUI after. Fourteen cases cover explicit `--stack`, WinUI 3, Windows App SDK, WPF, Avalonia, OpenJFX/21, React Native/0.88, React with a native browser dialog, Next.js, an intentional comparison, an unsupported target, unchanged generic style output and generic Windows wording. [Raw CLI cases](../../../../evidence/v08/skill-evolution-352/catalog/summary.json).

## Operated production example

The same `demo/input.json` drives chart/ledger at 1440 × 900 and 320 × 844, plus a fresh reduced-motion phone case. Each operates all complete notes, edits one, saves, reloads, reopens, dismisses with Escape and downloads real JSON. Full exports match the intended object. Focus returns to Edit. All five have no axe violations, horizontal overflow, page errors or failed requests.

The desktop chart retargets morning → evening → noon, records identical before/start transforms, inspects 0.1 playback speed and switches reduced motion mid-flight. The selected full note and committed endpoint remain current. [Complete motion/demo observations](../../../../evidence/v08/skill-evolution-352/demo-complete/summary.json).

## Actual gates

- `capture-verified-process.log`: exit 0, seven exact cases.
- `catalog-final-process.log`: exit 0, fourteen cases.
- `demo-complete-process.log`: final process outcome recorded in cleanup.
- `package-check.json`: complete 60-file package, changed-script syntax and all owned relative links.
- `repo-check-first.log`: exit 1, all 252 messages in the earlier frozen 345 upstream-source collection; no 352 message. Prior files remain unchanged.

The builder inspected the acquired preview, two composition screenshots, empty/loaded/active desktop and phone states, and source/recipient capture images. Separate viewport screenshots show the actual scrolled state beside the full-document images. These are builder observations; independent adoption follows integration.
""")
p=root/'README.md';s=p.read_text().replace('[worker completion](../../../../evidence/v08/skill-evolution-352/worker-completion.json)','`worker-completion.json` in the same evidence directory');p.write_text(s)
for name in ['test-capture.mjs','test-demo.mjs']:
 p=root/name;s=p.read_text()
 if name=='test-capture.mjs':
  s=s.replace("path.join(priv,name+'-source'),opts","await fs.mkdtemp(path.join(priv,name+'-source-')),opts")
  s=s.replace("path.join(priv,name+'-recipient'),{...opts","await fs.mkdtemp(path.join(priv,name+'-recipient-')),{...opts")
 else:
  s=s.replace("path.join(priv,'motion-'+version),{...options","await fs.mkdtemp(path.join(priv,'motion-'+version+'-')),{...options")
  s=s.replace("path.join(priv,config.name),{...options","await fs.mkdtemp(path.join(priv,config.name+'-')),{...options")
 p.write_text(s)
(root/'freeze.json').write_text(json.dumps({'frozenAt':datetime.now(timezone.utc).isoformat(),'base':'docs/reviews/v08/skill-evolution-342/after','after':'docs/reviews/v08/skill-evolution-352/after','fileCount':60,'changedFiles':9,'integration':'Parent owns Git/publication.'},indent=2)+'\n')
print('Wrote bounded benchmark, sources, notices and freeze.')
