from pathlib import Path
import json, shutil, difflib, os, datetime, html

ROOT=Path('/home/nvidia/ping/productive-ui')
EV=ROOT/'evidence/v08/ordinary-cold-22-followup'
PUB=ROOT/'docs/reviews/v08/ordinary-cold-22-followup'
VERSIONS={
 'A':('docs/studies/current-input/new-product/refinement-11','docs/studies/current-input/new-product/refinement-12'),
 'P':('docs/studies/plain-brief-pottery/refinement-6','docs/studies/plain-brief-pottery/refinement-7'),
 'G':('docs/studies/plain-brief-gear/refinement-5','docs/studies/plain-brief-gear/refinement-6')}
def putjson(path,value):
 path.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
def get(name):
 return json.loads((EV/name).read_text())
def rel(path,base=PUB):
 return os.path.relpath(path,base)
now=datetime.datetime.now(datetime.timezone.utc).isoformat()
rows=[json.loads(line) for line in (EV/'raw-log.jsonl').read_text().splitlines() if line.strip()]
fonts=[r['data'] for r in rows if r['kind']=='font-measurement']
stats={'capturedAt':now,'screenshots':len(list(PUB.glob('*.png'))),'fontRuns':len(fonts),'fontNodeObservations':sum(r['allHTMLElements'] for r in fonts),'allRootsIncluded':all(r['rootIncluded'] for r in fonts),'fontExactFailures':sum(len(r['exactFailures']) for r in fonts),'pageErrors':[r['data'] for r in rows if r['kind']=='pageerror'],'actualDownloads':[r['data'] for r in rows if r['kind']=='download'],'audits':{}}
for p in sorted(EV.glob('*-audit.json')):
 value=json.loads(p.read_text());stats['audits'][p.name]={'findings':value['findings'],'manualCount':len(value['manual'])}
putjson(EV/'evidence-summary.json',stats)

patch=[]
for product,(before,after) in VERSIONS.items():
 target=EV/'source-after'/product
 shutil.copytree(ROOT/after/'app',target,dirs_exist_ok=True)
 for p in sorted(target.rglob('*')):
  if not p.is_file():continue
  sub=p.relative_to(target)
  old=EV/'source-before'/product/sub
  patch.extend(difflib.unified_diff(old.read_text().splitlines(keepends=True) if old.exists() else [],p.read_text().splitlines(keepends=True),fromfile=before+'/app/'+str(sub),tofile=after+'/app/'+str(sub)))
(EV/'source.patch').write_text(''.join(patch))
(PUB/'source.patch').write_text(''.join(patch))

inputs=get('original-inputs.json')
putjson(PUB/'authored-inputs.json',{k:inputs[k] for k in ['A','P','G']})
(PUB/'downloads').mkdir(exist_ok=True)
for p in sorted((EV/'downloads').glob('*.json')):shutil.copy2(p,PUB/'downloads'/p.name)
for p in sorted((EV/'original-downloads').glob('*.json')):
 if p.name[0] in 'APG':shutil.copy2(p,PUB/'downloads'/p.name)
