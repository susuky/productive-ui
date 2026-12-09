from pathlib import Path
import json, shutil, subprocess
R=Path('/home/nvidia/ping/productive-ui')
A=Path('/home/nvidia/ping/ai-discoverability')
E=R/'evidence/v08/release-checks/discoverability-forward-348'
CASE=A/'examples/productive-ui/publication-348'
REV='80c97789791994b533057b95666bbb51d5001203'
assert not CASE.exists()
assert not subprocess.run(['git','diff','--name-only'],cwd=A,capture_output=True,text=True,check=True).stdout.strip()
updates={}
core=A/'skills/ai-discoverability/SKILL.md'
text=core.read_text()
needle='For original claims, expose the method, scope, date, actual result, and source artifact near the claim. Link evidence where a reader needs it. Replace unsupported superlatives with measured facts.'
assert needle in text
addition='\n\nFor an evolving product, name the source version that each review actually tested. Update the visible evidence page, initial HTML, README and any maintained agent directory together when that source changes. Keep historical results linked to their original inputs; give an unreviewed candidate its actual review status.'
updates[core]=text.replace(needle,needle+addition)
impl=A/'skills/ai-discoverability/references/implementation.md'
text=impl.read_text();needle='## Sitemap and submission'
assert needle in text
section="""## Keep current claims tied to their tested version

A reachable page can still describe an older product. When a new release changes the package, candidate or independent evaluation, inspect the actual answer in the README, visible evidence page, initial HTML and any maintained agent directory. Compare the source version, package contents, review target, score, adoption decision and destination links.

Use the existing content source or generator to update those surfaces together. If the site has no shared content model, edit the small set of existing files directly.

Keep each result attached to the input it actually tested. A historical review can remain valuable and directly linked. A newer candidate gets its own observed status until its review is complete. Describe an adoption decision using the reviewer's actual scope, such as primary Skill, sole Skill or retained specialist tools.

After deployment, request the changed public answers and their cited artifacts. Read the received version and claim, compare the full response with the intended build when available, and operate important links. Record the exact release and unchanged external search observations. Send only genuinely changed canonical URLs through the established notification workflow.

The [Productive UI source-alignment case](https://github.com/susuky/ai-discoverability/blob/main/examples/productive-ui/publication-348/README.md) preserves the stale sources, the revised human and agent-facing sources, six complete-response comparisons and the one-URL IndexNow receipt.

"""
updates[impl]=text.replace(needle,section+needle)
en=A/'README.md';text=en.read_text()
needle='## See the before and after'
assert needle in text
paragraph="""## Keep release claims current

The [Productive UI source-alignment case](examples/productive-ui/publication-348/README.md) updates an older 59-file package description to the published 60-file package and reconnects each product score to the version actually reviewed. The visible evidence page and agent directory now describe the same release. Six public responses match the intended build in full, and the changed evidence page received an IndexNow HTTP 200 receipt. The existing Google observation remains unchanged.

"""
text=text.replace(needle,paragraph+needle)
text=text.replace('[latest actual Productive UI receipt](examples/productive-ui/publication-91/release/indexnow-response.json) is HTTP 200 for seven changed canonical URLs','[Productive UI publication 348 receipt](examples/productive-ui/publication-348/release/indexnow-response/indexnow-response.json) is HTTP 200 for the changed canonical evidence page')
updates[en]=text
tc=A/'README.zh-TW.md';text=tc.read_text();needle='## 開始使用'
assert needle in text
paragraph="""## 發布版本與實測證據同步

[Productive UI 來源同步案例](examples/productive-ui/publication-348/README.md)把過期的 59 檔案描述更新到已發布的 60 檔案套件，並讓每個產品評分連回它實際評估的版本。公開證據頁與 agent 導覽檔同步更新；六個正式 HTTP 回應的完整 bytes 與預定建置相同，真正修改的證據頁收到 IndexNow HTTP 200 回執。原有 Google 搜尋觀察保持原樣。

"""
text=text.replace(needle,paragraph+needle)
text=text.replace('[最新實際回執](examples/productive-ui/publication-91/release/indexnow-response.json)','[第 348 輪實際回執](examples/productive-ui/publication-348/release/indexnow-response/indexnow-response.json)')
updates[tc]=text
case="""# Keep a public claim attached to the version actually tested

Productive UI publishes a current Skill, operated product candidates and independent reviews. Its public evidence page and optional agent directory had drifted behind the release: both remained reachable, but several current claims described older package and review versions.

This case records the actual source correction in release 348, commit `80c97789791994b533057b95666bbb51d5001203`. It keeps the original review results and the earlier Google observation intact.

## Before and after

| Field | Earlier source | Release 348 source |
| --- | --- | --- |
| Installed package | 59 files; package 321 | 60 files; frozen package 342 and its executed workflow evidence |
| Atlas latest published evaluation | Source 312 / review 313; 7.91/10 | Source 325 / review 334; 90/100 |
| Kanso latest published evaluation | Source 308 / review 313; 8.32/10 | Source 335 / review 339; 84/100 |
| Film-shop evaluation | Absent from the current table | Source 329 / review 336; 84/100 |
| Latest published adoption decision | Package 285 / review 286 | Review 336 of the 330-era source: primary Yes, uninstall-all No |
| New operated candidates | Earlier 314 / 323 sources | Full 338 / 340 source and native inputs; independent review in progress at this release |

These rows describe the state at release 348. Each score belongs to the named tested source; the table does not transfer a historical score to an unreviewed candidate. Original sealed reviews remain linked and unchanged.

## Complete sources

- [Before agent directory](release/source-before/docs/llms.txt).
- [Before human evidence page](release/source-before/docs/evidence/index.html).
- [After agent directory](source-after/docs/llms.txt).
- [After human evidence page](source-after/docs/evidence/index.html).
- [Source change record](release/source-change-record.json).
- [Original focused publication check](release/static-check-result.json).

The human page and agent directory were updated together using the existing files. Their answers include the current package, the particular candidate under review, the evaluated source version, the actual result and links to the source artifacts.

The selected source at this release is archived in the [Productive UI commit](https://github.com/susuky/productive-ui/commit/80c97789791994b533057b95666bbb51d5001203).

## Published result

The same exact release's public URLs were requested with ordinary HTTP GET. Each complete response was compared directly with the exact-source build; the [raw receipt](release/public-http-changed.json) records all six responses.

| Public path under /productive-ui/ | Status | Received bytes | Complete bytes equal |
| --- | ---: | ---: | --- |
| llms.txt | 200 | 10,841 | Yes |
| evidence/ | 200 | 80,528 | Yes |
| reviews/v08/skill-evolution-342/README.md | 200 | 9,129 | Yes |
| reviews/v08/actual-refinement-338/REVIEWER-START.md | 200 | 2,687 | Yes |
| reviews/v08/novice-refinement-340/reviewer-entry.md | 200 | 2,248 | Yes |
| reviews/v08/kanso-cold-339/PUBLIC-MATERIALS.md | 200 | 3,983 | Yes |

The first publication script referenced the wrong 340 entry filename. It stopped before making an HTTP request. Its [original source](release/public-http-first-script.py) and [failure](release/public-http-first-log.txt) remain in the case. The corrected request follows the actual published `reviewer-entry.md`.

[GitHub workflow observations](release/github-runs-final.json) show successful Check, Publish site and Publish install branch runs for the exact commit. The subsequent Notify search engines run also succeeded.

## Notification and search outcome

Only the genuinely changed canonical evidence URL, `https://susuky.github.io/productive-ui/evidence/`, was submitted to the established IndexNow workflow. The [actual response](release/indexnow-response/indexnow-response.json) is HTTP 200 with outcome `received`; the [dispatch record](release/indexnow-dispatch.json) retains the selected scope.

The latest completed Google result remains the earlier eight-organic-entry observation with the owned targets absent. Subsequent challenge observations contain no new rank. This release performs no new Google or provider authentication, challenge interaction, Search Console action or SERP measurement. The rank-one target remains unmet and AI-answer citations remain unobserved.

## What the Skill now does

The core Skill now asks the agent to keep each review attached to its actual tested source and update the human page, initial HTML, README and maintained agent directory together. The implementation reference explains how to make that focused change in the existing content system and inspect the delivered answers and linked artifacts.

The added behavior responds to this observed stale-source defect. The existing auditor and provider controls are unchanged.

For Google Search, official [generative AI guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) emphasizes useful, current source content and ordinary search infrastructure. It states that llms.txt has no special ranking role. Here the agent directory serves its documented navigation purpose; the public human evidence page carries the inspectable answers.

## Reproduce the observation

Read the before/after sources and follow the version-specific links. Use the exact release to rebuild the site, then request the six paths listed in the raw receipt and compare their complete response bytes with that build. Preserve any later live content as a new observation instead of replacing this frozen case.

Publication artifacts and receipts retain their actual UTC observation times. The package and scores in this case are release-specific historical facts.
"""
for path,content in updates.items():path.write_text(content)
CASE.mkdir(parents=True)
shutil.copytree(E,CASE/'release')
for path in ['docs/llms.txt','docs/evidence/index.html']:
    content=subprocess.run(['git','show',REV+':'+path],cwd=R,capture_output=True,check=True).stdout
    dest=CASE/'source-after'/path;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(content)
(CASE/'README.md').write_text(case)
(CASE/'apply-lesson.py').write_text(Path(__file__).read_text())
result={'sourceRelease':REV,'changed':[str(p.relative_to(A)) for p in updates],'caseFiles':[str(p.relative_to(A)) for p in CASE.rglob('*') if p.is_file()],'implementation':'documentation and complete observed publication case; auditor and provider controls unchanged'}
(CASE/'change-record.json').write_text(json.dumps(result,indent=2))
print(json.dumps(result,indent=2))
