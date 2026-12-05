from pathlib import Path
from datetime import datetime, timezone
import json, shutil
from bs4 import BeautifulSoup
repo=Path('/home/nvidia/ping/productive-ui')
raw=repo/'evidence/v08/release-integration-23'
snapshot=raw/'register-before'
snapshot.mkdir(exist_ok=True)
for rel in ['docs/reviews/v08/README.md','docs/evidence/index.html','docs/cases/product-data.js','docs/cases/index.html']:
    out=snapshot/Path(rel).name
    if rel.endswith('index.html'): out=snapshot/(Path(rel).parent.name+'-index.html')
    assert not out.exists(),out
    shutil.copy2(repo/rel,out)
latest="""## Latest frozen observations: ordinary 23; daily 22; mature/photo 20

| Product and version operated | Score | Adoption | World-class in the operated task |
|---|---:|---|---|
| [Coffee notes refinement 12](ordinary-cold-23/phase1-verdict.md) | 96/100 | Yes | Yes |
| [Pottery refinement 7](ordinary-cold-23/phase1-verdict.md) | 95/100 | Yes | Yes |
| [Equipment lending refinement 6](ordinary-cold-23/phase1-verdict.md) | 94/100 | Yes | Yes |
| [Homepage / Stillwork 24](ordinary-cold-23/phase1-verdict.md) | 84/100 | Yes for notes; No for the integrated workspace | No |
| [Training Atlas 22](daily-cold-22/verdict.md) | 84/100 | Yes; short-screen program editing needs repair | No |
| [Kanso 21](daily-cold-22/verdict.md) | 86/100 | Yes for writing; first-stroke canvas repair required | No |
| [Squoosh 13](mature-photo-cold-20/first-verdict.md) | 100/100 | Yes | Yes |
| [Architecture diagram refinement 4](mature-photo-cold-20/first-verdict.md) | 100/100 | Yes | Yes |
| [Photography refinement 1](mature-photo-cold-20/first-verdict.md) | 100/100 | Yes | Yes |

The ordinary reviewer sealed its result at 2026-12-05T15:10:30Z before reading product source or previous reviews. Coffee, pottery and equipment met its own adoption and world-class rules. All three retained its full original content and IDs through actual downloads and empty-context imports. Stillwork recovered new and existing drafts after reload and retained its notes through a real backup. Its integrated-workspace judgment remains No: the notes backup omits inbox replies and state, search is absent, and document framing uses unnecessary space. Its 153 screenshots, ten actual downloads, original criterion ledger, failed probes and controlled reopen corrections remain public.

[Atlas 23 and Kanso 22](daily-cold-22-followup/handoff.md) are now deployed from merged production sources. Atlas restores a 289 px usable enlarged lesson form from the former 64 px form viewport, pairs related overview information, retains editable custom layouts and names its CSV format before download. Kanso preserves the first rectangle on a fresh blank board, imports actual .excalidraw files into editable canvases and returns working height to the drawing area. Existing API processes, data mounts and concurrent application features remain in place. A new independent reviewer is operating the exact deployed frontend builds with its own input; no later score is assigned here.

The [native ordinary-request product](../../studies/plain-brief-native/) is frozen at a3fa2a8bf3a135096426839f6047ebd6ad3c5177. It includes downloadable Xcode source, the actual Simulator app, 162 original native screenshots and all [13 original run archives](https://github.com/susuky/productive-ui/releases/tag/native-first-20-evidence). Original failures, successful normal and AX5 keyboard runs, and source exposure are preserved. A fresh reviewer is operating the unchanged app with its own input. The [Figma and portable design-system study](../../studies/figma-handoff/) is also public. The [package assessment 20](mature-photo-cold-20/phase2-skill-replacement.md) retains its original five-of-nine adoption result until a fresh package assessment is sealed.

Every earlier delivery, score, failed probe and correction remains below.

"""
p=repo/'docs/reviews/v08/README.md'
s=p.read_text()
old='## Latest frozen observations: ordinary and daily 22; mature/photo 20'
assert s.count(old)==1
s=s.replace(old,latest+'## Historical frozen observations: ordinary and daily 22; mature/photo 20',1)
p.write_text(s)
p=repo/'docs/evidence/index.html'
soup=BeautifulSoup(p.read_text(),'html.parser')
sec=next(s for s in soup.select('main section') if s.h2 and s.h2.get_text()=='See what independent reviewers said.')
table=sec.select_one('tbody')
rows=[
('Coffee notes refinement 12',96,'Yes','Yes','ordinary-cold-23/phase1-verdict.md'),
('Pottery refinement 7',95,'Yes','Yes','ordinary-cold-23/phase1-verdict.md'),
('Equipment lending refinement 6',94,'Yes','Yes','ordinary-cold-23/phase1-verdict.md'),
('Homepage / Stillwork 24',84,'Yes for notes; No for the integrated workspace','No','ordinary-cold-23/phase1-verdict.md'),
('Training Atlas 22',84,'Yes; short-screen program editing needs repair','No','daily-cold-22/verdict.md'),
('Kanso 21',86,'Yes for writing; first-stroke canvas repair required','No','daily-cold-22/verdict.md'),
('Squoosh 13',100,'Yes','Yes','mature-photo-cold-20/first-verdict.md'),
('Architecture diagram refinement 4',100,'Yes','Yes','mature-photo-cold-20/first-verdict.md'),
('Photography refinement 1',100,'Yes','Yes','mature-photo-cold-20/first-verdict.md')]
table.clear()
for name,score,adopt,world,path in rows:
    tr=soup.new_tag('tr')
    td=soup.new_tag('td'); a=soup.new_tag('a',href='https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/'+path);a.string=name;td.append(a);tr.append(td)
    for value in [str(score)+'/100',adopt,world]:
        td=soup.new_tag('td');td.string=value;tr.append(td)
    table.append(tr)
