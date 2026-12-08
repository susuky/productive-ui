from pathlib import Path
import json,shutil,difflib,zipfile,html,re
repo=Path('/home/nvidia/ping/productive-ui')
D=repo/'docs/reviews/v08/ordinary-refinement-265'
E=repo/'evidence/v08/ordinary-refinement-265'
W=repo/'.artifacts/ordinary-refinement-265'
before=W/'before/docs/studies/morrow-press'
after=W/'candidate/docs/studies/morrow-press'
live=repo/'docs/studies/morrow-press'
results=json.loads((E/'native-1/results.json').read_text())
assert results.get('complete') is True
names=['app.js','index.html','styles.css','sw.js']
for p in before.iterdir():
    if p.is_file(): assert p.read_bytes()==(live/p.name).read_bytes(),p.name
patch=[]
for name in names:
    a,b=before/name,after/name
    assert a.read_bytes()!=b.read_bytes(),name
    for label,src in [('before',a),('after',b)]:
        target=D/'source'/label/'docs/studies/morrow-press'/name
        target.parent.mkdir(parents=True,exist_ok=True)
        shutil.copy2(src,target)
    patch.extend(difflib.unified_diff(a.read_text().splitlines(True),b.read_text().splitlines(True),fromfile='a/docs/studies/morrow-press/'+name,tofile='b/docs/studies/morrow-press/'+name))
(D/'source.patch').write_text(''.join(patch))
with zipfile.ZipFile(D/'morrow-source.zip','w',zipfile.ZIP_DEFLATED) as z:
    for p in sorted(after.iterdir()):
        if p.is_file(): z.write(p,'docs/studies/morrow-press/'+p.name)
measures=[]
for width in [1440,390,320]:
    pair=[next(x for x in results['observations'] if x['name']==phase+'-MP-1042-'+str(width)) for phase in ['before','candidate']]
    measures.append({'width':width,'titleWidthBefore':pair[0]['titleBounds']['width'],'titleWidthAfter':pair[1]['titleBounds']['width'],'firstWordLinesBefore':len(pair[0]['firstWordRectangles']),'firstWordLinesAfter':len(pair[1]['firstWordRectangles']),'copiesTopBefore':pair[0]['copies']['y'],'copiesTopAfter':pair[1]['copies']['y'],'detailsAfter':pair[1]['details'],'overflowBefore':pair[0]['overflow'],'overflowAfter':pair[1]['overflow']})
receipt={'complete':True,'changedCanonicalFiles':['docs/studies/morrow-press/'+n for n in names],'sourcePreimagesMatched':True,'matchedNativePairs':6,'nativeScreenshots':19,'nativeExports':4,'originalDownloads':4,'unchangedViewportTextCases':2,'metrics':measures,'continuity':results['continuity'],'judgment':'Implementation and native verification; independent260 score95 belongs to its unchanged previous source. No new product score assigned.'}
(E/'integration.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n')
style=re.search(r'<style>(.*?)</style>',(repo/'docs/reviews/v08/skill-refinement-259/index.html').read_text(),re.S).group(1)
sections=[]
images=D/'images';images.mkdir(exist_ok=True)
for width,height in [(1440,900),(390,844),(320,740)]:
    for record,title in [('MP-1042','Stock print preview'),('MP-1044','Uploaded original')]:
        figures=[]
        for phase,label in [('before','Before'),('candidate','After')]:
            name=phase+'-'+record+'-'+str(width)+'.png';shutil.copy2(E/'native-1'/name,images/name)
            figures.append('<figure><figcaption>'+label+' · '+str(width)+' × '+str(height)+'</figcaption><a href="images/'+name+'"><img src="images/'+name+'" width="'+str(width)+'" height="'+str(height)+'" alt="'+title+' — '+label.lower()+'" loading="lazy"></a></figure>')
        sections.append('<section id="'+record.lower()+'-'+str(width)+'"><h2>'+title+' · '+str(width)+' px</h2><div class="pair '+('phone' if width<600 else '')+'">'+''.join(figures)+'</div></section>')
