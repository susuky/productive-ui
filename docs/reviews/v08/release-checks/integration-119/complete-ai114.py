"""Publish the measured114case without replacing earlier observations."""
from pathlib import Path
from datetime import datetime,timezone
import json,subprocess
A=Path('/home/nvidia/ping/ai-discoverability');R=Path('/home/nvidia/ping/productive-ui')
O=A/'examples/productive-ui/publication-114'
pages=json.loads((O/'public-pages.json').read_text());crawl=json.loads((O/'bounded-crawl.json').read_text())
assert pages['allPassed'] and pages['maintainedRoutes']==21
assert len(crawl['pages'])==12 and len(crawl['findings'])==0
assert crawl['coverage']['discovered_document_urls']==162 and len(crawl['coverage']['unvisited_urls'])==150
assert json.loads((O/'published-evidence-links.json').read_text())['allPassed']
commit=pages['sourceCommit']
ci=json.loads((R/'evidence/v08/skill-evolution-114/release-ci-final.json').read_text())
(O/'site-ci.json').write_text(json.dumps(ci,indent=2)+'\n')
script=(O/'observe-public.py').read_text()
old="O=A/'examples/productive-ui/publication-114';O.mkdir(parents=True,exist_ok=True)"
new="O=Path(sys.argv[2]) if len(sys.argv)>2 else A/'examples/productive-ui/publication-114';O.mkdir(parents=True,exist_ok=True)"
assert script.count(old)==1
(O/'observe-public.py').write_text(script.replace(old,new,1))
report=f"""# Productive UI — measured public release114

**All 21 maintained canonical routes and all 8 selected exact-version evidence URLs pass the public checks for [release {commit[:8]}](https://github.com/susuky/productive-ui/commit/{commit}).** The same 12-page crawl records 0 findings, 162 discovered document URLs and 150 unvisited URLs.

Public responses were observed at **{pages['observedAt']}**. The crawl was observed at **{crawl['observed_at_utc']}**. This case uses the packaged AI Discoverability parser and preserves the [previous observation](../publication-91/README.md).

## Matched observations

| Measure | Previous recorded release | This recorded release |
| --- | ---: | ---: |
| Maintained canonical routes checked |21|21|
| Matching canonical, title/description, initial server text and valid JSON-LD |21/21|21/21|
| Google/Bing indexing directives allow indexing |21/21|21/21|
| Current six-product matched views |428|436|
| Bounded crawl budget and fetched pages |12|12|
| Discovered document URLs |159|162|
| Unvisited document URLs |147|150|
| Findings in fetched scope |0|0|
| Selected exact-version public replay/report sources |8/8|8/8|

The two 8-source lists identify different release-specific reports. Their exact URLs remain in each observation. The crawl retains all fetched and unvisited URLs, so readers can inspect the actual coverage rather than infer a full-site crawl.

[All 21public responses](public-pages.json) · [Bounded JSON](bounded-crawl.json) · [Readable crawl](bounded-crawl.md) · [Exact source URLs](published-evidence-links.json) · [llms.txt response](llms.txt.observation.json) · [Release-marker scope](observation-scope.json)

## Published material readers and agents can follow

The gallery opens ten working interfaces. The canonical examples include Stillwork 44, bookshop 7 and MANRI 10. The case catalogue exposes 436 matched views, including actual Training Atlas104 and Kanso105 frontend changes.

The new source material includes the independently frozen Kanso 106 package judgment, its actual novice-intent experiment and the formal Skill 114 correction. The catalog now binds an installed version to the named framework and recognizes the observed Chinese community-repair intake request. The public report retains the original React Native 19 HTTP404, the matched CLI requests, the installed probes and the failed source-table extraction with its bounded correction.

The public case page carries its actual current report and 88.5 review text in initial server HTML. The comparison page carries the 436 total and the new package-review/correction links. Each release marker is checked on the surface where it is actually rendered.

[Live gallery](https://susuky.github.io/productive-ui/work/) · [Cases](https://susuky.github.io/productive-ui/cases/) · [Comparison](https://susuky.github.io/productive-ui/compare/) · [Frozen package review](https://github.com/susuky/productive-ui/blob/{commit}/docs/reviews/v08/kanso-cold-106/phase2.md) · [Catalog correction](https://github.com/susuky/productive-ui/blob/{commit}/docs/reviews/v08/skill-evolution-114/README.md)

All three Productive UI workflows succeeded for this exact commit: Check, Publish site and Publish install branch. Their observed workflow IDs and outcomes are retained in [site-ci.json](site-ci.json).

## Actual Google outcome

The fixed acceptance query is unquoted **productive-ui**, with `hl=en`, `gl=tw` and `pws=0`.

The last successful direct Google result-page observation remains **2026-12-06T17:18:50.019Z**: eight organic text entries, Behance first, and neither owned target in those eight entries. The later 18:55 attempt displayed unusual-traffic verification and no result list. These two original observations remain separate:

- [Ordered actual Google results](../publication-91/google-ui-observation.json)
- [Later verification-page observation](../publication-91/release/google-observation.json)

**The organic-position-one criterion remains unmet.** No new Google rank or AI-answer citation is assigned in this HTTP observation. The earlier [seven-URL IndexNow HTTP 200 receipt](../publication-91/release/indexnow-response.json) remains the recorded notification outcome; this case does not issue another notification.

## Reproduce

Use a new output directory for a fresh live observation:

```bash
python3 examples/productive-ui/publication-114/observe-public.py {commit} /tmp/productive-ui-public-observation
python3 skills/ai-discoverability/scripts/audit.py https://susuky.github.io/productive-ui/ --max-pages12 --output /tmp/productive-ui-crawl.json --markdown /tmp/productive-ui-crawl.md
```

Use `--max-pages 12` as two separate arguments; the recorded command uses that exact budget. The live site may advance to another release; the fixed version markers identify the input expected by this observer. The source URL observations use the exact recorded Git revision.
"""
report=report.replace('--max-pages12','--max-pages 12').replace("Use `--max-pages 12` as two separate arguments; the recorded command uses that exact budget. ","")
(O/'README.md').write_text(report)
en="The [Productive UI live case](examples/productive-ui/README.md) retains its baseline and every later observation. Its [latest public record](examples/productive-ui/publication-114/README.md) verifies 21 maintained canonical pages and 436 matched views, with 0 findings in the same 12-page bounded crawl (162 discovered URLs, 150 unvisited) and 8 readable exact-version replay/report sources. All three site workflows succeeded. The last successful direct Google page contains 8 organic entries with the target absent; the later attempt displays verification. The [previous public record and notification receipt](examples/productive-ui/publication-91/README.md) remain intact."
zh="[Productive UI 正式網站案例](examples/productive-ui/README.md)保留基線與每輪觀察。[最新公開紀錄](examples/productive-ui/publication-114/README.md)實測21條正式canonical路徑、436組產品對照；相同12頁範圍得到0項finding，發現162個文件網址、150個未訪問，8個精確版本replay／報告來源公開可讀，三項網站CI均成功。最近一次成功讀取的Google結果含8筆自然搜尋、目標未出現，後續查詢顯示驗證頁。[前一輪公開紀錄與通知回執](examples/productive-ui/publication-91/README.md)完整保留。"
for rel,prefix,text in [('README.md','The [Productive UI live case]',en),('README.zh-TW.md','[Productive UI 正式網站案例]',zh)]:
    p=A/rel;lines=p.read_text().splitlines();hits=[i for i,line in enumerate(lines) if line.startswith(prefix)];assert len(hits)==1
    lines[hits[0]]=text;p.write_text('\n'.join(lines)+'\n')
p=A/'examples/productive-ui/README.md';lines=p.read_text().splitlines();hits=[i for i,line in enumerate(lines) if line.startswith('**Latest observation:**')];assert len(hits)==1
lines[hits[0]]='**Latest observation:** [Release 114: 21 public routes, 436 matched views, 12-page crawl with 0 findings,162discovered documents and the original Google outcomes](publication-114/README.md). [Previous release91](publication-91/README.md) and [release70](publication-70/README.md) remain available.'
p.write_text('\n'.join(lines)+'\n')
print('AI114_REPORT_READY',commit,flush=True)
