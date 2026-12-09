from pathlib import Path
import os,json,re
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/completed-reviews-386'
E=R/'evidence/v08/release-checks/completed-reviews-386'
P=D/'materials'
assert not P.exists()
P.mkdir()
links=[]
def material(source,target):
    source=R/source; target=P/target
    target.parent.mkdir(parents=True,exist_ok=True)
    os.link(source,target)
    links.append({'source':str(source.relative_to(R)),'public':str(target.relative_to(R)),'bytes':source.stat().st_size})
for p in (R/'.artifacts/film-refinement-383/frozen/final-source').iterdir():
    if p.is_file(): material(str(p.relative_to(R)),'silver-room/source/'+p.name)
material('.artifacts/film-refinement-383/frozen/server.py','silver-room/server.py')
for p in (R/'.artifacts/skill-refinement-374/after/app').rglob('*'):
    if p.is_file() and '__pycache__' not in p.parts:
        material(str(p.relative_to(R)),'folio/app/'+str(p.relative_to(R/'.artifacts/skill-refinement-374/after/app')))
for name in ['run.py','final-day.json','original-full-day-with-pending.json']:
    material('.artifacts/skill-refinement-374/after/'+name,'folio/'+name)
for name,source in [
 ('atlas-final.atlas','.artifacts/actual-refinement-384/after/native/final-workspace.atlas'),
 ('atlas-input-381.atlas','.artifacts/actual-refinement-384/after/inputs/complete-input-381.atlas'),
 ('kanso379-final.zip','.artifacts/actual-refinement-379/frozen/inputs/final-native-output.zip'),
 ('kanso379-input.zip','.artifacts/actual-refinement-379/frozen/inputs/original-complete.zip'),
 ('kanso382-final.zip','.artifacts/kanso-cold-382/final-native-output.zip')]:
    material(source,'native/'+name)
for scope,source,folder in [
 ('actual-refinement-379','.artifacts/actual-refinement-379/frozen/candidate/source','kanso/source'),
 ('actual-refinement-384','.artifacts/actual-refinement-384/after/atlas-source','atlas/source')]:
    patch=(R/'docs/reviews/v08'/scope/'source.patch').read_text()
    for name in re.findall(r'^\+\+\+ b/(.+)$',patch,re.M):
        material(source+'/'+name,folder+'/'+name)
for name in ['build.mjs','build.config.mts']:
    material('.artifacts/actual-refinement-384/after/'+name,'atlas/'+name)
material('.artifacts/actual-refinement-384/after/review-tools/launch-atlas.py','atlas/launch-atlas.py')
material('.artifacts/actual-refinement-379/frozen/tools/review-runtime.mjs','kanso/review-runtime.mjs')
material('.artifacts/actual-refinement-379/frozen/candidate/vite-owned.config.mts','kanso/vite-owned.config.mts')
(E/'public-material-links.json').write_text(json.dumps(links,indent=2)+'\n')
scopes=['actual-refinement-369','kanso-cold-371','atlas-download-analysis-372','atlas-visual-cold-373','skill-refinement-374','film-cold-375','soundings-visual-cold-377','actual-refinement-379','skill-cold-380','atlas-cold-381','kanso-cold-382','film-refinement-383','actual-refinement-384','top-layer-measurement-390','release-checks/completed-reviews-378','release-checks/completed-reviews-386','release-checks/disk-recovery-387']
base='https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/'
def private(p):
    return any(x in {'private','private-browser','__pycache__','node_modules','.git','profiles'} for x in p.parts) or p.suffix=='.pyc'
asset_sources=[p for s in scopes for p in (R/'evidence/v08'/s).rglob('*') if p.is_file() and not private(p) and p.stat().st_size>=20000000]
asset_sources += [R/'.artifacts/actual-refinement-369/atlas-refinement-369-full.tar.gz']
def equal(a,b):
    if a.stat().st_size!=b.stat().st_size:return False
    with a.open('rb') as x,b.open('rb') as y:
        while True:
            c=x.read(1048576);d=y.read(1048576)
            if c!=d:return False
            if not c:return True
assets=[];mapped={}
for p in sorted(asset_sources):
    old=next((a for a in assets if a['bytes']==p.stat().st_size and equal(R/a['path'],p)),None)
    if old:
        old['additionalPaths'].append(str(p.relative_to(R)))
        mapped[str(p.relative_to(R))]=old['url']
        continue
    scope=next((s for s in scopes if p.is_relative_to(R/'evidence/v08'/s)),None)
    name=((scope.replace('/','--')+'--'+str(p.relative_to(R/'evidence/v08'/scope)).replace('/','--')) if scope else p.name)
    item={'path':str(p.relative_to(R)),'name':name,'bytes':p.stat().st_size,'url':base+name,'additionalPaths':[]}
    assets.append(item);mapped[item['path']]=item['url']