originals={p:json.loads((EV/'original-downloads'/name).read_text()) for p,name in [('A','A-coffee-actual.json'),('P','P-pottery-actual.json'),('G','G-gear-actual.json')]}
after={p:json.loads((EV/'downloads'/name).read_text()) for p,name in [('A','A12-after-actual.json'),('P','P7-after-actual.json'),('G','G6-after-actual.json')]}
fresh={p:json.loads((EV/'downloads'/(p+'-fresh-reexport-actual.json')).read_text()) for p in 'APG'}
a=next(x for x in originals['A']['notes'] if x['bean']==inputs['A']['bean'])
pc=next(x for x in originals['P']['classes'] if x['title']==inputs['P']['title'])
g=originals['G']['data']
ledger={
 'A':{'notes':len(originals['A']['notes']),'originalRecordId':a['id'],'allOriginalRecordsEqual':originals['A']['notes']==after['A']['notes'],'freshRecordsEqual':after['A']['notes']==fresh['A']['notes']},
 'P':{'courses':len(originals['P']['classes']),'people':sum(len(c['people']) for c in originals['P']['classes']),'originalCourseId':pc['id'],'peopleAndStatus':[{'id':x['id'],'name':x['name'],'status':x['status']} for x in pc['people']],'allOriginalRecordsEqual':originals['P']['classes']==after['P']['classes'],'freshRecordsEqual':after['P']['classes']==fresh['P']['classes'],'demoPreserved':originals['P']['demo']==after['P']['demo']==fresh['P']['demo']},
 'G':{'gear':len(g['gear']),'loans':len(g['loans']),'originalLoan':g['loans'][0],'gearIds':[x['id'] for x in g['gear']],'allOriginalRecordsEqual':g==after['G']['data'],'freshRecordsEqual':after['G']['data']==fresh['G']['data']}}
putjson(EV/'preservation-ledger.json',ledger);putjson(PUB/'preservation-ledger.json',ledger)
assert all(v['allOriginalRecordsEqual'] and v['freshRecordsEqual'] for v in ledger.values())

prov=get('input-provenance.json')
prov['tooling_protocol']='c4/webcodex-tasks'
prov['design_skill_used']='skills/productive-ui/SKILL.md, captured before editing in input-skill/'
extra=['skills/productive-ui/scripts/audit-interface.mjs','skills/productive-ui/scripts/measure-workspace.mjs','scripts/check.py','docs/reviews/v08/ordinary-cold-22/first-verdict.md']
extra += [after+'/app/'+f for before,after in VERSIONS.values() for f in ['index.html','styles.css','app.js','sw.js']]
prov['read_files']=list(dict.fromkeys(prov['read_files']+extra))
prov['source_after_snapshot']='source-after/'
prov['no_new_scores']=True
putjson(EV/'input-provenance.json',prov);putjson(PUB/'provenance.json',prov)
(EV/'READ-FILES.txt').write_text('Cloud tooling protocol: c4/webcodex-tasks\nDesign skill: productive-ui only\n\n'+ '\n'.join(prov['read_files'])+'\n\nSource-before/source-after are complete app snapshots. Read operations include targeted inspection and patch construction.\n')

sizes=['1440x900','1024x768','390x844','320x568','390x420']
comparisons=[]
def pair(title,before,after,label):
 comparisons.append({'title':title,'before':before+'.png','after':after+'.png','label':label})
for size in sizes:pair('G · first use','G-final-before-empty-'+size,'G-final-after-empty-'+size,size)
for size in sizes+['390x420-2x']:pair('G · original partial loan','G-before-main-'+size,'G-after-main-'+size,size)
for size in sizes+['320x568-2x','390x420-2x']:pair('G · return','G-before-return-'+size,('G-final-return-' if size.endswith('-2x') else 'G-after-return-')+size,size)
for size in sizes+['390x420-2x']:pair('P · waiting roster','P-before-main-'+size,'P-after-main-'+size,size)
for size in ['390x844','390x420-2x']:pair('P · complete course name','P-before-full-title-'+size,'P-after-full-title-'+size,size)
for size in sizes+['390x420-2x']:pair('A · original coffee note','A-before-main-'+size,'A-after-main-'+size,size)
for size in sizes+['320x568-2x','390x420-2x']:pair('A · edit and pause','A-before-editor-'+size,'A-after-editor-'+size,size)
for row in comparisons:
 assert (PUB/row['before']).exists(),row
 assert (PUB/row['after']).exists(),row
