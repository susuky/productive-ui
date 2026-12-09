from pathlib import Path
from html.parser import HTMLParser
import json,shutil,subprocess,difflib
R=Path('/home/nvidia/ping/productive-ui')
A=Path('/home/nvidia/ping/ai-discoverability')
E=R/'evidence/v08/release-checks/verified-candidates-362'
C=A/'examples/productive-ui/promotion-362'
assert not C.exists()
assert subprocess.check_output(['git','status','--porcelain','--','README.md','README.zh-TW.md','skills'],cwd=A,text=True).strip()==''
C.mkdir(parents=True)
class Metadata(HTMLParser):
    def __init__(self,html):
        super().__init__()
        self.values={'title':'','description':None,'canonical':None,'robots':None,'social':{},'structuredData':[]}
        self.mode=None;self.buffer=''
        self.feed(html)
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        if tag=='title': self.mode='title';self.buffer=''
        elif tag=='script' and attrs.get('type')=='application/ld+json': self.mode='jsonld';self.buffer=''
        elif tag=='link' and 'canonical' in attrs.get('rel','').split(): self.values['canonical']=attrs.get('href')
        elif tag=='meta':
            name=attrs.get('name',attrs.get('property',''))
            if name in ['description','robots']:self.values[name]=attrs.get('content')
            elif name.startswith(('og:','twitter:')):self.values['social'][name]=attrs.get('content')
    def handle_data(self,data):
        if self.mode:self.buffer+=data
    def handle_endtag(self,tag):
        if self.mode=='title' and tag=='title':self.values['title']=self.buffer;self.mode=None
        elif self.mode=='jsonld' and tag=='script':self.values['structuredData'].append(json.loads(self.buffer));self.mode=None
fields=['description','canonical','robots','social','structuredData']
records=[]
for kind,route in [('cue','cue-desk'),('shoe','shoe-bench')]:
    inputs={'maintained-before':E/'source-before/docs/apps'/route/'index.html',
            'isolated-candidate':R/'docs/reviews/v08/cue-shoe-refinement-346'/kind/'source/index.html',
            'published-build':R/'.artifacts/release-checks/verified-candidates-362/pages-site/apps'/route/'index.html'}
    result={'kind':kind,'route':'https://susuky.github.io/productive-ui/apps/'+route+'/'}
    target=C/'html'/route;target.mkdir(parents=True)
    full={}
    for label,src in inputs.items():
        full[label]=src.read_text()
        (target/(label+'.html')).write_bytes(src.read_bytes())
        result[label]=Metadata(full[label]).values
    result['metadataRetained']={key:result['maintained-before'][key]==result['published-build'][key] for key in fields}
    result['candidateMissingGroups']=[key for key in fields if not result['isolated-candidate'][key]]
    result['candidateApplicationBodyPreserved']=full['isolated-candidate'].split('</head>',1)[1]==full['published-build'].split('</head>',1)[1]
    assert all(result['metadataRetained'].values()) and result['candidateApplicationBodyPreserved']
    records.append(result)
(C/'metadata-comparison.json').write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n')
for name in ['runtime-integration.json','served-apps-results.json','public-http-changed.json','public-install-comparison.json','release-http-availability.json','build-summary.json','repository-check-first.log']:
    shutil.copyfile(E/name,C/name)
for name in ['public-http-check.py','served-apps.mjs']:
    shutil.copyfile(E/name,C/name)
