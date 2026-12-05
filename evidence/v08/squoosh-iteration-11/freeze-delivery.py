from pathlib import Path
import json, datetime, re
ROOT=Path('/home/nvidia/ping/productive-ui')
I11=ROOT/'docs/studies/squoosh/v08/iteration-11'
R3=ROOT/'docs/studies/editable-diagram/refinement-3'
SE=ROOT/'evidence/v08/squoosh-iteration-11'
DE=ROOT/'evidence/v08/editable-diagram-refinement-3'
D=ROOT/'docs/reviews/v08/mature-and-diagram-cold-15'
bad='prototypes/short-sticky-header/results.json'
good='prototypes/short-sticky-header/after-390x480-results.json'
for file in [I11/'README.md',SE/'write-delivery-docs.py']:
    file.write_text(file.read_text().replace(bad,good))
count=0;missing=[]
for directory in [I11,R3]:
    for file in directory.glob('*.md'):
        for href in re.findall(r'\]\(([^)]+)\)',file.read_text()):
            if href.startswith(('http:','https:','#')):continue
            count+=1
            if not (file.parent/href.split('#')[0]).resolve().exists():
                missing.append({'file':str(file.relative_to(ROOT)),'href':href})
assert not missing,missing
check={
 'local_markdown_links':count,'missing':missing,
 'first_attempt':{'missing_link':bad,'correction':good},
 'worker_cleanup':[
   {'id':'a710ef1bb5784c1982fb9bcde09edd88','status':'timed_out','exit_code':-9,'fully_drained_cursor':441781},
   {'id':'faac07a811fe48fc966e76dc30f70cfd','status':'failed','exit_code':1,'fully_drained_cursor':43967}
 ],
 'final_browser_check':'Self-contained final-check.py explicitly closed its browser; process completed exit 0.',
 'live_captured_workers':0,
 'last_link_probe_note':'A placeholder process-list expression printed an empty array; it is not used as browser-cleanup evidence.',
 'scope':'Delivery file check only. Repo-wide gate belongs to parent.'
}
(SE/'delivery-files.json').write_text(json.dumps(check,indent=2)+'\n')
freeze=datetime.datetime.now(datetime.timezone.utc).isoformat()
ready={
 'status':'frozen and ready for independent review','freeze_time_utc':freeze,
 'review':'docs/reviews/v08/mature-and-diagram-cold-15',
 'squoosh':{'path':'docs/studies/squoosh/v08/iteration-11','preview':'http://127.0.0.1:5944/','source_patch':'docs/studies/squoosh/v08/iteration-11/source.patch','evidence':'evidence/v08/squoosh-iteration-11'},
 'diagram':{'path':'docs/studies/editable-diagram/refinement-3','preview':'http://127.0.0.1:5840/studies/editable-diagram/refinement-3/output/','source_patch':'docs/studies/editable-diagram/refinement-3/source.patch','evidence':'evidence/v08/editable-diagram-refinement-3'},
 'phase1':{'freeze_time_utc':'2026-12-05T04:41:48Z','squoosh_iteration10':94,'diagram_refinement2':96,'changed':False},
 'phase2_judgments_changed':False,'new_candidate_scores':None,
 'server':json.loads((SE/'server-handoff.json').read_text()),
 'live_captured_workers':0,
 'checks':'evidence/v08/squoosh-iteration-11/delivery-files.json',
 'parent_action':'Run repo-wide gate, publish candidate paths and commission a new independent review.'
}
for file in [I11/'ready.json',R3/'ready.json',D/'candidate-ready.json']:
    file.write_text(json.dumps(ready,indent=2)+'\n')
handoff=f"""# Candidate handoff — cold review 15

**Frozen and ready: {freeze}**

| Candidate | Preview | Source and evidence |
| --- | --- | --- |
| Squoosh iteration 11 | http://127.0.0.1:5944/ | docs/studies/squoosh/v08/iteration-11/ and evidence/v08/squoosh-iteration-11/ |
| Diagram refinement 3 | http://127.0.0.1:5840/studies/editable-diagram/refinement-3/output/ | docs/studies/editable-diagram/refinement-3/ and evidence/v08/editable-diagram-refinement-3/ |

Both candidate directories contain TASK, English/Traditional Chinese README, source.patch, provenance, verification and ready records. Squoosh includes six source overlays and a standalone build helper; the diagram includes its source and complete static output.

## Frozen judgments

Phase1 froze on 2026-12-05 at 04:41:48 UTC, before reading the Skill and generation records. Squoosh iteration10 stays **94/100**: I would use it; the operated scope falls short of world-class because of true text-enlargement clipping and Light Close visibility. Diagram refinement2 stays **96/100**: I would use it and judge the operated small-architecture explanation, README and native-maintenance scope world-class, with small repeated-node and editor-handoff costs.

The ten-criterion ledger and every non-full-score consequence, remedy and evidence remain in [criterion-ledger.json](criterion-ledger.json) and [first-verdict.md](first-verdict.md). Implementation of 11/3 does not alter those scores.

## Phase2 answers

**「是否願意卸載使用者列出的全部九個 skills，只安裝 Productive UI？」No.**

**Would I use Productive UI as my daily single UI/UX entry point? Yes.**

The official sources expose useful specialist capabilities in browser/platform guidance, Stitch-native work, Apple HIG, craft libraries and diagram publication. Productive UI supplies an effective integrated default workflow. These source-based judgments and the distinct original/refinement attribution are preserved in [final-review.md](final-review.md) and [official-source-comparison.md](official-source-comparison.md).

For an ordinary user without a design background, the original records support a strong usable first delivery. Reliable world-class output from an ordinary first request is not established by these records. There is direct evidence of useful autonomous adjacent Fit improvement and of preserving entered work; iteration10/refinement2 and these new 11/3 candidates were driven by explicit feedback.

## Candidate evidence

Squoosh: three mobile viewports at normal and absolute 2× text; actual format taps and decoded WebP/PNG downloads; 25/25 hit samples at required operated positions; desktop 900×600 WebP at 48,004 bytes; exact control/camera preservation across Edit; visible Light Close. Short sticky-header and desktop text prototypes remain in evidence. The raw records preserve fractional input-edge differences and pre-scroll visibility.

Diagram: actual SVG/native downloads; matched 680 px README display; true 2× mobile menu operation; keyboard focus and dismissal; official native rename, Google +80/−20 move, actual save, and fresh-context reopen of all 79 elements.

## Process and server handoff

No live captured worker remains. The timed-out worker was fully drained at cursor 441781; the delivery worker's logger collision ended at exit 1 and was fully drained at cursor 43967. The self-contained final browser check explicitly closed its browser and exited 0. The error and correction are retained.

Candidate server 5944 remains running as PID 3548834. Future requests write to ignored runtime/server-live.log. The completed evidence/server.log is preserved. Original 5934 and existing 5840 remain available. Repo-wide gate and publication are assigned to the parent.

[Candidate-ready record](candidate-ready.json)
"""
(D/'candidate-handoff.md').write_text(handoff)
print(json.dumps({'freeze_time_utc':freeze,'ready_files':[str(p.relative_to(ROOT)) for p in [I11/'ready.json',R3/'ready.json',D/'candidate-ready.json',D/'candidate-handoff.md']],'local_links_checked':count,'live_captured_workers':0,'server_pid':3548834}))
