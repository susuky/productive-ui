from pathlib import Path
import json,shutil
from PIL import Image
R=Path('/home/nvidia/ping/productive-ui')
p=R/'docs/cases/product-data.js'
raw=p.read_text().strip()
data=json.loads(raw.removeprefix('export const cases =').strip().removesuffix(';'))
E=R/'evidence/v08/release-checks/integration-86'
W=R/'.artifacts/release-integration-86/publication-before'
W.mkdir(parents=True,exist_ok=True)
assert not (W/'product-data.js').exists()
(W/'product-data.js').write_text(raw+'\n')
def pairs(product,iteration,items):
 out=[]
 for i,(before,after,label,note,br,ar) in enumerate(items,1):
  dest=R/f'docs/cases/products/{product}/v08/iteration-{iteration}';dest.mkdir(parents=True,exist_ok=True)
  a,b=R/before,R/after
  size=Image.open(a).size
  assert size==Image.open(b).size,(before,after)
  shutil.copy2(a,dest/f'{i:02d}-before.png');shutil.copy2(b,dest/f'{i:02d}-after.png')
  out.append({'id':f'{product}-evolution{iteration}-{i:02d}','label':label,'width':size[0],'height':size[1],
    'description':label,'beforeRevision':br,'afterRevision':ar,'note':note,'originalBefore':before,'originalAfter':after,
    'before':f'products/{product}/v08/iteration-{iteration}/{i:02d}-before.png','after':f'products/{product}/v08/iteration-{iteration}/{i:02d}-after.png'})
 return out
a=next(c for c in data if c['id']=='atlas')
a['views']=pairs('atlas',78,[
 ('evidence/v08/atlas-evolution-78/composition-before-1440-viewport.png','evidence/v08/atlas-evolution-78/composition-b-1440-viewport.png','Daily records · 1440 × 960','Same complete native input. The finished workout becomes a compact work area, with recorded food and daily entries retained.','Integrated Atlas67','Atlas78 selected B'),
 ('evidence/v08/atlas-evolution-78/composition-before-390-viewport.png','evidence/v08/atlas-evolution-78/composition-b-390-viewport.png','Daily records · 390 × 844','Same complete native input at ordinary phone text. The selected composition makes the completed workout and four daily records readable together.','Integrated Atlas67','Atlas78 selected B')
])+a['views']
a.update(report='products/atlas/v08/iteration-78/README.md',afterCommit='Actual frontend integrated; typecheck, 99 affected tests and build pass',
 changes=['Make completed workouts compact and keep the actual daily records visible.','Retain complete native dates, RPE values and long notes with enlarged text.','Preserve original food versions when only note, date or status changes.'],
 checks=['Actual integrated source: typecheck and production build pass; 99 affected tests pass.','Builder replay completes33/33 actions and complete16-record/24-relationship comparisons.','Fresh cold82:95/100, daily adoption Yes and world-class Yes under its frozen rubric;12 original records and all substantive fields retained.'],
 iteration='Compact finished workouts, intact native controls and exact food-record semantics.',
 review='Independent cold82 operated actual integrated78:95/100; daily adoption Yes; world-class Yes. Its three deductions concern enlarged short-screen header density, a floating nutrition coach and technical restore copy.',
 defaultViews={'desktop':'atlas-evolution78-01','phone':'atlas-evolution78-02'})