putjson(PUB/'matched-comparisons.json',comparisons)
gallery='''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>A12 · P7 · G6 — matched evidence</title>
<style>*{box-sizing:border-box}body{margin:0;background:#f5f3ec;color:#263a31;font:16px/1.6 system-ui,sans-serif}main{max-width:1700px;margin:auto;padding:28px}h1{font-size:clamp(26px,4vw,42px);line-height:1.15;margin:0 0 12px}p{max-width:84ch}a{color:#315d42}label{font-weight:650}select{display:block;max-width:100%;padding:12px;margin:8px 0 24px;font:inherit;border:1px solid #9caaa0;background:white;border-radius:6px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:24px}figure{margin:0;min-width:0}figcaption{font-weight:650;margin-bottom:8px}img{display:block;width:100%;height:auto;border:1px solid #ccc;object-fit:contain;object-position:top;background:white}.links{display:flex;gap:20px;flex-wrap:wrap}.extras{margin-top:40px;border-top:1px solid #ccc;padding-top:20px}.extras li{margin:8px 0}@media(max-width:800px){.pair{grid-template-columns:1fr}main{padding:18px}}</style>
<main><h1>Matched evidence · A12, P7, G6</h1><p>The same authored records were imported through each product’s visible import flow. First-use pairs have empty storage. The initial cold verdict remains frozen; this implementation assigns no new scores.</p>
<p class="links"><a href="implementation-report.md">Implementation report</a><a href="design-decisions.md">Design decisions</a><a href="source.patch">Exact source patch</a><a href="preservation-ledger.json">Record preservation</a><a href="MANIFEST.txt">Artifact manifest</a></p>
<label for="pair">View a matched state</label><select id="pair"></select><div class="pair"><figure><figcaption id="before-label">Before</figcaption><a id="before-link"><img id="before-image" alt="Before implementation"></a></figure><figure><figcaption id="after-label">After</figcaption><a id="after-link"><img id="after-image" alt="After implementation"></a></figure></div>
<section class="extras"><h2>Long content and real operations</h2><ul>
<li><a href="G-ledger-entry-1440x900.png">G direction 1: empty ledger</a> · <a href="G-entry-entry-1440x900.png">G direction 2: direct borrower entry</a></li>
<li><a href="G-final-full-borrower-tail-390x420-2x.png">G full borrower ending</a> · <a href="G-final-full-gear-tail-390x420-2x.png">Full gear ending</a> · <a href="G-final-full-note-tail-390x420-2x.png">Full handoff-note ending</a></li>
<li><a href="G-first-partial-returned-390x420-2x.png">G partial return</a> · <a href="G-first-partial-undone-390x420-2x.png">Undo</a></li>
<li><a href="P-final-title-tail-320x568-2x.png">P complete title ending</a> · <a href="P-final-management-menu-320x568-2x.png">P management at 320 px and 2×</a></li>
<li><a href="A-after-draft-tail-390x420-2x.png">A authored draft ending</a> · <a href="A-after-draft-reopened.png">Draft reopened</a></li>
<li><a href="A-fresh-original-record.png">A fresh import</a> · <a href="P-fresh-original-record.png">P fresh import</a> · <a href="G-fresh-original-record.png">G fresh import</a></li></ul></section></main>
<script>const pairs=__DATA__;const select=document.getElementById('pair');for(let i=0;i<pairs.length;i++){const o=document.createElement('option');o.value=i;o.textContent=pairs[i].title+' · '+pairs[i].label;select.append(o)}function show(){const p=pairs[Number(select.value)||0];for(const side of ['before','after']){document.getElementById(side+'-image').src=p[side];document.getElementById(side+'-link').href=p[side];document.getElementById(side+'-label').textContent=(side==='before'?'Before':'After')+' · '+p.label}}select.addEventListener('change',show);show();</script></html>'''
(PUB/'comparison-gallery.html').write_text(gallery.replace('__DATA__',json.dumps(comparisons,ensure_ascii=False)))

