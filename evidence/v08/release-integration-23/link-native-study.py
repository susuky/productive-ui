from pathlib import Path
from datetime import datetime, timezone
import json
repo=Path('/home/nvidia/ping/productive-ui')
out=repo/'evidence/v08/release-integration-23'
changes=[]
def edit(relative,old,new):
    path=repo/relative
    text=path.read_text()
    assert text.count(old)==1,(relative,text.count(old))
    backup=out/'native-linking-before'/relative
    backup.parent.mkdir(parents=True,exist_ok=True)
    assert not backup.exists()
    backup.write_text(text)
    path.write_text(text.replace(old,new))
    changes.append(relative)
edit('docs/sitemap.xml','</urlset>','  <url><loc>https://susuky.github.io/productive-ui/studies/plain-brief-native/</loc></url>\n</urlset>')
edit('docs/llms.txt','## Discoverability case','- [Native iPhone app from an ordinary brief](https://susuky.github.io/productive-ui/studies/plain-brief-native/): Afterlight, a SwiftUI exhibition journal; complete Xcode source, original native screenshots, drafts, search, actual Dynamic Type and keyboard evidence, frozen first delivery.\n\n## Discoverability case')
edit('scripts/verify-discoverability.mjs',"'/studies/figma-handoff/'].includes(path)","'/studies/figma-handoff/','/studies/plain-brief-native/'].includes(path)")
edit('docs/studies/current-input/index.html','<section id="method"><h2>Inspect how each result was made.</h2>','<section id="native"><h3>餘光 · An exhibition journal for iPhone</h3><p>An ordinary request became a real SwiftUI app for exhibitions, individual works and personal reflections. Its frozen first delivery includes the Xcode project, a Simulator app, original native screenshots and all 13 development runs.</p><div class="study-links"><a href="../plain-brief-native/">See Afterlight and download the app</a><a href="https://github.com/susuky/productive-ui/blob/main/docs/studies/plain-brief-native/initial/FREEZE.md">Input, elapsed time and frozen delivery</a></div></section>\n<section id="method"><h2>Inspect how each result was made.</h2>')
edit('docs/evidence/index.html','Their own frozen inputs and provenance appear with the <a href="../studies/current-input/#further">additional ordinary requests</a>.</p>','Their own frozen inputs and provenance appear with the <a href="../studies/current-input/#further">additional ordinary requests</a>. <a href="../studies/plain-brief-native/">Afterlight adds a real native iPhone journal</a>, with downloadable Xcode source, a Simulator app and original interaction evidence.</p>')
edit('docs/reviews/v08/README.md','The native ordinary-request product is still being built and verified.','The [native ordinary-request product](../../studies/plain-brief-native/) is frozen at a3fa2a8bf3a135096426839f6047ebd6ad3c5177. It includes downloadable source, the actual Simulator app, 162 original native screenshots and 13 original run archives. A fresh reviewer is operating the unchanged app with its own input; its verdict is pending.')
edit('skills/productive-ui/references/platforms.md','## Android: respond to the current window',"""### Keep native writing visible

Type a long original note with the software keyboard open at the normal and largest supported accessibility text sizes. Capture immediately after typing and after the layout settles. The complete last line, native insertion point, selection and Save action should remain usable. Save, reopen and compare the stored note, then resume an unfinished draft after relaunch.

When an editor moves under the keyboard, inspect the actual scrolling owner and its container height. In the operated Afterlight case, a Form cell expanded around the editor at the largest text size; replacing that owner with a bounded ScrollView and VStack kept the native editor above the keyboard. Preserve system text roles and the user's selection while correcting the container. A temporary read-only native geometry probe can resolve a screenshot's ambiguous clipping; keep diagnostics outside the normal product flow.

## Android: respond to the current window""")
(out/'native-linking.json').write_text(json.dumps({'changedAt':datetime.now(timezone.utc).isoformat(),'paths':changes,'maintainedPageCount':18,'nativeDelivery': 'a3fa2a8bf3a135096426839f6047ebd6ad3c5177'},indent=2)+'\n')
print(json.dumps({'linkedNativePage':True,'paths':changes},indent=2))
