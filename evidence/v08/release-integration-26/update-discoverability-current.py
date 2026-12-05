from pathlib import Path
from datetime import datetime, timezone
import json
repo=Path('/home/nvidia/ping/productive-ui')
raw=repo/'evidence/v08/release-integration-26'
path=repo/'docs/discoverability/README.md'
before=path.read_text()
(raw/'before-discoverability-README.md').write_text(before)
start=before.index('## Current public release\n')
end=before.index('## Earlier public checkpoints\n')
old_current=before[start+len('## Current public release\n'):end].strip()
current="""## Current public release

Published release **98576a6** serves **18 canonical routes** and **189 matched case views**. The canonical coffee app opens refinement 14, and the ordinary-product page links pottery 9 and gear 9. Training Atlas 24 and Kanso 23 are deployed in the user's actual frontends. The latest independent scores remain in the [review register](../reviews/v08/README.md); a repaired candidate receives a new score after its independent review.

The [current public response record](published/release-98576.json) verifies HTTP 200, matching canonical and Open Graph URLs, descriptions and parsed JSON-LD on all eighteen maintained pages. The revision's [Check](https://github.com/susuky/productive-ui/actions/runs/47551977763), [install branch publication](https://github.com/susuky/productive-ui/actions/runs/47551977811) and [Pages publication](https://github.com/susuky/productive-ui/actions/runs/47551977844) all passed. The [install branch observation](../../evidence/v08/release-integration-25/install-branch-current.json) records no difference in the shipped skill files.

The previous release's CI exposed a real search-placeholder contrast defect. [Home 27](../reviews/v08/release-checks/home-27/README.md) records its repair from 4.165:1 to 6.076:1, the original failure, the normal menu-entry correction in the existing formatting test, and the unchanged acceptance assertions. The original 9ac805 public observation remains in [its dated record](published/release-9ac805.json).

Static case publication now preserves the full-size image's relative URL. The [actual before/after audit](https://github.com/susuky/ai-discoverability/tree/ef40964dbd280677360c316c21675844ea577ec8/examples/productive-ui/publication-24) records a public link pointing to localhost falling from one to zero. That same case retains the eighteen-page live audit and sixteen passing tests.

The four canonical pages changed by 98576a6 received [HTTP 200 from IndexNow](published/indexnow-response-98576.json) at **2026-12-05 18:16:44 UTC**. [Exact submitted URLs](published/indexnow-dispatch-98576.json) · [Executed workflow](https://github.com/susuky/productive-ui/actions/runs/47552658883).

The latest [actual unquoted Google query](published/google-ui-followup-20261205-25.json), at **2026-12-05 18:00:26 UTC**, returned Google's traffic-verification page. Its organic rank is unobserved and the first-organic-result acceptance criterion remains unmet. The original successful eight-result inspections below retain their original result order.

"""
updated=before[:start]+current+'## Earlier public checkpoints\n\n### Release 668ee86\n\n'+old_current+'\n\n### Earlier route and app checkpoints\n'+before[end+len('## Earlier public checkpoints\n'):]
replacements={
'Observed and implemented on 5 December 2026 (Asia/Taipei).':'Implementation began on 5 December 2026 (Asia/Taipei). Each public response, search attempt and provider receipt retains its observation timestamp.',
'The latest completed full public HTTP audit is release **9747e96**:':'The **9747e96** checkpoint completed a full public HTTP audit:',
'The latest actual Google attempt repeated the unquoted productive-ui query with hl=en, gl=tw and pws=0 at **2026-12-05 09:40:03 Asia/Taipei**.':'At the 9747e96 checkpoint, an actual Google attempt repeated the unquoted productive-ui query with hl=en, gl=tw and pws=0 at **2026-12-05 09:40:03 Asia/Taipei**.',
'1. Completed: public source, Pages deployment, fourteen live canonical responses, social metadata and the lightweight install branch. The latest full audit and subsequent three-page observation are linked above.':'1. Completed: public source, Pages deployment, eighteen live canonical responses, social metadata and the lightweight install branch. The current public response record and all three successful workflows are linked above.',
'Provider outcomes remain recorded individually: Google target absent in the inspected results; Search Console sign-in canceled before account actions; AI citations unobserved.':'Provider outcomes: the original Google inspections found no owned result in their eight standard organic entries; the latest Google browser attempt returned a traffic challenge; Search Console sign-in was canceled before account actions; AI citations remain unobserved.',
'contains the reusable SEO/GEO/LLMO skill, a standard-library HTTP audit, fourteen passing tests, a fresh-context implementation experiment and this live Productive UI case.':'contains the reusable SEO/GEO/LLMO skill, a standard-library HTTP audit, sixteen passing tests, a fresh-context implementation experiment and the measured live Productive UI case. [Current repository CI](https://github.com/susuky/ai-discoverability/actions/runs/47552010045) also passed the original fixture benchmark.',
}
for old,new in replacements.items():
    assert updated.count(old)==1,(old,updated.count(old))
    updated=updated.replace(old,new,1)
path.write_text(updated)
record={'observedAt':datetime.now(timezone.utc).isoformat(),'path':str(path.relative_to(repo)),'previousCurrentRelease':'668ee86','currentPublicRelease':'98576a6694aebaa46a7a58716b0e23203bb7de8c','currentCanonicalRoutes':18,'currentMatchedViews':189,'historicalRecordsPreserved':True,'googleFirstOrganicCriterionMet':False}
(raw/'discoverability-current-update.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(record,ensure_ascii=False))
