from pathlib import Path
import shutil,difflib,subprocess
prototype=SE/'prototypes/short-sticky-header'
prototype.mkdir(parents=True,exist_ok=True)
for name in ['after-390x480-2x-format.png','after-390x480-results.json']:
    shutil.copy2(SE/name,prototype/name)
style_path=Path('src/client/lazy-app/Compress/Options/style.css')
shutil.copy2(C/style_path,prototype/'options-style.css')
s=(C/style_path).read_text()
s+="""
/* A wrapped sticky header would cover the active field in a short text-enlarged pane. */
@media (max-width: 599px) and (max-height: 480px) {
  @container compression-options (max-width: 18em) {
    .options-title { position: static; }
  }
}
"""
(C/style_path).write_text(s)
shutil.copy2(C/style_path,R/'docs/studies/squoosh/v08/iteration-11/source'/style_path)
out=R/'docs/studies/squoosh/v08/iteration-11'
patch=[]
for file in sorted((out/'source').rglob('*.css')):
    rel=file.relative_to(out/'source')
    patch.extend(difflib.unified_diff((S/rel).read_text().splitlines(keepends=True),file.read_text().splitlines(keepends=True),fromfile='a/'+str(rel),tofile='b/'+str(rel)))
(out/'source.patch').write_text(''.join(patch))
build_log2=open(out/'build-final.txt','w')
build_process2=subprocess.Popen(['npm','run','build'],cwd=C,stdout=build_log2,stderr=subprocess.STDOUT)
print('Build short-header fix',build_process2.pid)
src=(SE/'matched-mobile.py').read_text()
src=src.replace("select.select_option(label='Browser PNG')","select.tap()\n    p.wait_for_timeout(250)\n    result['format_tap_focused_select']=select.evaluate('(e)=>document.activeElement===e')\n    p.keyboard.press('Escape')\n    select.select_option(label='Browser PNG')")
(SE/'matched-mobile.py').write_text(src)
exec(src)
