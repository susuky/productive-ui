proto=SE/'prototypes/desktop-text'
proto.mkdir(parents=True,exist_ok=True)
for name in ['desktop-small-image-2x.jpg','desktop-100-2x.jpg','desktop-small-image-fonts-before.json','desktop-small-image-fonts-after.json']:
    if (SE/name).exists():shutil.copy2(SE/name,proto/name)
options=Path('src/client/lazy-app/Compress/Options/style.css')
output=Path('src/client/lazy-app/Compress/Output/style.css')
shutil.copy2(C/options,proto/'options-style.css')
shutil.copy2(C/output,proto/'output-style.css')
with (C/options).open('a') as f:f.write("""
/* Desktop sidebars also reflow when the type occupies their available width. */
@media (min-width: 600px) {
  @container compression-options (max-width: 18em) {
    .option-text-first, .edit-toggles { grid-template-columns: minmax(0, 1fr); }
  }
}
""")
with (C/output).open('a') as f:f.write("""
@media (min-width: 860px) {
  .button, .zoom { height: auto; min-height: 39px; }
  .zoom { flex-wrap: nowrap; white-space: nowrap; }
  button.zoom { width: max(84px, 6em); }
  input.zoom { width: max(84px, 4em); }
  .view-options { display: flex; align-items: stretch; }
}
""")
out=R/'docs/studies/squoosh/v08/iteration-11'
for rel in [options,output]:shutil.copy2(C/rel,out/'source'/rel)
patch=[]
for file in sorted((out/'source').rglob('*.css')):
    rel=file.relative_to(out/'source')
    patch.extend(difflib.unified_diff((S/rel).read_text().splitlines(keepends=True),file.read_text().splitlines(keepends=True),fromfile='a/'+str(rel),tofile='b/'+str(rel)))
(out/'source.patch').write_text(''.join(patch))
for old,new in [('build.txt','build-initial.txt'),('build-final.txt','build-short-header.txt')]:
    if (out/old).exists():shutil.move(out/old,SE/'prototypes'/new)
if (out/'server.log').exists():shutil.move(out/'server.log',SE/'server.log')
log3=open(out/'build.txt','w')
build3=subprocess.Popen(['npm','run','build'],cwd=C,stdout=log3,stderr=subprocess.STDOUT)
print('Final build',build3.pid)
