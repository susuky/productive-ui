import json,shutil,difflib,zipfile,struct
from pathlib import Path
from datetime import datetime,timezone
from html import escape
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/ordinary-refinement-277'
E=R/'evidence/v08/ordinary-refinement-277'
source=D/'source/docs';before=D/'source-before/docs'
pairs=E/'native-final'
result=json.loads((pairs/'results.json').read_text());assert result['complete'] and result['matchedPairs']==20 and not result['errors']
continuity=json.loads((E/'native-continuity-4/results.json').read_text());assert continuity['complete'] and not continuity['errors']
seed=json.loads((E/'native-continuity-3/failure.json').read_text())
originals=[x for x in seed['records'] if x.get('originalBytesEqual')];assert len(originals)==11
changed=[];patch=[]
files=sorted(p for p in source.rglob('*') if p.is_file())
for p in files:
 rel=p.relative_to(source);old=before/rel
 assert old.is_file()
 if p.read_bytes()!=old.read_bytes():
  changed.append({'target':'docs/'+str(rel),'before':'source-before/docs/'+str(rel),'after':'source/docs/'+str(rel),'beforeBytes':old.stat().st_size,'afterBytes':p.stat().st_size})
  patch.extend(difflib.unified_diff(old.read_text().splitlines(keepends=True),p.read_text().splitlines(keepends=True),fromfile='a/docs/'+str(rel),tofile='b/docs/'+str(rel)))
assert len(changed)==13,changed
(D/'candidate.patch').write_text(''.join(patch))
(D/'source-map.json').write_text(json.dumps({'sourceFiles':len(files),'changedFiles':len(changed),'changes':changed,'baseline':'frozen271 product sources; three existing service-worker precaches include already tested275 cache reload before and after'},indent=2)+'\n')
inputs=D/'reviewer-inputs';inputs.mkdir(exist_ok=True)
for name,src in [
 ('morrow-workspace.json',R/'evidence/v08/ordinary-refinement-265/inputs/morrow-workspace.json'),
 ('manri-tracking.json',R/'evidence/v08/ordinary-polish-267/inputs/manri-tracking.json'),
 ('frame-all.json',R/'evidence/v08/ordinary-polish-267/inputs/frame-all.json'),
 ('bookshop-all.json',R/'evidence/v08/ordinary-polish-267/inputs/bookshop-all.json')]:
 shutil.copyfile(src,inputs/name);assert src.read_bytes()==(inputs/name).read_bytes()
gallery=D/'gallery';gallery.mkdir(exist_ok=True);manifest=[];sections=[]
products=[('morrow','Morrow Press','The print job keeps its complete identity while production fields are active at enlarged text. Saved state is shown in the existing action.'),
 ('manri','慢日 MANRI','The follow-up note grows with the complete content. Save follows the final field in the same working form.'),
 ('frame','留白 Frame Studio','The full original filename keeps its extension together. Quote completion and saved state use their existing actions.'),
 ('bookshop','頁邊','Existing reservations open directly for editing. Data transfer is in the existing header action area.')]
views=[('1440','Desktop · 1440 × 900'),('390','Phone · 390 × 844'),('320','Narrow phone · 320 × 740'),('200-390','200% text · 390 × 844'),('200-320','200% text · 320 × 740')]
for product,title,description in products:
 groups=[]
 for label,caption in views:
  figs=[]
  for phase,display in [('before','Before'),('after','After')]:
   name=phase+'-'+product+'-'+label+'.png';src=pairs/name;dest=gallery/name;shutil.copyfile(src,dest);assert src.read_bytes()==dest.read_bytes()
   width,height=struct.unpack('>II',dest.read_bytes()[16:24]);manifest.append({'file':'gallery/'+name,'source':str(src.relative_to(R)),'width':width,'height':height,'directBytesEqual':True})
   figs.append('<figure><figcaption>'+display+'</figcaption><a href="gallery/'+name+'"><img src="gallery/'+name+'" width="'+str(width)+'" height="'+str(height)+'" loading="lazy" alt="'+escape(title+' '+caption+' '+display)+'"></a></figure>')
  groups.append('<div class="comparison"><h3>'+caption+'</h3><div class="pair'+(' phone' if label!='1440' else '')+'">'+''.join(figs)+'</div></div>')
 sections.append('<section id="'+product+'"><h2>'+title+'</h2><p>'+description+'</p>'+''.join(groups)+'</section>')