page='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Morrow Press — native working comparisons</title><meta name="description" content="Six original before-and-after views of Morrow Press. Full names fit the phone header; uploaded artwork keeps an accurate original-file description."><meta name="robots" content="noindex,follow"><link rel="canonical" href="https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-265/"><link rel="stylesheet" href="../../../site.css"><style>'''+style+'''</style></head><body><main><header><a href="../../../work/">Productive UI · The work</a><a href="../../../evidence/">Evidence</a></header><h1>A clearer working original</h1><p class="lead">Six matched views, with the same six jobs, original artwork and unfinished note.</p><nav aria-label="Comparison views"><a href="#mp-1042-1440">Desktop</a><a href="#mp-1042-390">Phone</a><a href="#mp-1042-320">Narrow</a><a href="../../../studies/morrow-press/">Open Morrow Press</a></nav>'''+''.join(sections)+'''<section><h2>Room for the actual job</h2><table><thead><tr><th>320 px working view</th><th>Before</th><th>After</th></tr></thead><tbody><tr><td>Title width</td><td>123.06 px</td><td>172 px</td></tr><tr><td>Neighbourhood word lines</td><td>2</td><td>1</td></tr><tr><td>Copies field top</td><td>238.42 px</td><td>213.97 px</td></tr><tr><td>Details target</td><td>57.75 × 44 px</td><td>44 × 44 px</td></tr></tbody></table><p>The uploaded botanical original is described by its filename and job title. The selectable colours belong to Production inks. Stock artwork with ink tokens is described as a print preview.</p><p>Both complete native imports and exports preserve all six jobs, six artworks and the unfinished note. Four original downloads match their actual source bytes. A fresh restoration retains a corrected note and supports its next saved change. Both unchanged-width 200% text modes retain usable Details and Save actions.</p><div class="actions"><a href="HANDOFF.md">Changes and native results</a><a href="source.patch">Four-file patch</a><a href="morrow-source.zip">Source files</a><a href="../../../../evidence/v08/ordinary-refinement-265/native-1/results.json">Native observations</a></div></section></main></body></html>'''
(D/'index.html').write_text(page)
handoff='''# Morrow Press refinement265

## Delivered change

The 320px job header keeps **Neighbourhood** as a whole word and preserves a44×44Details action within its existing row. Uploaded fixed-colour artwork has an accurate filename/title description. The ink selectors are labelled **Production inks**; token-based stock artwork is described as a print preview.

Four source files change: app.js, index.html, styles.css and the service-worker cache name. Native persistence, pricing, data schema, original assets and full customer records remain the same code/data paths. The complete patch is [source.patch](source.patch); the source archive contains the five existing Morrow source/data files in their canonical directory. Apply the patch from the Productive UI repository root.

## Input and comparison

The input is reviewer260's actual native workspace export: four existing jobs, two complete new production jobs, six artworks and one unfinished note. Its original bytes are retained under evidence/v08/ordinary-refinement-265/inputs/morrow-workspace.json. Both isolated before/after origins import that same file through visible Workspace controls.

Six screenshot pairs show both the stock Neighbourhood job and the uploaded botanical original at1440×900,390×844 and320×740. The original screenshots are linked by the [comparison gallery](index.html). No screenshot contains shortened customer content.

|320px native measurement|Before|After|
|---|---:|---:|
|Title width|123.06px|172px|
|Neighbourhood word line rectangles|2|1|
|Copies field top|238.42px|213.97px|
|Details target|57.75×44px|44×44px|
|Horizontal overflow|No|No|

## Native results

- Complete before and candidate imports/exports match all original business data.
- Two original SVGs were downloaded and opened in each version: four exact original-byte matches, all720×900.
- A full production-note correction was acknowledged and reloaded; its native export was imported into a fresh browser context. A subsequent real pickup-note edit saved and reloaded.
- All six jobs, six original artworks, and the unrelated unfinished note remain intact through the correction and fresh restoration.
- Two actual200%font/line-height modes ran at unchanged320×740, with both root-enlarged and fixed-root variants. Details opened the full job title and Save acknowledged the edited quantity. No font mismatches or horizontal overflow were observed.
- Nineteen original screenshots, four native exports, four original downloads, and fifteen recorded states remain in evidence/v08/ordinary-refinement-265/native-1. The exact executable helper is native-check.mjs. Its Node syntax check and full native run exited0.

These are targeted observations of the changed display/accessibility paths, plus restoration and next-edit continuity. The unchanged underlying storage implementation's prior cold/offline work remains sealed in reviewer260's report. Reviewer260's score95 and world-classNo refer to its earlier frozen source; no later score is assigned here.

## Reproduce

Run the native-check.mjs helper with the repository's configured Node/Playwright runtime. It serves only the independent before/candidate docs copies under .artifacts/ordinary-refinement-265 on25400/25401, operates visible controls, writes observations, and closes its owned servers/browsers in finally. The helper source lists all paths and native actions.

## Integration

All five before source/data files matched the canonical Morrow directory immediately before integration. Only the four changed files were copied. Source preimages and postimages are retained under source/before and source/after. Formal Training Atlas/Kanso resources and other agents' files were untouched.
'''
(D/'HANDOFF.md').write_text(handoff)
for name in names: shutil.copy2(after/name,live/name)
print(json.dumps(receipt,ensure_ascii=False))
