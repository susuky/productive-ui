from pathlib import Path
import json
from datetime import datetime, timezone
ROOT=Path('/home/nvidia/ping/productive-ui')
D=ROOT/'docs/reviews/v08/release-checks/integration-91'
E=ROOT/'evidence/v08/release-checks/integration-91'
changes={}
def edit(rel, fn):
 p=ROOT/rel; before=p.read_text(); after=fn(before)
 if after==before: raise RuntimeError('No change: '+rel)
 p.write_text(after);changes[rel]={'before':before,'after':after}
def add_after(s, marker, text):
 assert s.count(marker)==1,(marker,s.count(marker))
 return s.replace(marker,marker+'\n\n'+text,1)
en='The latest [Kanso99](docs/reviews/v08/kanso-cold-99/phase2.md) and [Atlas100](docs/reviews/v08/atlas-cold-100/phase2.md) package reviews both choose Productive UI as their sole UI/UX skill and accept ordinary-brief world-class results and autonomous improvement. Each decision follows its own frozen UI review, nine official-source comparisons and recorded CLI operations. Their precise evidence scope and original deductions remain in the reports.'
zh='最新 [Kanso99](docs/reviews/v08/kanso-cold-99/phase2.md) 與 [Atlas100](docs/reviews/v08/atlas-cold-100/phase2.md) 在封存 UI 評分後，逐一閱讀九個官方專案並實際操作 CLI，兩位都願意只保留 productive-ui，並接受普通需求產出世界級介面與自主改善。各自的實證範圍與原始扣分完整保留。'
edit('README.md',lambda s:add_after(s,next(l for l in s.splitlines() if l.startswith('Latest sealed product judgments:')),en))
edit('README.zh-TW.md',lambda s:add_after(s,next(l for l in s.splitlines() if l.startswith('最新封存評分為')),zh))
def register(s):
 marker='The preceding [Kanso92 review]'
 assert marker in s
 s=s.replace(marker,'The latest [Kanso99 package review](kanso-cold-99/phase2.md) and [Atlas100 package review](atlas-cold-100/phase2.md) both accept sole-skill adoption, ordinary-brief world-class output and autonomous improvement. Each read all nine official alternatives after freezing its UI judgment and retained its actual CLI results. These are independent adoption judgments; their complete evidence scope is in each report.\n\n'+marker,1)
 return s.replace('Ordinary101 changes have their own records as completed.','[Ordinary101](ordinary-evolution-101/report.md) delivers Stillwork43, bookshop6 and MANRI9 with matched before/after evidence: a selected new Stillwork composition, reachable enlarged bookshop management and in-frame inquiry actions. [Canonical integration](release-checks/integration-91/README.md) retains metadata and passes complete native replay.')
edit('docs/reviews/v08/README.md',register)
def comparison(s):
 marker='<p>Kanso92 and Atlas87 accept Productive UI as the sole daily design workflow.'
 assert marker in s
 prefix='<p><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-99/phase2.md">Kanso99</a> and <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-100/phase2.md">Atlas100</a> both choose sole UI/UX-skill adoption and accept ordinary-brief world-class results and autonomous improvement after their frozen UI reviews, nine official-source comparisons and recorded CLI operations.</p>'
 return s.replace(marker,prefix+marker,1)
edit('docs/compare/index.html',comparison)
def book(s):
 marker='<section><h2>Inspect the complete work.</h2>'
 assert marker in s
 new='<p><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-101/report.md">Refinement6 and its complete matched evidence</a> place management and export inside the first frame at 320px with doubled text. Full reservation fields survive native editing, TXT delivery, fresh import and whole-browser offline use. The complete downloadable app passes its own local-file offline replay.</p>'
 return s.replace(marker,marker+new,1)
edit('docs/studies/plain-brief-bookshop/index.html',book)
def discover(s):
 s=s.replace('[Ordered direct observation](../../evidence/','[Ordered direct observation](https://github.com/susuky/productive-ui/blob/main/evidence/')
 s=s.replace('The maintained catalogue now contains **329 matched views**','At that checkpoint the maintained catalogue contained **329 matched views**')
 s=s.replace('Provider outcomes: the original Google inspections','At that earlier checkpoint, provider outcomes were: the original Google inspections')
 s=s.replace('The latest fixed Google query remains the retained challenge observation; no new rank is inferred.','That attempt retained a traffic challenge without observable results. The current successful result-page observation appears at the top of this document.')
 s=s.replace('## Google observation through the visible homepage search','## Earlier Google observation through the visible homepage search')
 return s
edit('docs/discoverability/README.md',discover)
def integrated(s):
 marker='## Shipping skill improvement'
 assert marker in s
 new="""## Current canonical release: Stillwork43, bookshop6 and MANRI9

[Ordinary101](../../ordinary-evolution-101/report.md) selects Stillwork's dark navigation, warm index and paper reading area from two rendered directions. At320px with doubled text, the bookshop management action starts at y103.406 and export ends at y261.406. MANRI's inquiry Save stays at y16 during a native middle edit, with complete original content retained.

The canonical routes now serve these completed implementations. Existing metadata stays intact. [Canonical patch](ordinary101-canonical.patch) and [integration record](../../../../../evidence/v08/release-checks/integration-91/ordinary101-canonical-integration.json) retain the precise source changes. The [complete current native replay](../../../../../evidence/v08/release-checks/integration-91/canonical101/replay-20261206T183123Z/RESULT.json) passes all three products: original fields, IDs, order and relationships; native middle editing and Undo/Redo; complete TXT/EML delivery; fresh native import; whole-browser offline restart. [Replay source](canonical/replay101.py).

The existing contrast gate then identified native placeholder text marginally below4.5 on Stillwork's warm surface. A [canonical CSS correction](canonical101-placeholder-contrast.patch) sets those hints to#6c6660 and updates the service-worker cache. The frozen reviewer input remains unchanged. The [first failing test log](../../../../../evidence/v08/release-checks/integration-91/npm-test-canonical101-first-attempt.log) is retained.

The [bookshop6 local app](../../../../studies/plain-brief-bookshop/packages/bookshop-refinement-6-offline.zip) contains all required local assets and preserves the full native fixture through local-file offline use. [Exact verification](../../../../../evidence/v08/release-checks/integration-91/bookshop6-portable/verification.json).

"""
 return s.replace(marker,new+marker,1)
edit('docs/reviews/v08/release-checks/integration-91/README.md',integrated)
(E/'public101-before-after.json').write_text(json.dumps({'observedAt':datetime.now(timezone.utc).isoformat(),'changes':changes},ensure_ascii=False,indent=2))
print('PUBLIC101_UPDATED',list(changes))
