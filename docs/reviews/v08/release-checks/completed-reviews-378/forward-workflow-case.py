from pathlib import Path
from datetime import datetime, timezone
import json, shutil, subprocess

R=Path('/home/nvidia/ping/productive-ui')
AI=Path('/home/nvidia/ping/ai-discoverability')
E=R/'evidence/v08/release-checks/completed-reviews-378'
OLD=R/'evidence/v08/release-checks/verified-candidates-370'
C=AI/'examples/productive-ui/workflow-378'
assert not C.exists(), 'Run once; inspect prior result before continuing.'
C.mkdir(parents=True)
release=C/'release'
release.mkdir()
for source, target in [
    (OLD/'indexnow-job.json','notify-before-jobs.json'),
    (E/'indexnow-job.json','notify-after-jobs.json'),
    (E/'install-before-jobs.json','install-before-jobs.json'),
    (E/'install-after-jobs.json','install-after-jobs.json'),
    (E/'indexnow-response/indexnow-response.json','indexnow-response.json'),
    (E/'public-http-changed.json','public-http-changed.json'),
    (E/'public-http-kanso-phase2.json','public-http-kanso-phase2.json'),
    (E/'public-install-comparison.json','public-install-comparison.json'),
    (E/'release-http-availability.json','release-http-availability.json'),
    (E/'committed-revision.json','committed-revision.json'),
]:
    shutil.copy2(source, release/target)
for name in ['notify-search.yml','publish-skill.yml']:
    for label, base in [('before',E/'source-before'),('after',R)]:
        dest=C/label/name
        dest.parent.mkdir(parents=True,exist_ok=True)
        shutil.copy2(base/'.github/workflows'/name,dest)
changed=['README.md','README.zh-TW.md','examples/productive-ui/README.md','skills/ai-discoverability/SKILL.md','skills/ai-discoverability/references/implementation.md']
for rel in changed:
    dest=C/'guidance-before'/rel
    dest.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(AI/rel,dest)
def timing(name):
    data=json.loads((release/name).read_text())
    job=data['jobs'][0]
    checkout=next(x for x in job['steps'] if x['name'].startswith('Run actions/checkout@'))
    seconds=lambda a,b:(datetime.fromisoformat(b.replace('Z','+00:00'))-datetime.fromisoformat(a.replace('Z','+00:00'))).total_seconds()
    return {'jobId':job['id'],'jobUrl':job['html_url'],'jobSeconds':seconds(job['started_at'],job['completed_at']),'checkoutSeconds':seconds(checkout['started_at'],checkout['completed_at']),'jobConclusion':job['conclusion'],'checkoutConclusion':checkout['conclusion'],'checkoutStartedAt':checkout['started_at'],'checkoutCompletedAt':checkout['completed_at']}