css="""body{margin:0;background:#f6f5ef;color:#233a31;font-family:Manrope,system-ui,sans-serif}main{max-width:1360px;margin:auto;padding:32px clamp(16px,4vw,64px) 64px}header{display:flex;gap:20px;justify-content:space-between;padding-bottom:24px;border-bottom:1px solid #c8cec5}a{color:inherit;text-underline-offset:.2em}h1,h2{font-family:Georgia,serif;font-weight:500;letter-spacing:-.025em}h1{font-size:clamp(2rem,5vw,4rem);line-height:1.06;margin:36px 0 16px}h2{font-size:clamp(1.75rem,3vw,2.5rem);margin:0 0 12px}h3{font:700 .875rem/1.5 Manrope,system-ui,sans-serif;margin:20px 0 8px}p{line-height:1.7;max-width:78ch}nav,.actions{display:flex;flex-wrap:wrap;gap:12px 24px;margin:24px 0}section{padding:32px 0;border-top:1px solid #c8cec5;scroll-margin-top:24px}.pair{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px}.pair.phone{max-width:820px}figure{margin:0;min-width:0}figcaption{font-size:.875rem;font-weight:700;margin:0 0 8px}img{display:block;width:100%;height:auto;border:1px solid #c8cec5;background:#fff}.comparison+ .comparison{margin-top:28px}code{overflow-wrap:anywhere}@media(max-width:640px){header{font-size:.875rem}.pair{grid-template-columns:1fr}.pair.phone{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}.pair.phone figcaption{font-size:.75rem}}"""
html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Keep the work in view — 20 native comparisons | Productive UI</title><meta name="description" content="Four complete daily work applications,20 native before/after pairs and full cold,offline,original-file and fresh-transfer operation."><meta name="robots" content="noindex,follow"><link rel="canonical" href="https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-277/"><link rel="stylesheet" href="../../../site.css"><style>'+css+'</style></head><body><main><header><a href="../../../work/">Productive UI · The work</a><a href="../../../evidence/">Evidence</a></header><h1>Keep the work in view.</h1><p>Twenty matched native pairs use the same complete original work. Each product is shown at1440,390,320 and actual200% text on both phone widths.</p><nav aria-label="Products">'+''.join('<a href="#'+p+'">'+t+'</a>' for p,t,_ in products)+'</nav>'+''.join(sections)+'<section><h2>Continue with the complete work.</h2><p>All four products retain their full committed and pending data through a complete Chrome and server shutdown, an offline return, native export and fresh native import. A genuine next edit is saved, reloaded and checked again after another complete offline cold return. Eleven original artwork/image downloads match the original bytes.</p><p>MANRI notes reach Save with one forward Tab; the matched earlier form requires19. Bookshop opens an existing reservation for editing in one action; the earlier flow requires two. Morrow’s complete job title remains present while the200% quantity field is focused.</p><div class="actions"><a href="HANDOFF.md">Source and full native evidence</a><a href="candidate.patch">13-file patch</a><a href="candidate-source.zip">Runnable source</a><a href="REVIEWER-START.md">Neutral reviewer setup</a></div></section></main></body></html>'
(D/'index.html').write_text(html)
with zipfile.ZipFile(D/'candidate-source.zip','w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 for p in files:z.write(p,'docs/'+str(p.relative_to(source)))
freeze={'frozenAt':datetime.now(timezone.utc).isoformat(),'sourceFiles':len(files),'changedFiles':len(changed),'matchedPairs':20,'originalDownloads':11,'independentScoreAssigned':False,'sourceMutationScope':'ordinary-refinement-277/source only; formal apps untouched'}
(D/'completion.json').write_text(json.dumps(freeze,indent=2)+'\n')
(E/'gallery-publication.json').write_text(json.dumps({'matchedPairs':20,'files':manifest,'sourceFiles':len(files),'changedFiles':len(changed)},indent=2)+'\n')
(D/'REVIEWER-START.md').write_text("""# Four daily working applications

Run the frozen source directory with a private static server:

~~~sh
python3 -m http.server YOUR_PRIVATE_PORT --bind 127.0.0.1 --directory /home/nvidia/ping/productive-ui/docs/reviews/v08/ordinary-refinement-277/source/docs
~~~

The app routes are:

| Product | Route | Complete native input |
|---|---|---|
| Morrow Press | /studies/morrow-press/ | reviewer-inputs/morrow-workspace.json |
| 慢日 MANRI | /studies/plain-brief-photography/#studio | reviewer-inputs/manri-tracking.json |
| 留白 Frame Studio | /studies/frame-studio/ | reviewer-inputs/frame-all.json |
| 頁邊 | /studies/plain-brief-bookshop/refinement-18/ | reviewer-inputs/bookshop-all.json |

Input paths above are relative to this reviewer setup. Use each product's native import control. Keep the complete contents and originals.

Morrow is a small print studio: maintain six jobs, artwork, production specifications and pending work, then continue an existing job and quote it. MANRI is a photographer's client-follow-up workspace: maintain two complete inquiries, original reference images, follow-up history and pending notes. Frame is a framing shop: retain its sample jobs, two complete customer jobs, original artworks and unfinished editing, then correct production details and save or download a quote. 頁邊 is a small bookshop: retain nine books, two complete reservations, the original cover and unfinished book draft, then continue existing reservations and book work.

Choose and save your own rubric before operating. Judge actual daily use and visual design. Test complete committed and pending work, original media, desktop/phone/enlarged text, natural keyboard and touch actions, full cold reopening, offline use, native transfer to a fresh workspace and the next genuine saved edit.

Read only this neutral setup, the listed original input files and the frozen runnable source before sealing your own product verdict. Other files in this review directory contain implementation outcomes and should remain unread until your product judgment is sealed.

The source tree contains shared dependencies and two other ordinary applications. This setup requests only the four routes listed above.
""")
(D/'HANDOFF.md').write_text("""# Four complete working surfaces — refinement277

The candidate changes13 source files across Morrow, MANRI, Frame and Bookshop. The full frozen tree contains96 files. The public comparison contains20 matched native pairs:1440,390,320 and actual200% computed text at390 and320 for each product. The original inputs and text are identical within each before/after pair.

## Changes

- Morrow keeps the full job identity when an enlarged production field is focused. Its earlier container rule hid the title/client wrapper. The small-width large-text layout now gives the full title and client their own space while preserving the original and Details actions; the heading scrolls naturally. Saved status uses the existing Save action.
- MANRI grows the complete follow-up textarea with its content and places the existing Save control immediately after the final field. The matched forward keyboard path is19 Tab presses before and1 after. The full work continues through the same storage model; saved state is shown in the existing button, while actionable notices and errors retain their feedback.
- Frame preserves the entire original filename and keeps the extension together, uses the existing image-change control and confirms quote download in the existing download action. Saved status uses the primary Save action.
- Bookshop changes the redundant row action to direct editing, reducing the existing reservation edit entry from2 actions to1. Full details remain available from the customer name. Data transfer moves into the existing header action group. Operational metadata remains complete.

## Native evidence

- `evidence/v08/ordinary-refinement-277/native-final/results.json`:20 matched pairs, no page errors or document horizontal overflow, full matched imports, real keyboard/action measurements and native Frame quote downloads.
- `native-continuity-3/failure.json`:the completed seed phase includes all four full native imports, real committed edits, eleven original downloads with direct byte equality, full native workspace exports and a clean complete Chrome/server shutdown. Its later failure is the harness's assertion about `navigator.onLine`.
- `native-continuity-4/results.json`:resumes those exact closed profiles and native exports. All four reopen with the server stopped; bypassing Service Worker produces `net::ERR_INTERNET_DISCONNECTED`. Full committed/pending work equals the prior native workspace. Each archive is then imported through the product UI into a fresh Chrome profile, a real next edit is submitted and reloaded, and another complete Chrome/server shutdown and offline return preserve it.
- `native-continuity-4/resource-close.json`:all owned Chrome processes close normally and the private server is stopped.
- `native-continuity-{1,2,3}` and their original scripts/logs remain. The host Chrome reports `navigator.onLine=true` after navigation despite actual disconnected requests. The qualified run records that value and checks real request failure; it does not rewrite the property.
- `native-1` retains the first matched captures. Final MANRI saved-state wording was subsequently corrected and all20 final pairs were recaptured.

The native scripts use only private sources, browser profiles and data. Original media bytes are compared directly; no fingerprint mechanism is introduced. Current sources remain separate from the formally installed Training Atlas and Kanso applications.

## Reproduction and integration

`REVIEWER-START.md` is a neutral entry for a new operator. `source-map.json` maps all13 changed targets to exact before/after copies, `candidate.patch` is the patch, and `candidate-source.zip` is the complete runnable96-file source tree. The three already corrected service-worker precaches from275 appear in both comparison baselines; the new UI source increments its existing cache version.

This implementation assigns no new independent score. Review271 remains attached to its own frozen sources and rubric. A separate fresh operator should judge this candidate from the neutral entry.

Formal applications, deployment, real user data and their dependencies were not modified by this refinement.
""")
print(json.dumps({'sourceFiles':len(files),'changedFiles':len(changed),'pairs':20,'originalDownloads':len(originals),'zipBytes':(D/'candidate-source.zip').stat().st_size}))