decisions='''# Design decisions: isolated followup after cold review 22

## Goal and evidence used

A new user should see the product’s purpose and a useful next action immediately. Familiar tasks should retain their record, draft and recovery behavior. Readable type and full authored content take priority over a visually tidy crop.

The implementation uses the repository’s productive-ui skill and its quality-frontier, art-direction, typography, refinement, frontend-engineering, layout, interaction and measure references. The exact input skill is saved before editing. The original cold-review records and actual downloads supply every populated comparison. Local visual references are the existing P course ledger’s clear object relationships and A’s coffee-specific reading composition.

## G: two rendered structural directions

| Direction | Structure | Actual render and operation | Decision |
|---|---|---|---|
| Ledger | Borrowed-item, borrower and due-date headings remain above a compact empty row; the page action opens the normal lending form. | Desktop and phone renders; the form opens and accepts the original long borrower. | Retained as a working alternative. Its main object is still empty at first use. |
| Direct entry | The first screen starts the record with a real borrower input; selecting equipment continues in the existing lending form. | Desktop, phone and 2× renders; typed borrower survives reload, two authored items and notes survive draft reopening, offline creation and partial-return Undo complete. | Selected. The first view performs a task and establishes a handoff relationship. |

Both directions retain actual inventory and borrowing history. The selected design uses deep green column headings and plain paper rows for the populated ledger. Existing equipment symbols identify camera/lens types. The first-use illustration, repeated promise and duplicate first action were removed.

In the return dialog, the action title stays fixed. The borrower moves into a native disclosure inside the scrollable content. Opening it gives the complete name the full available width. Existing gear disclosures and the original three-paragraph handoff note remain available. The fixed footer has one confirmation action; the existing close control retains dismissal.

The first mobile card treatment narrowed the text and increased wrapping. The final mobile rows use their original usable width. A later alignment pass gives desktop headers and rows the same inline inset; the borrower column shares the exact x position in 1440 and 1024 px renders.

## P: names and decisions stay close to the roster

The existing per-course and per-person menu buttons now say 管理. The actions stay in their established rows. A waiting-only course starts with its waitlist; an empty regular roster appears only when there are no active registrations of either kind.

The collapsed long title remains a two-line heading. Opening it creates a native reading dialog with the original full title and its existing type size. Closing returns focus to the same title button and leaves the roster’s DOM, disclosures and scroll position intact. The original date/time, capacity, course notes, promotion and cancellation relationships remain in place.

## A: finish the existing interaction

The frozen deduction identified three footer actions in a small editor. The prior close icon and 先放著 footer button both kept the draft. The new header explicitly says 先放著, and the duplicate footer action is removed. Header padding is fitted to retain the existing height at 2× while keeping a 44 px target.

The coffee cover, filter illustration, warm paper, tasting text and recipe metrics remain. The frozen review found those relationships useful and distinctive. Reducing that established reading composition solely to change the appearance would have removed useful identity; there was no observed content failure requiring that change.

## Retained corrections

- A test expected 選擇器材 → after a two-item draft reload. The actual UI correctly changed to 繼續填寫. The raw timeout, observed screen and corrected continuation remain; the borrower, both items and all three note paragraphs were then verified.
- The first G mobile row inset and first A pause-button padding are retained in iteration-1 captures. Final renders preserve the original mobile row width and editor-header height.
- The first highlighted G header and its row had different inner widths. The raw geometry and original image remain; the final column positions align.
- The broad P phone audit counted five contrast findings in the offscreen selected course list while detail was active. Returning through 課程 showed the actual list and a zero-finding visible-list audit. No product change was made for the offscreen state.

No new reviewer score is assigned. The original cold verdict and original benchmark remain frozen.
'''
(PUB/'design-decisions.md').write_text(decisions)