(C/'README.md').write_text("""# Promote complete apps while preserving their public identity

Productive UI release362 updates Cue Desk and Shoe Bench to complete operated candidate346. Their existing maintained routes already contain discoverability metadata that the isolated application inputs do not carry.

## Actual compared sources

Each app has three complete HTML files under html/: maintained-before, isolated-candidate and published-build. metadata-comparison.json retains their entire extracted metadata objects. Both published application bodies equal the candidate bodies in full. The canonical, description, index directive, social metadata and complete SoftwareApplication objects equal the existing maintained route.

| Public route | Isolated candidate input | Actual published result |
|---|---|---|
| Cue Desk | Complete app; five established metadata groups absent | All five groups retained; candidate body preserved |
| Shoe Bench | Complete app; five established metadata groups absent | All five groups retained; candidate body preserved |

The preparation initially stopped on the head difference. The resulting merge keeps the candidate styles/scripts and application body while carrying forward the still-accurate public identity. Frozen source and original review scores remain unchanged.

## Operated deployment

The published build was served under /productive-ui/ and operated through native import/export. Cue Desk retains six shows and two drafts; Shoe Bench retains six records and one draft. Each complete exported object equals its full input, including existing history and media. At 1440, 390 and 320px both have zero horizontal overflow and retain their canonical and structured data. The browser and local server were then closed.

All 17 changed public responses return HTTP200 and equal the exact release build in full. The public install archive contains the expected complete 60-file Skill352. The five complete replay downloads return HTTP200 with matching published sizes.

- [Release and complete portable material](https://github.com/susuky/productive-ui/releases/tag/verified-candidates-362)
- [Original integration record](https://github.com/susuky/productive-ui/blob/ec3913c63bd83caae203ee4e93f6a56a5f0263c1/evidence/v08/release-checks/verified-candidates-362/runtime-integration.json)
- [Cue complete input](https://github.com/susuky/productive-ui/blob/ec3913c63bd83caae203ee4e93f6a56a5f0263c1/docs/reviews/v08/cue-shoe-refinement-346/cue/outputs/native-work.json)
- [Shoe complete input](https://github.com/susuky/productive-ui/blob/ec3913c63bd83caae203ee4e93f6a56a5f0263c1/docs/reviews/v08/cue-shoe-refinement-346/shoe/outputs/native-work.json)

## Applied lesson

Merge a finished candidate with the live route's current public identity. Compare the complete head metadata and the actual application body, build the intended base path, operate the relevant native workflow, and fetch the promoted public responses.

This change updates the Skill and its implementation guidance. The audit implementation is unchanged. Google rank-one acceptance remains unmet; no new search or AI citation observation was made in this publication.

Source commit: ec3913c63bd83caae203ee4e93f6a56a5f0263c1.
""")
# Copy this exact executed procedure for inspection.
shutil.copyfile(__file__,C/'forward-case.py')
for relative in ['skills/ai-discoverability/SKILL.md','skills/ai-discoverability/references/implementation.md','README.md','README.zh-TW.md']:
    before=(A/relative).read_text()
    old=C/'guidance-before'/relative;old.parent.mkdir(parents=True,exist_ok=True);old.write_text(before)
    if relative.endswith('/SKILL.md'):
        marker="Use stable absolute URLs, useful unique titles and descriptions, meaningful internal links, and truthful structured data describing visible content. Fix redirects and canonical disagreement together. Include intended canonical pages in the sitemap and use genuine modification dates.\n"
        addition="\nWhen promoting an isolated product candidate, merge its application changes with the live route's still-accurate canonical, description, index directives, social metadata and structured data. Build the actual deployment path and operate the relevant native workflow with complete existing data before checking the public response.\n"
    elif relative.endswith('implementation.md'):
        marker="When a finished product still opens at a revision-specific experiment URL, promote the intended version to its stable public route using the existing deployment structure. Keep the app's behavior and required assets together. Align the visible catalogue link, structured-data URL, canonical and sitemap with that route; retain historical versions and their original evidence.\n"
        addition="\nFor an update to an existing public app, compare the current maintained head with the isolated candidate before replacing files. Carry forward the route's still-accurate canonical, description, index directives, social metadata and entity data while keeping the candidate's styles, scripts and application body together. Build under the intended base path and operate the native workflow with complete original data. The [complete-app promotion case](https://github.com/susuky/ai-discoverability/blob/main/examples/productive-ui/promotion-362/README.md) retains both full inputs, the published HTML, native import/export observations and 17 exact public-response comparisons.\n"
    elif relative=='README.md':
        marker="## Keep release claims current\n"
        addition="\nThe [complete-app promotion case](examples/productive-ui/promotion-362/README.md) carries forward two live routes' canonical, description, index directives, social metadata and full entity data while preserving the new application bodies. Both apps retain complete native import/export and render without horizontal overflow at 1440, 390 and 320px; all 17 changed public responses match the release build.\n"
    else:
        marker="## 發布版本與實測證據同步\n"
        addition="\n[完整應用發布案例](examples/productive-ui/promotion-362/README.md)保留兩個正式入口的 canonical、description、索引指令、社群 metadata 與完整 entity 資料，同時採用新候選的完整應用內容。兩個產品都實際完成原生完整匯入與匯出，1440、390、320px 均無橫向溢出；17 個修改後的公開回應與正式建置完整相等。\n"
    assert before.count(marker)==1
    after=before.replace(marker,marker+addition,1)
    (A/relative).write_text(after)
patch=[]
for p in sorted((C/'guidance-before').rglob('*')):
    if p.is_file():
        rel=p.relative_to(C/'guidance-before')
        patch.extend(difflib.unified_diff(p.read_text().splitlines(True),(A/rel).read_text().splitlines(True),fromfile='before/'+str(rel),tofile='after/'+str(rel)))
(C/'guidance.diff').write_text(''.join(patch))
print(json.dumps({'case':str(C),'apps':len(records),'missingGroups':[len(x['candidateMissingGroups']) for x in records],'metadataRetained':all(all(x['metadataRetained'].values()) for x in records),'applicationBodiesPreserved':all(x['candidateApplicationBodyPreserved'] for x in records),'files':len([p for p in C.rglob('*') if p.is_file()])},indent=2))
