from pathlib import Path
import json,shutil,difflib
R=Path('/home/nvidia/ping/productive-ui')
B=R/'docs/studies/plain-brief-bookshop/refinement-1'
A=R/'docs/studies/plain-brief-bookshop/refinement-2'
E=R/'evidence/v08/bookshop-refinement-66'
V=R/'docs/reviews/v08/bookshop-refinement-66'
for p in [A,E,V]: p.mkdir(parents=True,exist_ok=True)
runtime=['display.woff2','styles.css','catalog.js','app.js','ASSETS.md','refinement.css','index.html','sw.js','FONT-LICENSE.txt']
for name in runtime: shutil.copy2(B/name,A/name)
css="""
/* Completed reservations keep their status and each action readable at enlarged text. */
.record-heading>div{min-width:0}
.record-heading .status-label{flex-shrink:0;white-space:nowrap}
dialog.sheet:not(.book-dialog)>.dialog-footer>.button{flex:1 1 auto;white-space:nowrap}
.record-secondary{flex-wrap:wrap}
.record-secondary>.text-button{flex:1 1 max-content}
/* The active navigation already names the mobile shelf; give its first frame to books. */
@media(max-width:760px){
 .masthead{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
 .catalog-toolbar{padding-top:0}
}
"""
(A/'refinement.css').write_text((B/'refinement.css').read_text()+css)
(A/'sw.js').write_text((B/'sw.js').read_text().replace('yebian-refinement-1-v2','yebian-refinement-2-v1'))
patch=''.join(''.join(difflib.unified_diff((B/n).read_text().splitlines(True),(A/n).read_text().splitlines(True),fromfile='a/'+n,tofile='b/'+n)) for n in ['refinement.css','sw.js'])
(E/'source.patch').write_text(patch)
(E/'scope.json').write_text(json.dumps({'baseline':str(B.relative_to(R)),'candidate':str(A.relative_to(R)),'runtimeChanges':['refinement.css','sw.js'],'fullNativeFixture':'evidence/v08/ordinary-cold-62/bookshop-native-source.json','sourceJSUnchanged':(A/'app.js').read_bytes()==(B/'app.js').read_bytes()},indent=2))
print(json.dumps({'prepared':str(A),'changed':['refinement.css','sw.js']}))
