from pathlib import Path
import json, shutil, difflib, html
from datetime import datetime, timezone
from urllib.parse import quote

ROOT=Path.cwd()
D=ROOT/'docs/reviews/v08/ordinary-cold-24-followup'
E=ROOT/'evidence/v08/ordinary-cold-24-followup'
def read(p): return json.loads(p.read_text())
def write_json(p,v): p.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def rel(p): return p.relative_to(ROOT).as_posix()

frozen=read(D/'frozen-candidates.json')
tools=read(E/'tool-results.json')
ops=[json.loads(x) for x in (E/'operations.jsonl').read_text().splitlines() if x]
closed=[x for x in ops if x.get('type')=='closed'][-1]
assert tools['worker']['exitCode']==0 and tools['worker']['outputDrained']
cleanup={
 'closedAt':closed['at'],
 'contexts':closed['contexts'],
 'contextCount':len(closed['contexts']),
 'browserClosed':True,
 'worker':tools['worker'],
 'stdinClosedAfterBrowserClose':True,
 'ownedLongRunningProcessesRemaining':[],
 'sharedServer':'http://127.0.0.1:5840',
 'sharedServerStopped':False,
 'gitIndexOrCommitTouched':False,
 'privateBrowserProfilesPublished':False
}
write_json(D/'cleanup.json',cleanup)
(D/'repo-check-initial.txt').write_text(tools['initialRepo']['output'])
(D/'repo-check-settled.txt').write_text(tools['settledRepo']['output'])
write_json(D/'repo-check-outcomes.json',{'initial':{k:v for k,v in tools['initialRepo'].items() if k!='output'},'settled':{k:v for k,v in tools['settledRepo'].items() if k!='output'}})

aliases={
 'A14-final-backup.json':'A14-final-aftertaste-*.json',
 'P9-final-backup.json':'P9-final-土間-課程資料-*.json',
 'P9-scan-backup.json':'P9-final-scan-data-土間-課程資料-*.json',
 'G9-final-backup.json':'G9-final-jieguang-backup-*.json',
 'P9-final-roster.csv':'P9-final-roster-*.csv'
}
alias_records=[]
for dest,pattern in aliases.items():
 matches=list(D.glob(pattern))
 assert len(matches)==1,(pattern,matches)
 shutil.copyfile(matches[0],D/dest)
 alias_records.append({'alias':dest,'original':matches[0].name,'reason':'Short link alias; native downloaded original retained.'})

patchdir=D/'patches'
patchdir.mkdir(exist_ok=True)
source_changes=[]
for c in frozen['candidates']:
 baseline=ROOT/c['baseline']
 candidate=ROOT/c['source']
 parts=[]
 changed=[]
 for p in sorted(candidate.rglob('*')):
  if not p.is_file(): continue
  b=baseline/p.relative_to(candidate)
  before=b.read_text() if b.exists() else ''
  after=p.read_text()
  if before!=after:
   changed.append(rel(p))
   parts.extend(difflib.unified_diff(before.splitlines(keepends=True),after.splitlines(keepends=True),fromfile=rel(b),tofile=rel(p)))
 (patchdir/(c['id']+'.patch')).write_text(''.join(parts))
 source_changes.append({'candidate':c['id'],'files':changed,'patch':'patches/'+c['id']+'.patch'})
write_json(D/'source-changes.json',source_changes)

raw=D/'raw'
raw.mkdir(exist_ok=True)
for p in E.rglob('*'):
 if p.is_file():
  q=raw/p.relative_to(E)
  q.parent.mkdir(parents=True,exist_ok=True)
  shutil.copyfile(p,q)