ps=sec.find_all('p',recursive=False)
assert len(ps)==4,len(ps)
texts=[
'Fresh reviewers enter their own work before reading source or prior scores. These are frozen observations from ordinary review 23, daily review 22 and mature/photo review 20. Each score belongs to the version actually operated.',
'Coffee, pottery and equipment met the ordinary reviewer’s declared world-class rule. Its complete content and IDs survived actual downloads and fresh imports. Stillwork retained note drafts and portable notes; its integrated-workspace judgment remains No because inbox work is absent from that backup. Original inputs, 153 screenshots, ten actual downloads and corrections remain public.',
'Atlas 23 and Kanso 22 are deployed and undergoing a new independent review. Atlas gives its short enlarged lesson form 289 px of usable height and improves the overview composition. Kanso preserves the first drawing on a new blank board, imports editable .excalidraw scenes and restores working canvas height. The prior 84 and 86 scores above remain attached to the earlier builds.'
]
for target,text in zip(ps[:3],texts): target.clear();target.string=text
ps[3].clear()
ps[3].append(BeautifulSoup('Read the <a href="../reviews/v08/daily-cold-22-followup/handoff.md">actual source, matched comparisons and readback</a>. The <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/mature-photo-cold-20/phase2-skill-replacement.md">package assessment 20</a> retains its five-of-nine specialist-workflow adoption result. The <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/README.md">complete review register</a> preserves every prior version and correction.','html.parser'))
handoff=next(s for s in soup.select('main section') if s.h2 and s.h2.get_text()=='Follow a real design handoff.')
nativep=soup.new_tag('p')
nativep.append(BeautifulSoup('The <a href="../studies/plain-brief-native/">native iPhone study</a> includes an actual downloadable app and Xcode project, normal and AX5 keyboard evidence, 162 original screenshots and all 13 unmodified native run archives. A fresh independent reviewer is operating the frozen delivery.','html.parser'))
handoff.append(nativep)
p.write_text(str(soup))
p=repo/'docs/cases/product-data.js'
cases=json.loads(p.read_text().split('export const cases = ',1)[1].rstrip().rstrip(';'))
assets=repo/'docs/assets/daily-23-22';assets.mkdir(exist_ok=True)
for app,prev,current in [('atlas',22,23),('kanso',21,22)]:
    c=next(x for x in cases if x['id']==app)
    added=[]
    for size in ['1440x900','1024x768','390x640','320x568','390x420']:
        w,h=map(int,size.split('x'))
        part='overview' if app=='atlas' else 'canvas'
        before=f'evidence/v08/daily-cold-22-followup/{app}/'+(f'03-before-home-{size}.png' if app=='atlas' else f'03-before-board-normal-{size}.png')
        after=f'evidence/v08/daily-cold-22-followup/{app}/'+(f'09-after-home-{size}.png' if app=='atlas' else f'23-after-board-normal-{size}.png')
        dests=[]
        for label,src in [('before',before),('after',after)]:
            dst=assets/f'{app}-{part}-{label}-{size}.png'
            shutil.copy2(repo/src,dst);dests.append('../assets/daily-23-22/'+dst.name)
        added.append({'id':f'{part}-{current}-{size}','label':f'{part.title()} · {w} × {h} · {current}','width':w,'height':h,'description':'Related daily information shares a deliberate composition.' if app=='atlas' else 'Drawing tools preserve the native scene and leave working room for the canvas.','before':dests[0],'after':dests[1],'beforeRevision':f'Iteration {prev} · frozen build','afterRevision':f'Iteration {current} · candidate source deployed after contextual merge','note':'Same authored synthetic records, viewport, normal text and starting scroll. Original source snapshots, native downloads and all enlarged-text actions are in the linked implementation report.'})
    c['views']=added+c['views']
    c['defaultViews']={'desktop':added[0]['id'],'phone':added[3]['id']}
    c['report']='../reviews/v08/daily-cold-22-followup/handoff.md'
    c['afterCommit']=f'v0.8 iterations 1–{current}; merged production frontend and frozen comparison builds'
    c['iteration']=f'Iteration {current} improves daily working space and preserves the existing data and service.'
    c['review']=f'Independent daily review 22 scored the prior iteration {prev} '+('84' if app=='atlas' else '86')+'/100. Its original verdict remains public. A fresh reviewer is operating the exact merged and deployed frontend for this iteration; that result is pending.'
    c['evidence']=[{'label':'Current implementation, actual input and native readback','href':'../reviews/v08/daily-cold-22-followup/handoff.md'},{'label':'Current merged production frontend','href':f'products/{app}/v08/iteration-{current}/merged-build.json'},{'label':'Current deployment receipt','href':f'products/{app}/v08/iteration-{current}/deployment.json'}]+c['evidence']
    if app=='atlas':
        c['changes']=['The enlarged lesson heading scrolls with the form; usable form height grows from 64 to 289 px at 390 × 420.','Sleep and recovery information share paired columns while retaining custom order, widths and reset.','The existing export action names its Strength Level CSV format before download.']+c['changes']
        c['checks']=['Actual 67.5 kg × 6 lesson entry, Save new version and fresh login preserve original prescriptions.','The complete authored session title, three paragraphs, duration and both sets survive offline work and a fresh visible login.','The actual CSV retains all 64 original rows; paired-card drag, width changes, Save/reload and reset preserve all 14 blocks.']+c['checks']
    else:
        c['changes']=['The first unprimed rectangle on a fresh blank board retains its intended 270 × 150 geometry.','An actual .excalidraw file imports as an editable canvas with original object IDs, geometry and bindings.','Collapsing the palette retains the selected hand tool; panning and Undo preserve native objects.','At 1024 × 768 with doubled text, working canvas height grows from 319.91 to 497.91 px.']+c['changes']
        c['checks']=['Fresh direct-first drawing is exercised with both paced and ordinary real pointer input.','Five-object native scene import retains original text and bindings; native movement and Undo preserve meaningful geometry.','At 390 × 420 with doubled text, native zoom and pan expose both complete text objects and preserve the native download.']+c['checks']
p.write_text('export const cases = '+json.dumps(cases,ensure_ascii=False,indent=2)+';\n')
(raw/'public-register-update.json').write_text(json.dumps({'createdAt':datetime.now(timezone.utc).isoformat(),'ordinaryReview':'ordinary-cold-23','dailyLastReview':'daily-cold-22','dailyDeployedCandidates':{'atlas':23,'kanso':22},'matchedPairImages':20,'originalScoresRetained':True},indent=2)+'\n')
print('REGISTER23_UPDATED',len(rows),'review rows; 10 paired views')
