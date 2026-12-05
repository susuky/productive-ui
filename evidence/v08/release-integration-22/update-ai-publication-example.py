from pathlib import Path
from datetime import datetime, timezone
import json, shutil, subprocess
root=Path('/home/nvidia/ping/productive-ui')
ai=Path('/home/nvidia/ping/ai-discoverability')
assert subprocess.run(['git','status','--porcelain'],cwd=ai,check=True,capture_output=True,text=True).stdout==''
example=ai/'examples/productive-ui'
out=example/'publication-22'
out.mkdir(exist_ok=False)
mapping={
'release-7be558.json':'release-7be558.json',
'indexnow-dispatch-7be558.json':'indexnow-dispatch-7be558.json',
'indexnow-run-47526803112/indexnow-response.json':'indexnow-response.json',
'google-ui-followup-20261205-22.json':'google-ui-followup-20261205-22.json',
}
for source,target in mapping.items():shutil.copy2(root/'docs/discoverability/published'/source,out/target)
(out/'README.md').write_text("""# Published observation — December 5, 2026, 21:52 Taipei

[Productive UI release 7be558](https://github.com/susuky/productive-ui/commit/7be558d473c33377634a8820382b47b574acd056) adds a maintained Figma and portable-design-system study and publishes the latest working products and daily-app before/after evidence.

## Actual public responses

The [publication observation](release-7be558.json) fetched all **17 sitemap HTML URLs** from the deployed site. Every response was HTTP 200 with one matching absolute canonical, matching Open Graph URL, a page-specific description and parseable structured data. The Check, Publish site and Publish install branch workflows all completed successfully for this revision.

The new [Figma handoff study](https://susuky.github.io/productive-ui/studies/figma-handoff/) is linked from the maintained catalogue, sitemap and LLM-oriented text. Its visible content includes the actual Figma file, source tokens, a page override and a code comparison. Historical review pages keep their original source and remain outside the maintained search-entry set.

## Search notification

[Seven genuinely changed canonical URLs](indexnow-dispatch-7be558.json) were submitted once after publication. The [actual IndexNow response](indexnow-response.json) was **HTTP 200, received**, at **21:46:50 Asia/Taipei**. [Workflow 47526803112](https://github.com/susuky/productive-ui/actions/runs/47526803112) retains the original provider artifact.

## Google query

At **21:52:08 Asia/Taipei**, the actual browser requested the unquoted query **productive-ui**. Google returned a traffic challenge. The [query observation](google-ui-followup-20261205-22.json) records an empty observed result list, null organic rank and firstPlaceVerified=false. No new Google rank or AI answer citation was observed in this run. Search Console sign-in remains canceled.

## Repeatable implementation lesson

When a new study becomes a public search entry, give it a stable canonical route and include its substantive evidence in the initial HTML. Link it from the relevant catalogue, sitemap and text discovery surface. After deployment, fetch the actual public responses, notify only changed URLs, and keep provider receipts and direct query observations attached to their own timestamps.

Earlier publication and query records remain unchanged.
""")
readme=example/'README.md'
text=readme.read_text()
text=text.replace('# productive-ui live baseline\n','# productive-ui live baseline\n\n**Latest observation:** [17 live canonical pages, the seven-URL provider receipt and actual Google query](publication-22/README.md), December 5, 2026, 21:52 Asia/Taipei.\n',1)
text=text.replace('[The current publication record](publication-19/README.md)','[The publication-19 record](publication-19/README.md)')
text+="\n## Seventeen-page publication — December 5, 2026, 21:52 Taipei\n\n[Publication 22](publication-22/README.md) records the deployed 7be558 revision: all 17 maintained HTML URLs returned HTTP 200 with matching canonical/social URLs and structured data. Its seven changed URLs received an IndexNow HTTP 200 response. The actual unquoted Google query returned a traffic challenge; organic rank remains null in that observation.\n"
readme.write_text(text)
paths=['examples/productive-ui/README.md','examples/productive-ui/publication-22']
check=subprocess.run(['git','diff','--check','--',*paths],cwd=ai,capture_output=True,text=True)
assert check.returncode==0,check.stdout+check.stderr
subprocess.run(['git','add','--',*paths],cwd=ai,check=True)
commit=subprocess.run(['git','commit','-m','Record seventeen-page publication and observed search responses'],cwd=ai,capture_output=True,text=True)
assert commit.returncode==0,commit.stdout+commit.stderr
head=subprocess.run(['git','rev-parse','HEAD'],cwd=ai,check=True,capture_output=True,text=True).stdout.strip()
push=subprocess.run(['git','push','origin','main'],cwd=ai,capture_output=True,text=True)
record={'updatedAt':datetime.now(timezone.utc).isoformat(),'repository':'https://github.com/susuky/ai-discoverability','revision':head,'paths':paths,'commitExit':commit.returncode,'pushExit':push.returncode,'pushStdout':push.stdout,'pushStderr':push.stderr}
(root/'evidence/v08/release-integration-22/ai-example-publication.json').write_text(json.dumps(record,indent=2)+'\n')
print(json.dumps(record))
assert push.returncode==0,push.stderr
