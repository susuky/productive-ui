from pathlib import Path
import shutil, os, difflib
ROOT=Path('/home/nvidia/ping/productive-ui')
BASE=ROOT/'.artifacts/v08/squoosh-iteration-10-after'
CANDIDATE=ROOT/'evidence/v08/squoosh-iteration-11/runtime'
DOC=ROOT/'docs/studies/squoosh/v08/iteration-11'
shutil.copytree(BASE,CANDIDATE,symlinks=True,ignore=shutil.ignore_patterns('node_modules','.git','build','.tmp'))
(CANDIDATE/'node_modules').symlink_to((BASE/'node_modules').resolve(),target_is_directory=True)
changes={
'src/client/lazy-app/Compress/Output/style.css': '''
/* Keep precision controls readable when text grows independently of the viewport. */
.zoom { width: 84px; padding-inline: 4px; flex-wrap: wrap; white-space: normal; }
.zoom-value { margin-right: 2px; padding-inline: 0; }
@media (max-width: 859px) {
  .controls { padding-left: 60px; padding-right: 4px; align-items: stretch; min-width: 0; }
  .button-group { align-items: stretch; }
  .button, .zoom { height: auto; min-height: 44px; }
  .view-options { display: flex; align-items: stretch; }
  .view-options-toggle { height: auto; min-height: 44px; }
  .view-options .button-group {
    box-sizing: border-box;
    width: max-content;
    min-width: 206px;
    max-width: calc(100vw - 24px);
    max-height: calc(100vh - 100px);
    overflow-y: auto;
  }
  .view-options .button { white-space: normal; padding-block: 8px; }
  .view-label { min-width: 0; overflow-wrap: break-word; }
}
@media (max-width: 379px) { .zoom { width: 68px; } }
''',
'src/client/lazy-app/Compress/style.css': '''
/* Intrinsic content stays inside the workspace instead of widening its hidden grid. */
.compress { grid-template-columns: minmax(0, 1fr); }
.options { min-width: 0; box-sizing: border-box; container: compression-options / inline-size; }
.multi-panel { min-width: 0; }
.back-blob { fill: #24282b; stroke: #8b9398; }
@media (min-width: 600px) {
  .compress { grid-template-columns: max-content minmax(0, 1fr) max-content; }
}
@media (max-width: 599px) and (max-height: 480px) {
  .multi-panel { grid-template-rows: minmax(0, max(8rem, calc(100vh - 304px))) max-content; }
  @container compression-options (max-width: 18em) {
    .multi-panel { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, max(8rem, calc(100vh - 304px))) max-content max-content; }
    .multi-panel > :nth-child(1) { grid-area: 2 / 1 / 3 / 2; }
    .multi-panel > :nth-child(3) { grid-area: 3 / 1 / 4 / 2; }
    .multi-panel > :nth-child(2), .multi-panel > :nth-child(4) { grid-area: 1 / 1 / 2 / 2; }
    .multi-panel:not(:has([content-expanded])) { grid-template-rows: 0 max-content max-content; }
  }
}
''',
'src/client/lazy-app/Compress/Options/style.css': '''
/* Flexible fields keep their full value and label inside the existing disclosure. */
.option-text-first { grid-template-columns: minmax(87px, max-content) minmax(0, 1fr); }
.option-toggle { grid-template-columns: minmax(0, 1fr) auto; }
.option-reveal { grid-template-columns: auto minmax(0, 1fr); }
.option-one-cell { grid-template-columns: minmax(0, 1fr); }
.text-field, .options-scroller, .compact-format { min-width: 0; }
.title-and-buttons { grid-template-columns: minmax(0, 1fr); }
@media (max-width: 599px) {
  .option-text-first { grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr)); }
  .edit-toggles { grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr)); }
  .controls-title .title-and-buttons { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; }
  .controls-title .edit-disclosure { margin-right: auto; }
  .controls-title .compact-format { flex: 1 1 100px; }
}
@media (max-width: 599px) and (max-height: 480px) {
  .resize-dimensions { grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr)); }
  .resize-dimensions .option-text-first { grid-template-columns: auto minmax(0, 1fr); }
}
''',
'src/client/lazy-app/Compress/Options/Select/style.css': '''
.select, .builtin-select { min-width: 0; max-width: 100%; box-sizing: border-box; }
''',
'src/client/lazy-app/Compress/Options/Range/style.css': '''
.text-input { width: max(54px, calc(4ch + 12px)); }
@media (max-width: 599px) {
  .range { grid-template-columns: minmax(0, max-content) minmax(44px, 1fr) max-content; min-width: 0; }
  .label-text { min-width: 0; overflow-wrap: break-word; }
}
''',
'src/client/lazy-app/Compress/Results/style.css': '''
.bubble-inner { flex-wrap: wrap; }
.file-size { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 3px; }
.type-label { overflow-wrap: anywhere; }
'''
}
diff=[]
for rel,addition in changes.items():
 before=(BASE/rel).read_text();after=before+addition
 (CANDIDATE/rel).write_text(after)
 target=DOC/'source'/rel;target.parent.mkdir(parents=True,exist_ok=True);target.write_text(after)
 diff.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
(DOC/'source.patch').write_text(''.join(diff))
shutil.copyfile(ROOT/'docs/studies/squoosh/v08/iteration-10/serve.py',DOC/'serve.py')
print(str(CANDIDATE))