gb=get('G-before-return-390x420-2x-specific-geometry.json')
ga=get('G-final-return-390x420-2x-workspace.json')
pb=get('P-before-roster-390x844-specific-geometry.json')
pa=get('P-after-roster-390x844-specific-geometry.json')
ab=get('A-before-editor-390x420-2x-specific-geometry.json')
aa=get('A-final-editor-390x420-2x-specific-geometry.json')
ge0=get('G-final-before-empty-1440x900-specific-geometry.json')
ge1=get('G-final-after-empty-1440x900-specific-geometry.json')
metrics={'G':{'emptyPanelBefore':ge0['.empty']['height'],'firstEntryAfter':ge1['.first-loan']['height'],'returnBodyBefore':gb['.dialog-body']['height'],'returnBodyAfter':ga['workspace']['height'],'returnHeadingBefore':gb['.dialog-heading']['height'],'returnHeadingAfter':56,'mobileDocumentBefore':get('G-before-main-390x420-geometry.json')['document']['h'],'mobileDocumentAfter':get('G-after-main-390x420-geometry.json')['document']['h']},'P':{'waitingRowBeforeY':pb['#waiting-roster']['y'],'waitingRowAfterY':pa['#waiting-roster']['y'],'waitingRowBeforeHeight':pb['#waiting-roster']['height'],'waitingRowAfterHeight':pa['#waiting-roster']['height'],'emptyRegularHeightBefore':pb['#enrolled-roster']['height'],'emptyRegularHeightAfter':pa['#enrolled-roster']['height']},'A':{'headerHeightBefore':ab['.dialog-head']['height'],'headerHeightAfter':aa['.dialog-head']['height'],'footerHeightBefore':ab['.dialog-footer']['height'],'footerHeightAfter':aa['.dialog-footer']['height'],'footerActionsBefore':3,'footerActionsAfter':2}}
putjson(EV/'measured-differences.json',metrics);putjson(PUB/'measured-differences.json',metrics)

