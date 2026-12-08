from pathlib import Path
import difflib,json,subprocess
root=Path('/home/nvidia/ping/productive-ui')
d=root/'docs/reviews/v08/cue-refinement-295'
e=root/'evidence/v08/cue-refinement-295'
for file in [d/'render-work.mjs',d/'source/app.js']:
 s=file.read_text()
 start=s.index('<button id="edit-show"')
 end=s.index('</button>',start)+len('</button>')
 button=s[start:end]
 s=s[:start]+s[end:]
 anchor='</div><h2>'+"'+esc(s.title)+'"
 assert s.count(anchor)==1
 s=s.replace(anchor,button+anchor,1)
 file.write_text(s)
css='''\n/* The same edit action shares the existing navigation row on phones. */
.show-heading{position:relative}
.show-kicker{display:flex;justify-content:flex-end;position:absolute;right:0;top:0}
.show-kicker .eyebrow{display:none}
.show-top h2{padding-right:56px}
@media(max-width:650px){
 .show-kicker{position:static;justify-content:space-between;gap:4px}
 .show-kicker .eyebrow{display:block;margin-left:auto;margin-right:4px}
 .show-top h2{padding-right:0;font-size:1.375rem;line-height:1.3}
 .context-row .meta{flex:1 1 100px}
 .empty-stage h2{font-size:1.5rem;line-height:1.3}
}
'''
for file in [d/'refinement.css',d/'source/style.css']:
 file.write_text(file.read_text()+css)
patch=''
for file in sorted((d/'source').glob('*')):
 if file.is_file():
  before=(d/'before-source'/file.name).read_text()
  after=file.read_text()
  patch+=''.join(difflib.unified_diff(before.splitlines(keepends=True),after.splitlines(keepends=True),fromfile='before/'+file.name,tofile='after/'+file.name))
(d/'source.patch').write_text(patch)
(e/'heading-iteration.json').write_text(json.dumps({'reason':'The edit action wrapped into a separate phone row at true text200; the long show title occupied most of the first screen. Keep the same full title and action in existing navigation, with proportional phone heading typography.','sourceFiles':['app.js','style.css'],'previousCapture':'visual-native-2','sourcePatch':'source.patch'},indent=2)+'\n')
print('Heading refinement applied')