benchmark={'method':'Actual GitHub Actions job and step timestamps, one retained before run and one after run per workflow.','sourceBefore':'62767fa326d2415cb71db0e367257e434a67ec21','sourceAfter':'eb0737f76f2def1b7880f9d3f2451b70f14d3856','notify':{'before':timing('notify-before-jobs.json'),'after':timing('notify-after-jobs.json')},'install':{'before':timing('install-before-jobs.json'),'after':timing('install-after-jobs.json')}}
receipt=json.loads((release/'indexnow-response.json').read_text())
public=[json.loads((release/f).read_text()) for f in ['public-http-changed.json','public-http-kanso-phase2.json']]
install=json.loads((release/'public-install-comparison.json').read_text())
benchmark['delivered']={'publicResponses':sum(len(x['results']) for x in public),'allPublicResponsesEqual':all(x['pass'] for x in public),'skillFiles':install['files'],'skillFullBytesEqual':install['allFullBytesEqual'],'extraSkillFiles':install['extraFiles'],'indexNowHttpStatus':receipt['httpStatus'],'indexNowUrls':receipt['urls'],'indexNowObservedAt':receipt['observedAt']}
assert benchmark['delivered']['allPublicResponsesEqual'] and install['allFullBytesEqual'] and receipt['httpStatus']==200
assert all(benchmark[x][v]['jobConclusion']=='success' for x in ['notify','install'] for v in ['before','after'])
(C/'benchmark.json').write_text(json.dumps(benchmark,indent=2)+'\n')
(E/'workflow-benchmark.json').write_text(json.dumps(benchmark,indent=2)+'\n')
n,i=benchmark['notify'],benchmark['install']
whole_pages=benchmark['delivered']['publicResponses']
body=f"""# Faster publication of current product evidence

Two actual Productive UI workflow runs spent most of their time checking out files unrelated to the job. Limiting each checkout to its consumed files reduced the search notification checkout from **{n['before']['checkoutSeconds']:g}s to {n['after']['checkoutSeconds']:g}s**, and the Skill publisher's source checkout from **{i['before']['checkoutSeconds']:g}s to {i['after']['checkoutSeconds']:g}s**.

## Observed before and after

| Workflow | Before checkout | After checkout | Before whole job | After whole job |
| --- | ---: | ---: | ---: | ---: |
| Notify search engines | {n['before']['checkoutSeconds']:g}s | {n['after']['checkoutSeconds']:g}s | {n['before']['jobSeconds']:g}s | {n['after']['jobSeconds']:g}s |
| Publish install branch | {i['before']['checkoutSeconds']:g}s | {i['after']['checkoutSeconds']:g}s | {i['before']['jobSeconds']:g}s | {i['after']['jobSeconds']:g}s |

These are the provider's timestamps for one retained before/after run of each workflow. [Complete calculation and scope](benchmark.json). The original job responses include every step, conclusion and timestamp.

- Search notification: [before run](https://github.com/susuky/productive-ui/actions/runs/48261742623), [after run](https://github.com/susuky/productive-ui/actions/runs/48268668446).
- Install publication: [before run](https://github.com/susuky/productive-ui/actions/runs/48258819761), [after run](https://github.com/susuky/productive-ui/actions/runs/48267219977).
- [Published source change](https://github.com/susuky/productive-ui/commit/eb0737f76f2def1b7880f9d3f2451b70f14d3856).

## Change and result

The notification job reads only scripts/submit-indexnow.py and docs/discoverability/indexnow.json. Its checkout now selects those two files. The install publisher selects skills/productive-ui/ and LICENSE for its source checkout. Both use the existing actions/checkout@v4 with sparse-checkout-cone-mode: false; the install branch's destination checkout is unchanged.

[Before workflow sources](before/) and [published workflow sources](after/) retain the full configuration. [GitHub's checkout documentation](https://github.com/actions/checkout#fetch-only-a-single-file) describes file patterns and non-cone mode.

The maintained evidence page had changed. After the Pages release completed, the existing workflow submitted that one URL. Its [actual response](release/indexnow-response.json) is HTTP 200, received. The notification step itself remained one second; removing unnecessary checkout work removed the delay before that request.

The delivered release was also read from its public origin:

- **{whole_pages} complete HTTP responses** equal the intended site build, including the evidence page, agent navigation, installation instructions, sealed review criteria, scores and reports.
- **60 public Skill files** equal the source package in full, with no extra files. The published installation revision remains 818e04d1cdb20ea6f590d74df15583ec1f4c3b13.
- Both complete independent-review replay downloads return HTTP 200 with their published lengths.

The [public response records](release/public-http-changed.json), [remaining Kanso reports](release/public-http-kanso-phase2.json), [package comparison](release/public-install-comparison.json) and [download observations](release/release-http-availability.json) retain all individual results.

## Apply the lesson

Inspect actual workflow step timings when a current answer is slow to reach the public site or a notification service. List the files consumed by the slow checkout, narrow that checkout, then operate the original workflow and inspect its delivered package or provider response. Keep the ordinary build and application checks at their required scope.

This case adds a delivery-time observation. The retained Google query record remains the earlier eight organic results with the owned targets absent; AI answer citations remain unobserved. The full source Check workflow was still checking out its normal repository scope at the first post-release observation; its completion is tracked in the Productive UI release receipt.
"""
(C/'README.md').write_text(body)
en="[The measured workflow case](examples/productive-ui/workflow-378/README.md) reduces the actual search-notification checkout from 335 seconds to 1 second, and the install publisher's source checkout from 259 seconds to 2 seconds. Both jobs succeeded; 18 complete public responses and all 60 installed Skill files match their intended sources, and the changed evidence URL received an IndexNow HTTP 200 response.\n\n"
zh="[發布流程實測案例](examples/productive-ui/workflow-378/README.md)將實際搜尋通知 checkout 從 335 秒降到 1 秒，安裝分支來源 checkout 從 259 秒降到 2 秒。兩個工作均成功；18 個完整公開回應與全部 60 個 Skill 檔案和預定來源相等，修改的證據頁收到 IndexNow HTTP 200 回執。\n\n"
for rel,anchor,addition in [('README.md','## Keep release claims current\n\n',en),('README.zh-TW.md','## 發布版本與實測證據同步\n\n',zh)]:
    path=AI/rel;text=path.read_text();assert text.count(anchor)==1;path.write_text(text.replace(anchor,anchor+addition,1))