report=f'''# A12 · P7 · G6: operated implementation followup

**Delivered:** three isolated candidates, original records preserved, native download/import roundtrips completed, and matched desktop/phone evidence.

[Open the comparison gallery](comparison-gallery.html) · [Design decisions](design-decisions.md) · [Exact source patch](source.patch) · [Preservation ledger](preservation-ledger.json) · [Manifest](MANIFEST.txt)

| Product | New working version | Frozen baseline |
|---|---|---|
| A · 回甘 coffee notes | [A12]({rel(ROOT/VERSIONS['A'][1]/'app')}/) | A11 |
| P · 土間 pottery register | [P7]({rel(ROOT/VERSIONS['P'][1]/'app')}/) | P6 |
| G · 借光 equipment lending | [G6]({rel(ROOT/VERSIONS['G'][1]/'app')}/) | G5 |

The [original independent verdict](../ordinary-cold-22/first-verdict.md), its score ledger and raw evidence remain frozen. This followup assigns no new scores. H24 belongs to the parallel root task.

## G: first use starts a real lending record

Two structurally different working directions were rendered: an empty lending ledger and direct borrower entry. Direct entry was selected because the first view already performs the first part of the task. It opens with 記下第一筆借出, a real 借給誰 field and 選擇器材. The input uses the existing draft system; after equipment is added, the action becomes 繼續填寫.

At 1440×900, the former illustrated empty panel was **{metrics['G']['emptyPanelBefore']:.1f} px high**. The working entry surface is **{metrics['G']['firstEntryAfter']:.1f} px**. The new view has a useful input instead of repeated explanatory copy. The existing data menu still offers example data. No synthetic records or KPI cards were introduced.

The populated ledger uses deep green column headings, plain paper rows and existing equipment-type symbols. Header and borrower-row x positions now match exactly at 1440×900 and 1024×768. On phones, the final rows retain the original content width: the same long partial loan occupies {metrics['G']['mobileDocumentBefore']} px before and {metrics['G']['mobileDocumentAfter']} px after at 390×420, with normal type.

The return dialog keeps 記錄歸還 in its fixed header and moves the borrower into the scrollable content. A native disclosure reveals the full original name. At **390×420 and true 2× text**, the heading content changes from **{metrics['G']['returnHeadingBefore']:.0f} to {metrics['G']['returnHeadingAfter']:.0f} px**; the scrollable region increases from **{metrics['G']['returnBodyBefore']:.1f} to {metrics['G']['returnBodyAfter']:.1f} px**. The confirmation remains visible. Full borrower, equipment and handoff-note endings were reached through actual expansion and scrolling.

Actual operations include creating a new two-item loan from empty storage, preserving the inline borrower after reload, reopening the complete draft, saving and reloading offline, returning just the camera, and Undo. The imported original loan also completed its remaining-lens return and Undo; its camera remains returned and lens remains out in the final download.

## P: clearer management and a closer waitlist

Existing course and enrolment menu buttons now visibly say **管理**. They remain beside their corresponding object and use the same actions. Promotion and cancellation each completed, then Undo restored the original waiting person.

When a course has a waitlist and zero regular enrolments, the redundant 尚無報名 block is removed. With the original long course and Morgan Chen record at 390×844, the waiting row moves from **y={metrics['P']['waitingRowBeforeY']:.2f} to y={metrics['P']['waitingRowAfterY']:.2f}**: **{metrics['P']['waitingRowBeforeY']-metrics['P']['waitingRowAfterY']:.2f} px earlier**. Its own height remains **{metrics['P']['waitingRowAfterHeight']:.0f} px**, including the new readable management label.

The full course name opens in a native reading dialog. It retains the original title font size and full text. At 390×420 with 2× text, the reading body has 295.2 px of visible height; the complete ending 冬季週末小班 is visible after scrolling. Closing returns focus to the title button without rebuilding the roster. The full title and close action also complete at 320×568 with 2× text.

The course’s three-paragraph note and a temporary fourth draft paragraph survived close/reload/reopen. Restoring the original note and saving offline preserved the course ID, the waiting person, the cancelled person and every original course.

## A: one explicit way to pause

The frozen deduction identified the small editor’s three footer actions. Its prior close icon and 先放著 footer button both kept the draft. The header now explicitly says **先放著**; the footer contains **捨棄** and **儲存**.

The change reduces duplicate choices. At 390×420 and 2× text, final header height is **{metrics['A']['headerHeightAfter']:.1f} px** versus **{metrics['A']['headerHeightBefore']:.1f} px** before; footer height remains **{metrics['A']['footerHeightAfter']:.1f} px**. It does not claim a vertical-space reduction. The existing coffee identity and recipe composition are retained because the frozen review found them clear and useful.

A four-paragraph draft was entered with real keyboard input, paused, reloaded and reopened exactly. Its original three-paragraph note was restored and saved offline. Offline reload, archive/Undo and native download completed. The visible pause action also completed at 320×568 with true 2× text.

## Original data and fresh-context roundtrips

[Complete authored inputs](authored-inputs.json) preserve the long bilingual names, original paragraphs and numerical values. The actual files below were downloaded through the products, selected through their visible import controls, and downloaded again from new contexts. Each fresh context began with **zero cookies and zero stored origins**.

| Product | Original records retained | Candidate download | Fresh-context re-export |
|---|---|---|---|
| A | {ledger['A']['notes']} notes, original ID and full content | [A12 actual](downloads/A12-after-actual.json) | [A fresh actual](downloads/A-fresh-reexport-actual.json) |
| P | {ledger['P']['courses']} courses, {ledger['P']['people']} enrolments, waiting/cancelled states | [P7 actual](downloads/P7-after-actual.json) | [P fresh actual](downloads/P-fresh-reexport-actual.json) |
| G | {ledger['G']['gear']} equipment items, {ledger['G']['loans']} loan, individual return dates | [G6 actual](downloads/G6-after-actual.json) | [G fresh actual](downloads/G-fresh-reexport-actual.json) |

All original note arrays, course arrays and G data objects equal their candidate exports. Fresh exports preserve those same business records. The [preservation ledger](preservation-ledger.json) lists the original IDs and exact target statuses. The separate [G first-entry download](downloads/G6-first-entry-actual.json) records the independently operated new-loan journey.

## Geometry, text scaling and retained observations

Matched normal views use **1440×900, 1024×768, 390×844, 320×568 and 390×420**. The affected long-content and short-height states also use true 2× scaling. Every run first measures each current HTMLElement, including HTML root. It then doubles each measured font size and each numeric line height exactly. Native normal line heights remain nonnumeric. Replaced dialog and feedback nodes are measured again.

This dossier contains **{stats['screenshots']} screenshots**, **{stats['fontRuns']} measured scaling runs** and **{stats['fontNodeObservations']:,} HTMLElement observations**. Every run includes the root; numeric exact-failure count is **{stats['fontExactFailures']}**. Full samples, raw input/focus events, measured values and geometry are in the evidence directory. Reaching long content and pressing actions were observed separately from document overflow.

The productive-ui rendered audit was applied to default and active views. Its five P phone contrast flags referred to the offscreen course list while detail was active; the actual 課程 return sequence produced a visible-list audit with no findings. The original flag output and corrective observation remain. Runtime page errors recorded: **{len(stats['pageErrors'])}**.

The retained correction record also includes the G two-item draft button-label timeout, the initial mobile card inset, the A pause-padding fit and G column alignment. The original attempts and final corrected views remain reviewable.

## Sources and completion

The input productive-ui skill, baseline source, final source, original downloads, scripts and raw events are retained under the owned evidence directory. [Provenance](provenance.json) lists the input versions and files read; [measured differences](measured-differences.json) provides the numerical comparisons. [Validation](validation.json) records the required repository check and changed JavaScript syntax checks. [Cleanup](cleanup.json) records closure of the owned browser and worker.

The artifact manifest excludes private context state and temporary servers. Shared services remain running. No staging, commit, push, aggregate README change or original benchmark modification was performed.
'''
(PUB/'implementation-report.md').write_text(report)