downloads=[x for x in ops if x.get('type')=='download']
events=sum(1 for x in (E/'passive-events.jsonl').read_text().splitlines() if x)
fonts=read(D/'font-coverage-ledger.json')
screens=list(D.glob('*.png'))
failures=read(D/'failed-probes.json')
assert all(f['htmlIncluded'] and f['allFontsDouble'] and f['allNumericOriginalLinesDouble'] and f['appearancePreserved'] for f in fonts)
stats={'originalScreenshots':len(screens),'actualNativeDownloads':len(downloads),'passiveEvents':events,'fontSnapshots':len(fonts),'workerFailedProbes':len(failures['workerFailures']),'closedContexts':len(closed['contexts'])}
write_json(D/'evidence-counts.json',stats)
write_json(D/'download-manifest.json',{'originalDownloads':downloads,'aliases':alias_records})

def figure(file,label):
 return '<figure><a href="'+quote(file)+'"><img loading="lazy" src="'+quote(file)+'" alt="'+html.escape(label)+'"></a><figcaption>'+html.escape(label)+'</figcaption></figure>'
sections=[
 ('A14 — the existing provenance entry',
  'The original disclosure moves from696.78px to194.80px into the1024 editor body. It starts closed; recipe fields and full native data remain available.',
  [('A13-1024x768-original-editor.png','A13 · original editor'),('A14-final-1024x768-editor.png','A14 · final editor')],
  [('A14-final-operations.json','Five-size actual form operations'),('A14-native-fresh-roundtrip.json','Fresh native restore'),('A14-final-backup.json','Complete native backup')]),
 ('P9 — scan students, then open a complete note',
  'At1024, the original complete row was1210.25px tall. The final row is176.50px closed and439px expanded, with the entire original note retained.',
  [('P8-original-three-notes-scan-1024.png','P8 · same three full notes'),('P9-final-three-notes-scan-1024.png','P9 · same three full notes')],
  [('P9-final-roster-verification.json','Five-size closed/open geometry'),('P9-final-selection-and-data.json','Search, filters, keyboard and full text'),('P9-final-native-roundtrip.json','Fresh native restore')]),
 ('G9 — a coherent lending desk',
  'DirectionA joins a deliberate borrower entry with paper, green rules and brass equipment marks. The G8 loan logic is retained. A complete actual partial-return → reloan → historical-note edit sequence passed.',
  [('G8-empty-first-look.png','G8 · original empty entry'),('G9-alternative-a-empty-1440.png','G9 · selected composition'),
   ('G8-populated-original-1440.png','G8 · original populated view'),('G9-alternative-a-populated-1440.png','G9 · selected populated view')],
  [('G9-visual-decision.json','Two-direction decision'),('G9-historical-full-preservation.json','Historical relationship preservation'),('G9-native-fresh-roundtrip.json','Fresh native restore')])
]
parts=['<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>A14 · P9 · G9 — frozen builder handoff</title><style>body{margin:0;background:#f5f2ea;color:#26372e;font:16px/1.65 system-ui,sans-serif}main{max-width:1220px;margin:auto;padding:32px 24px 80px}h1,h2{line-height:1.2}h1{font-family:Georgia,serif;font-size:clamp(32px,5vw,56px);margin:0 0 18px}h2{font-family:Georgia,serif;font-size:30px;margin:0 0 14px}p{max-width:85ch}a{color:#20503a;text-underline-offset:3px}nav,.links{display:flex;flex-wrap:wrap;gap:12px 22px}header{border-bottom:2px solid #64735f;padding-bottom:26px}section{padding:32px 0;border-bottom:1px solid #c9cbbf}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,450px),1fr));gap:20px}figure{margin:0}figure img{width:100%;height:auto;display:block;border:1px solid #c6c9bb}figcaption{font-size:14px;padding:8px 0}.facts{font-variant-numeric:tabular-nums;color:#52604f}.links{margin:18px 0}.small{font-size:14px}code{overflow-wrap:anywhere}</style><main><header><p class="facts">POST-SEAL BUILDER · FROZEN '+html.escape(frozen['frozenAt'])+'</p><h1>A14 · P9 · G9</h1><p>Three concrete refinements, complete native data continuity, and the original evidence for every choice. The independent review remains sealed.</p><nav><a href="builder-result.md">Full report</a><a href="frozen-candidates.json">Frozen candidates</a><a href="publication-manifest.json">All evidence</a><a href="release-manifest.json">Release paths</a><a href="../ordinary-cold-24/index.html">Sealed review</a></nav><p class="facts">'+str(stats['originalScreenshots'])+' original screenshots · '+str(stats['actualNativeDownloads'])+' actual downloads · '+str(events)+' passive events · '+str(len(fonts))+' font snapshots</p></header>']
for title,desc,figs,links in sections:
 parts.append('<section><h2>'+html.escape(title)+'</h2><p>'+html.escape(desc)+'</p><div class="grid">')
 parts.extend(figure(*f) for f in figs)
 parts.append('</div><div class="links">')
 parts.extend('<a href="'+quote(p)+'">'+html.escape(label)+'</a>' for p,label in links)
 parts.append('</div></section>')
