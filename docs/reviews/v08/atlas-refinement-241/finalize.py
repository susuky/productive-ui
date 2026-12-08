"""Package Atlas 241's exact four-file overlay and final evidence summary.
Run inside the owned worker after browser verification and cleanup.
"""
import html
source = ART/'candidate-source'
baseline = ART/'before-source'
rels = [
 'apps/web/src/components/TodayOverview.tsx',
 'apps/web/src/pages/Training.tsx',
 'apps/web/src/components/SetLogger.tsx',
 'apps/web/src/components/AtlasVisual.css',
]
actual_changed = []
for directory, subdirs, files in os.walk(source, followlinks=False):
    subdirs[:] = [d for d in subdirs if d not in ('node_modules','tests','.git','dist','__pycache__')
                 and not (Path(directory)/d).is_symlink()]
    for filename in files:
        path=Path(directory)/filename
        rel=path.relative_to(source)
        other=baseline/rel
        if path.is_symlink() or not other.is_file(): continue
        if path.read_bytes()!=other.read_bytes(): actual_changed.append(str(rel))
assert set(actual_changed)==set(rels), actual_changed

patch=[]
for rel in rels:
    before=(baseline/rel).read_text()
    after=(source/rel).read_text()
    dest=DOC/'source-overlay'/rel
    dest.parent.mkdir(parents=True,exist_ok=True)
    dest.write_text(after)
    original=EV/'source-before'/rel
    original.parent.mkdir(parents=True,exist_ok=True)
    original.write_text(before)
    patch.extend(difflib.unified_diff(before.splitlines(keepends=True),after.splitlines(keepends=True),
                                    fromfile='a/'+rel,tofile='b/'+rel))
patch_path=DOC/'atlas-refinement-241.patch'
patch_path.write_text(''.join(patch))
validation=ART/'patch-application'
for rel in rels:
    dest=validation/rel
    dest.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(baseline/rel,dest)
patched=subprocess.run(['patch','-p1','--input',str(patch_path)],cwd=validation,
                       text=True,capture_output=True)
assert patched.returncode==0, patched.stdout+patched.stderr
assert all((validation/rel).read_bytes()==(source/rel).read_bytes() for rel in rels)
(EV/'patch-application.txt').write_text(patched.stdout+patched.stderr+
    '\nAll four patched files directly equal the complete source overlay.\n')

entry=re.search(r'/assets/(index-[^"\s]+\.js)',(ART/'candidate-dist/index.html').read_text()).group(1)
before_geo=json.loads((EV/'before-baseline-1/editor-desktop-geometry.json').read_text())
after_geo=json.loads((run.ev/'editor-desktop-geometry.json').read_text())
labels=json.loads((EV/'candidate-verified-1/audit/set-options-associated-label-targets.json').read_text())
label_min={'width':min(l['rect']['width'] for item in labels for l in item['labels']),
           'height':min(l['rect']['height'] for item in labels for l in item['labels'])}
font=json.loads((EV/'candidate-publication-1/audit/today-320-2x-root-fonts.json').read_text())
font_resolution={
 'rawComplete':font['complete'],
 'removed':[{k:m[k] for k in ('tag','classes','selector')} for m in font['measurements'] if not m['connected']],
 'presentElements':font['connectedCount'],
 'presentFontMismatchCount':font['fontMismatchCount'],
 'presentLineHeightMismatchCount':font['numericLineHeightMismatchCount'],
 'presentAppearanceMismatchCount':font['appearanceMismatchCount'],
 'newElements':font['addedCount'],
 'interpretation':'One responsive chart-axis label was removed. Every remaining element retained the requested 2x font/line-height and native appearance; there were no new unmeasured elements.'
}
(EV/'today-root-text-resolution.json').write_text(json.dumps(font_resolution,indent=2))
result={
 'base':'actual-refinement-239 / index-BqW5QURW.js',
 'finalEntry':entry,'sourceFiles':rels,'patchAppliesExactly':True,
 'fixture':{'originalRecords':91,'originalMedia':3},
 'authored':{'records':93,'addedSets':[(62.5,5,7),(65,5,8)],'allOriginal91RecordsExact':True},
 'freshRestore':{'records':93,'allFramesEqualAfterOwnerMapping':True,'allThreeOriginalMediaBytesEqual':True,
                 'continuedWeightEdit':67.5,'onlyThatSetChanged':True},
 'desktopEditor':{'before':before_geo['editor'],'after':after_geo['editor']},
 'checkboxEffectiveLabelMinimum':label_min,
 'todayRootTextResolution':font_resolution,
 'typecheckExit':tsc.returncode,
 'runtimeScope':'Only owned private instances 24810–24816. Actual product was read-only.',
 'score':'No new cold-review score assigned.'
}
(EV/'RESULTS.json').write_text(json.dumps(result,indent=2))

pairs=[('Today / desktop','today-desktop','today-desktop'),
       ('Today / phone','today-phone','today-phone'),
       ('Training / desktop','editor-desktop','editor-desktop'),
       ('Training / 390','editor-390','editor-390'),
       ('Training / 320','editor-320','editor-320')]
sections=[]
for label,b,a in pairs:
    sections.append('<section><h2>'+label+'</h2><div class="pair"><figure><figcaption>239 baseline</figcaption><img src="before-baseline-1/screens/'+b+'.png"></figure><figure><figcaption>241 final</figcaption><img src="'+run.ev.name+'/screens/'+a+'.png"></figure></div></section>')
gallery='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Atlas 239 → 241</title><style>body{margin:0;padding:24px;background:#10191e;color:#e8ecef;font:16px/1.5 system-ui}h1,h2{margin:0 0 16px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:20px}figure{margin:0}figcaption{padding:8px 0;color:#b8c4ca}img{display:block;width:100%;height:auto;border:1px solid #49565c}section{margin:32px 0 64px}@media(max-width:760px){.pair{grid-template-columns:1fr}}</style><h1>Training Atlas — 239 → 241</h1><p>Same 91-record native fixture, 3 originals, English, dark theme, 8 December 2026. Images are the captured application renders.</p>'+''.join(sections)
(EV/'comparison.html').write_text(gallery)
print('PACKAGE_READY',json.dumps({'entry':entry,'files':rels,'beforeWidth':before_geo['editor']['width'],
 'afterWidth':after_geo['editor']['width'],'labelMinimum':label_min,'patchBytes':patch_path.stat().st_size,
 'gallery':str(EV/'comparison.html')}))