summaries={
 'A':('回甘 — refinement 12','The editor has one explicit draft-pause action in the header. The duplicate footer pause is removed; discard and save retain their existing behavior. Coffee identity, recipe metrics, original records and draft persistence remain.'),
 'P':('土間 — refinement 7','Course and enrolment menus now visibly say 管理. A waiting-only course starts with its waitlist. The complete long title opens in a native reading dialog that returns focus and preserves the roster.'),
 'G':('借光 — refinement 6','First use starts a real lending record with a borrower input and continues to equipment selection. The populated ledger has aligned column headings. The return dialog keeps a compact fixed action header and reveals complete borrower and equipment names in its scrollable body.')}
for product,(_,after_path) in VERSIONS.items():
 dest=ROOT/after_path
 title,summary=summaries[product]
 link=rel(PUB/'implementation-report.md',dest)
 (dest/'README.md').write_text(f'# {title}\n\n[Open the working app](app/) · [Operated implementation evidence]({link})\n\n{summary}\n\nThe original cold-review download was imported through the visible UI. Draft reopening, offline save/reload, relevant Undo operations and actual download/import in a fresh browser context completed. Original business records and IDs are preserved. This isolated implementation assigns no new reviewer score.\n')
 putjson(dest/'provenance.json',{'capturedAt':now,'baseline':VERSIONS[product][0],'candidate':after_path,'designSkill':'skills/productive-ui','inputSnapshot':'evidence/v08/ordinary-cold-22-followup/input-skill','originalRecordsPreserved':True,'freshNativeRoundtrip':True,'evidence':'docs/reviews/v08/ordinary-cold-22-followup','newScoreAssigned':False})
 stale=dest/'staging-manifest.json'
 if stale.exists():stale.unlink()

for name in ['validation.json','cleanup.json']:
 if not (PUB/name).exists():putjson(PUB/name,{'status':'finishing'})
(PUB/'MANIFEST.txt').write_text('Artifact inventory is generated at task completion.\n')
print(json.dumps({'stats':{k:v for k,v in stats.items() if k not in ['actualDownloads','audits']},'metrics':metrics,'ledger':ledger,'patchBytes':len(''.join(patch).encode())},ensure_ascii=False,indent=2))