a['evidence']=[{'label':'Atlas78 implementation and complete native ledger','href':'../reviews/v08/atlas-evolution-78/README.md'},{'label':'Fresh cold82 sealed UI verdict','href':'../reviews/v08/atlas-cold-82/ui-verdict.frozen.md'},{'label':'Actual source integration and tests','href':'../reviews/v08/release-checks/integration-80/integrate-atlas78.py'}]+a['evidence']
k=next(c for c in data if c['id']=='kanso')
k['views']=pairs('kanso',77,[
 ('evidence/v08/kanso-evolution-77/before-first-use.png','evidence/v08/kanso-evolution-77/final-empty-desktop.png','First use · 1440 × 1000','Matched empty workspaces in the prior and candidate builds. The first-use work area keeps creating a note as the primary action.','Integrated Kanso68','Kanso77 build8'),
 ('evidence/v08/kanso-evolution-77/composition-b-desktop.png','evidence/v08/kanso-evolution-77/composition-a-desktop.png','Two real compositions · 1440 × 1000','Alternative B to selected A, using the same complete four-note input and query. Writing viewport height increases592→952px. This pair compares actual design alternatives.','Kanso77 alternative B','Kanso77 selected A'),
 ('evidence/v08/kanso-evolution-77/composition-b-phone.png','evidence/v08/kanso-evolution-77/composition-a-phone.png','Two real compositions · 390 × 844','Same note, complete body and search query. Selected A preserves733px of writing viewport; the alternative tray leaves433px.','Kanso77 alternative B','Kanso77 selected A')
])+k['views']
k.update(report='products/kanso/v08/iteration-77/README.md',afterCommit='Actual eleven-path frontend integrated; concurrent course/mobile work preserved; build and typecheck pass',
 changes=['Keep search context beside the selected note and quieter notebook selection.','Use the existing header for confirmed save state, tags and note actions.','Retain native editing, versions, links and offline continuation through complete transfer.'],
 checks=['Actual eleven-path frontend integration builds and typechecks; concurrent course and mobile changes remain included.','Builder native comparison preserves4 complete notes,3 notebooks,12 versions,1 relationship and21 ZIP entries.','Fresh cold83 preserves7 complete notes/13902 final characters through offline browser restart and fresh native transfer; its frozen UI score is89/100.'],
 iteration='Persistent retrieval context and complete native continuity.',
 review='Independent cold83 operated actual integrated77:89/100; daily adoption Yes; world-class No under its frozen90-point threshold. Deductions include mobile overview height, missing active identity mid-note, excerpt boundaries and enlarged search clipping.',
 defaultViews={'desktop':'kanso-evolution77-01','phone':'kanso-evolution77-03'})
k['capture']='The first pair compares matched empty workspaces. The next two compare actual A/B compositions with the same complete native notes and query. Earlier pairs retain their own versions and capture conditions.'
k['evidence']=[{'label':'Kanso77 implementation, alternatives and complete native ledger','href':'../reviews/v08/kanso-evolution-77/README.md'},{'label':'Fresh cold83 sealed UI verdict','href':'../reviews/v08/kanso-cold-83/phase1-frozen-verdict.md'},{'label':'Actual integration preserving concurrent work','href':'../reviews/v08/release-checks/integration-86/kanso77-actual-integration.patch'}]+k['evidence']
p.write_text('export const cases = '+json.dumps(data,ensure_ascii=False,indent=2)+';\n')
for product,it,body in [
 ('atlas',78,'''# Training Atlas78 — actual integrated source

The source is integrated and passes typecheck,99 affected tests and its production build. [Fresh cold82](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-82/ui-verdict.frozen.md) sealed95/100 after operating its own complete original data. It accepts daily use and its world-class threshold; the three remaining deductions stay attached to this exact input.

The two displayed pairs use the same complete native input at1440×960 and390×844. [Implementation, alternatives, all original attempts and the full field ledger](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-evolution-78/README.md) retain the exact source and replay.

This case records integrated78. Later implementation and deployment receipts receive their own version. The earlier67 deployment receipt remains linked in the case archive.
'''),
 ('kanso',77,'''# Kanso77 — actual integrated source

Eleven frontend paths are integrated, preserving concurrent course and mobile changes in the actual project. Typecheck and production build pass. [Fresh cold83](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-83/phase1-frozen-verdict.md) sealed89/100, daily adoption Yes, world-class No. It retains all7 notes and13902 final characters through complete native transfer and a whole-browser offline restart.

The first pair compares empty prior/candidate workspaces. The next two compare actual alternatives with the same full notes and query. Selected A retains952px desktop /733px phone writing viewport; B leaves592px /433px. [Decision and original measurements](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-evolution-77/composition-decision.md).

[Complete implementation and native ledger](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-evolution-77/README.md) · [Actual three-way integration patch](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-86/kanso77-actual-integration.patch).

This case records integrated77. Its observed mobile identity, overview density, excerpt and search deductions drive a separately versioned continuation. The earlier68 deployment remains in the archive.
''')]:
 (R/f'docs/cases/products/{product}/v08/iteration-{it}/README.md').write_text(body)
count=sum(len(c['views']) for c in data)
(E/'case-update.json').write_text(json.dumps({'cases':len(data),'views':count,'added':5,'historicalPairsRetained':True},indent=2)+'\n')
print(json.dumps({'cases':len(data),'views':count,'added':5}))