path=AI/'examples/productive-ui/README.md'
text=path.read_text()
start=text.index('**Latest observation:**')
end=text.index('\n\n',start)
text=text[:start]+"**Latest implementation observation:** [Workflow378: actual checkout and whole-job timings, unchanged complete installation, public-response verification and the one-URL IndexNow receipt](workflow-378/README.md). [Promotion362](promotion-362/README.md) retains complete-app publication; [publication304](publication-304/README.md) records the 200-page crawl; [publication213](publication-213/README.md) retains the matched Frame/Morrow before-and-after observations."+text[end:]
path.write_text(text)
path=AI/'skills/ai-discoverability/SKILL.md'
text=path.read_text()
anchor="Continue through deployment when already authorized. Otherwise finish the build, preview, and concrete diff before requesting the remaining release decision.\n"
addition="\nIf publication or search notification is observably slow, inspect the workflow's actual step timings. Narrow an expensive checkout to the files that job consumes, then repeat the original job and inspect its delivered package or provider response. See the workflow case in [implementation.md](references/implementation.md).\n"
assert text.count(anchor)==1;path.write_text(text.replace(anchor,anchor+addition,1))
path=AI/'skills/ai-discoverability/references/implementation.md'
text=path.read_text();anchor='## Sitemap and submission\n'
addition="""## Keep publication and notification timely

When an observed release spends minutes preparing a short publication or notification task, read the actual workflow job and step timestamps. Identify the files consumed by that job before changing its checkout. With GitHub Actions, the existing actions/checkout supports file patterns through sparse-checkout and sparse-checkout-cone-mode: false. Keep the build and tests at the scope their work requires. [Official checkout documentation](https://github.com/actions/checkout#fetch-only-a-single-file).

Execute the changed workflow once and retain its actual before/after job responses. Compare the delivered package or public answer with its intended source, and read the provider's returned receipt. A faster workflow is reported with its measured duration and completed output.

The [Productive UI workflow case](https://github.com/susuky/ai-discoverability/blob/main/examples/productive-ui/workflow-378/README.md) records notification checkout 335→1 seconds and install-source checkout 259→2 seconds. It retains all original workflow sources, job timestamps, 18 complete public-response comparisons, all 60 installed Skill files and the one-URL HTTP 200 IndexNow receipt.

"""
assert text.count(anchor)==1;path.write_text(text.replace(anchor,addition+anchor,1))
print(json.dumps({'case':str(C),'changed':changed,'benchmark':benchmark},indent=2),flush=True)