parts.append('<section><h2>Original records and cleanup</h2><div class="links"><a href="font-coverage-ledger.json">Every original font measurement</a><a href="failed-probes.json">Failed probes and corrections</a><a href="raw/operations.jsonl">Original operation trace</a><a href="raw/passive-events.jsonl">Passive events</a><a href="download-manifest.json">Native downloads</a><a href="source-changes.json">Source changes</a><a href="cleanup.json">16 contexts closed</a></div><p class="small">Each font snapshot includes HTML and every HTMLElement. Original native control appearance is retained. Chromium reports native SELECT line height as normal after a doubled numeric request; full original/requested/actual values and geometry are published.</p></section></main></html>')
(D/'index.html').write_text(''.join(parts))

owned=['docs/studies/current-input/new-product/refinement-14/','docs/studies/plain-brief-pottery/refinement-9/','docs/studies/plain-brief-gear/refinement-9/','docs/reviews/v08/ordinary-cold-24-followup/','evidence/v08/ordinary-cold-24-followup/']
release={'frozenAt':frozen['frozenAt'],'candidateSourceFrozen':True,'ownedRoots':owned,'sourceChanges':source_changes,'sourceFiles':[rel(p) for c in frozen['candidates'] for p in sorted((ROOT/c['source']).rglob('*')) if p.is_file()],'gitIndexOrCommitTouched':False,'phase1Review':'docs/reviews/v08/ordinary-cold-24/','phase1ReviewModified':False}
write_json(D/'release-manifest.json',release)

entries=[]
for p in sorted(D.rglob('*')):
 if p.is_file() and p.name!='publication-manifest.json':
  local=p.relative_to(D).as_posix()
  original=rel(E/p.relative_to(raw)) if p.is_relative_to(raw) else rel(p)
  entries.append({'published':local,'original':original,'bytes':p.stat().st_size})
manifest={'createdAt':datetime.now(timezone.utc).isoformat(),'sourceFrozenAt':frozen['frozenAt'],'counts':stats,'files':entries,'manifestSelfExcluded':True,'privateBrowserDataIncluded':False,'completeOriginalEvidenceRoot':rel(E),'originalDownloads':downloads,'aliases':alias_records}
write_json(D/'publication-manifest.json',manifest)
result={'frozenAt':frozen['frozenAt'],'counts':stats,'publishedFiles':len(entries)+2,'sourceFiles':len(release['sourceFiles']),'report':rel(D/'builder-result.md'),'index':rel(D/'index.html'),'releaseManifest':rel(D/'release-manifest.json'),'publicationManifest':rel(D/'publication-manifest.json'),'workerExitCode':tools['worker']['exitCode']}
write_json(D/'finalization-result.json',result)
manifest['files'].append({'published':'finalization-result.json','original':rel(D/'finalization-result.json'),'bytes':(D/'finalization-result.json').stat().st_size})
write_json(D/'publication-manifest.json',manifest)
print(json.dumps(result,ensure_ascii=False))