(E/'release-assets.json').write_text(json.dumps(assets,indent=2)+'\n')
idx=R/'docs/reviews/v08/actual-refinement-384/EVIDENCE-INDEX.md'
old=idx.read_text();backup=E/'source-before'/idx.relative_to(R)
backup.parent.mkdir(parents=True,exist_ok=True);assert not backup.exists();backup.write_text(old)
for relative,url in mapped.items():
    old=old.replace('('+os.path.relpath(R/relative,idx.parent)+')','('+url+')')
idx.write_text(old)
def change(path,pairs):
    p=R/path;text=p.read_text()
    for a,b in pairs:
        assert a in text,(path,a[:80])
        text=text.replace(a,b,1)
    p.write_text(text)
change('README.md',[
 ('**Training Atlas:** reading three saved plans now leaves every original draft unchanged. Its compact phone toolbar remains 51px high at normal text size and reflows at 200%. Two new complete planning tasks survive a whole-process offline restart and two empty native restores. [Actual paired screens and complete source](docs/reviews/v08/actual-refinement-368/README.md).',
  '**Training Atlas:** one Undo now removes a continuously typed sentence; the exercise menu stays operable at 320px with doubled text. Japanese Health, narrow Analysis and complete work continue through offline restart and two empty restores: 344 records, six attachments and eleven drafts. [Matched before/after and complete material](docs/reviews/v08/actual-refinement-384/BENCHMARK.md).')])
change('README.zh-TW.md',[
 ('**Training Atlas：**閱讀三份既有課表後，原始草稿保持不變。手機工具列在正常字級下維持 51px，放大至 200% 時依內容重新排列。兩份真正的新課表工作經過整個程序關閉後的離線冷啟與兩次空白還原，完整保留。[實際成對畫面與完整來源](docs/reviews/v08/actual-refinement-368/README.md)。',
  '**Training Atlas：**連續輸入的句子現在可一次 Undo；320px、兩倍字級的動作選單完整可操作。日文健康頁、窄版分析與完整工作經過離線冷啟及兩次空白還原，保留 344 筆紀錄、6 個附件與 11 份草稿。[同資料前後對比與完整材料](docs/reviews/v08/actual-refinement-384/BENCHMARK.md)。')])
change('docs/llms.txt',[
 ('- [Atlas 369](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-refinement-369/DELIVERY.md): complete daily-training candidate; the independent 381 review below records its operated source and findings.',
  '- [Atlas 384](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-refinement-384/RESULTS.md): complete training candidate with natural Notes Undo, usable enlarged exercise menus, Japanese Health and narrow Analysis. Full native work contains 344 records, six attachments and eleven drafts. The source-369 review below retains its original result; source-384 judgment is recorded separately.')])
change('docs/evidence/index.html',[
 ('Later implementations retain their own complete work and await their exact-source judgments.',
  'Kanso 382 reviews source 379. Atlas 384 and Silver Room 383 retain complete new work for their own exact-source reviews.'),
 ('<h2>Latest complete work.</h2>',
  '<h2>Latest complete work.</h2><p><strong>Atlas 384</strong> restores one-step Undo for continuous Notes input, keeps all exercise-menu actions usable at 320px with doubled text, completes Japanese Health, and improves narrow Analysis. Its full native workspace has 344 records, six attachments and eleven drafts after whole-process offline work and two empty restores. <a href="../reviews/v08/actual-refinement-384/BENCHMARK.md">Matched before and after</a> · <a href="../reviews/v08/actual-refinement-384/REVIEWER-START.md">Independent entry</a>.</p>')])
change('docs/reviews/v08/release-checks/completed-reviews-386/README.md',[
 ('| Training Atlas 369 |','| Training Atlas 384 | [Delivery](../../actual-refinement-384/RESULTS.md) · [Same-input comparison](../../actual-refinement-384/BENCHMARK.md) | [Neutral entry](../../actual-refinement-384/REVIEWER-START.md); 344 records, six attachments, eleven drafts |\n| Training Atlas 369 |'),
 ('The local neutral entries point to the single retained candidates.',
  'The [public material guide](PUBLIC-MATERIAL.md) links source overlays, complete native work, the existing baseline archive and original large evidence downloads. The local neutral entries point to the single retained candidates.')])
atlas_url=next(a['url'] for a in assets if a['name']=='atlas-refinement-369-full.tar.gz')
film_url=mapped['evidence/v08/film-refinement-383/final-cold-complete-native.json']
guide=f"""# Public source and complete work — 386

Exact changed source files accompany plain patches. Original/final native work remains complete. Existing large files are uploaded directly; no new full-source archive is generated.

## Training Atlas 384

- [Complete fixed baseline 369]({atlas_url}), including source, built frontend, original Skill, materials and replay.
- [Exact nine changed files](materials/atlas/source/) and [plain patch](../../actual-refinement-384/source.patch). Apply with patch -p1 in the baseline's after/atlas-source directory, or overlay these files.
- [Owned build configuration](materials/atlas/build.config.mts), [build command](materials/atlas/build.mjs), [runtime launcher](materials/atlas/launch-atlas.py).
- [Complete matched input](materials/native/atlas-input-381.atlas): 284 records, five media, nine drafts.
- [Complete final workspace](materials/native/atlas-final.atlas): 344 records, six media, eleven drafts.
- [Runtime, catalog and dependency instructions](../../actual-refinement-384/REPLAY.md). Use an owned runtime and the supplied lockfile/dependencies; keep the catalog location described by the candidate's PORTABLE.md.

## Kanso 379 and independent 382 work

- [Existing complete baseline 365](https://github.com/susuky/productive-ui/releases/download/verified-candidates-370/kanso365-portable-review.tar.gz).
- [Exact four changed files](materials/kanso/source/) and [plain patch](../../actual-refinement-379/source.patch). Apply at the source directory containing src/.
- [Owned Vite configuration](materials/kanso/vite-owned.config.mts) and [runtime launcher](materials/kanso/review-runtime.mjs).
- [Complete matched input](materials/native/kanso379-input.zip), [complete 379 output](materials/native/kanso379-final.zip), [complete independent 382 output](materials/native/kanso382-final.zip).
- [Operating sequence](../../actual-refinement-379/REPLAY.md) and [independent source-specific judgment](../../kanso-cold-382/score-sealed.md).

The independent output retains 30 notes, 118 versions, 23 attachments and 57 aliases, with relationships and pending work.

## Silver Room 383

The [complete served frontend source](materials/silver-room/source/) and [Python server](materials/silver-room/server.py) use Python's standard library. From this directory:

    python3 materials/silver-room/server.py --bind 127.0.0.1 --port 27260 --source materials/silver-room/source --data /path/to/owned/film-runtime

Open the local origin in a fresh profile and restore the [complete final native file]({film_url}): 22 orders, 147 history entries, seven drafts, 42 files, 135 Undo entries and one Redo entry. [Full replay](../../film-refinement-383/REPLAY.md).

## Folio 374 and Cue 380

Folio's [complete application](materials/folio/app/), [launcher](materials/folio/run.py), [original full day](materials/folio/original-full-day-with-pending.json) and [complete final day](materials/folio/final-day.json) are available together. From materials/folio:

    python3 run.py --port 27141 --state /path/to/owned/folio-day.json --empty

Use the product's native import to continue the supplied day. [Neutral entry](../../skill-refinement-374/NEUTRAL-ENTRY.md).

Cue includes its [complete accepted source, built app and native original/final work](../../skill-cold-380/REVIEWER-START.md).

## Original large evidence

Every link serves an original existing file. Identical native outputs share one download; corresponding original paths remain in the release-asset record. Smaller measurements, screenshots and comparisons remain at their original repository paths.

"""
for a in assets:
    guide+=f"- [{a['name']}]({a['url']}) — {a['bytes']:,} bytes"
    if a['additionalPaths']: guide+=f"; also covers {len(a['additionalPaths'])} byte-identical original paths"
    guide+=".\n"
(D/'PUBLIC-MATERIAL.md').write_text(guide)
(D/'release-notes.md').write_text("""# Completed work and Skill 390

- Shipping 60-file Skill with design refinement and native top-layer measurement repair; 13 browser cases pass.
- Training Atlas384: native Notes Undo, usable enlarged menus, Japanese Health, narrow Analysis; complete344-record workspace.
- Kanso379: compact writing toolbar, readable version history, native long-note replacement. Independent382 result93/100.
- Silver Room383, Cue380 and Folio374 preserve full original work through offline continuation and two empty restores.
- Original reviews and failures stay with their tested source. Current and historical evidence remain accessible.
- Original large files are served directly; no additional full candidate archive.

[Complete public source/native guide](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/completed-reviews-386/PUBLIC-MATERIAL.md)
""")
files=[]
for root in ['docs/reviews/v08','evidence/v08']:
    for scope in scopes:
        for p in (R/root/scope).rglob('*'):
            if p.is_file() and not private(p) and str(p.relative_to(R)) not in mapped:
                files.append(str(p.relative_to(R)))
files += ['README.md','README.zh-TW.md','docs/llms.txt','docs/evidence/index.html','docs/reviews/v08/README.md','scripts/verify-measurements.mjs']
files += [str(p.relative_to(R)) for p in (R/'skills/productive-ui').rglob('*') if p.is_file() and not private(p)]
files=sorted(set(files))
(E/'public-file-plan.json').write_text(json.dumps(files,indent=2)+'\n')
(E/'material-preparation.json').write_text(json.dumps({'materialFiles':len(links),'materialBytes':sum(x['bytes'] for x in links),'releaseAssets':len(assets),'uploadBytes':sum(x['bytes'] for x in assets),'repositoryFiles':len(files),'repositoryBytes':sum((R/f).stat().st_size for f in files)},indent=2)+'\n')
print((E/'material-preparation.json').read_text())
