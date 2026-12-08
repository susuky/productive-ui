import json, shutil, struct
from pathlib import Path
from bs4 import BeautifulSoup
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/capability-refinement-272'
E=R/'evidence/v08/capability-refinement-272'
I=R/'evidence/v08/release-checks/integration-275'
(D/'gallery').mkdir(exist_ok=True)
(D/'exports').mkdir(exist_ok=True)
copied=[]
def copy(source,target):
    target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(source,target)
    assert source.read_bytes()==target.read_bytes()
    copied.append({'source':str(source.relative_to(R)),'public':str(target.relative_to(R)),'bytes':target.stat().st_size})
def img(name,source,label):
    copy(source,D/'gallery'/name)
    width,height=struct.unpack('>II',source.read_bytes()[16:24])
    return f'<figure><figcaption>{label}</figcaption><a href="gallery/{name}"><img src="gallery/{name}" width="{width}" height="{height}" loading="lazy" alt="{label}"></a></figure>'
sections=[]
for width in [1440,390,320]:
    figures=''.join(img(f'audit-{phase}-{width}.png',I/f'source-audit-native/{phase}-{width}.png',f'{phase.title()} · {width}px') for phase in ['before','after'])
    cls=' phone' if width<500 else ''
    sections.append(f'<section id="source-{width}"><h2>Read the complete repair instructions · {width}px</h2><div class="pair{cls}">{figures}</div></section>')
figures=img('diagram-before.png',E/'screens/diagram-first-native-view.png','Before · actual text exceeds the node')+img('diagram-after.png',E/'screens/diagram-corrected-native-view.png','After · every complete label fits')
sections.append(f'<section id="diagram"><h2>Publish a usable handoff</h2><p>The first static check returned zero findings. Opening the actual diagram revealed 198.3px of text overflow. The corrected editable model keeps all work and 12 text labels within their nodes.</p><div class="pair">{figures}</div></section>')
for name in ['northline-profile.json','repair-handoff.json','render.cjs','repair-handoff.html','repair-handoff.svg','repair-handoff.png','repair-handoff.pdf','repair-handoff-mcp-default.svg']:
    copy(E/'exports'/name,D/'exports'/name)
for phase in ['before','after']:
    copy(E/f'sources/repair-board-{phase}.html',D/f'source-audit/{phase}/index.html')
    copy(E/'sources/repair-board-DESIGN.md',D/f'source-audit/{phase}/DESIGN.md')
copy(E/'sources/repair-board-value-policy.json',D/'source-audit/after/value-policy.json')
copy(I/'source-audit-native/results.json',D/'source-audit/matched-native-results.json')
copy(I/'source-audit-native/native-business-input.json',D/'source-audit/native-business-input.json')
style=BeautifulSoup((R/'docs/reviews/v08/skill-refinement-268/index.html').read_text(),'html.parser').style.string
body='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Source audits and publication diagrams — native evidence | Productive UI</title><meta name="description" content="One installed design Skill routes to maintained source auditing and publication tools. Native, content-matched comparisons and editable exports."><meta name="robots" content="noindex,follow"><link rel="canonical" href="https://susuky.github.io/productive-ui/reviews/v08/capability-refinement-272/"><link rel="stylesheet" href="../../../site.css"><style>'''+style+'''</style></head><body><main><header><a href="../../../work/">Productive UI · The work</a><a href="../../../evidence/">Evidence</a></header><h1>From a source warning to usable work</h1><p class="lead">One installed Skill. Maintained source auditing and editable publication diagrams, exercised in real tools.</p><nav aria-label="Evidence"><a href="#source-1440">Source and native UI</a><a href="#diagram">Diagram correction</a><a href="#exports">Open the deliverables</a><a href="#method">Method and retained failures</a></nav><p>Two complete repair jobs, with the same original instructions and saved workshop notes in every before-and-after pair. Three viewport widths, without changing the business content.</p>'''+''.join(sections)+'''<section id="exports"><h2>Open the deliverables</h2><div class="actions"><a href="exports/repair-handoff.svg">SVG</a><a href="exports/repair-handoff.png">PNG</a><a href="exports/repair-handoff.pdf">PDF</a><a href="exports/repair-handoff.html">Editable HTML</a><a href="exports/repair-handoff.json">Diagram model</a><a href="exports/northline-profile.json">Design profile</a><a href="exports/render.cjs">Generator</a></div><p>The SVG uses system fonts and opens without external font requests. The PNG is 2560 × 1376. The one-page PDF is 960 × 516pt; its metadata and extracted text were read with Poppler. The original MCP SVG, including its external font import, remains in the evidence.</p></section><section id="method"><h2>What actually ran</h2><table><thead><tr><th>Route</th><th>Observed result</th></tr></thead><tbody><tr><td>Maintained source audit</td><td>Impeccable 4.13.2, engine 0.1.36. Seven original findings; six source corrections; one remaining Arial warning. The existing DESIGN.md already specified Arial. A policy for that exact value yields zero configured findings.</td></tr><tr><td>Project hook</td><td>The configured command executed with the native Claude-shaped PostToolUse and Stop protocol. The original warning and corrected output are retained.</td></tr><tr><td>Native use</td><td>The complete saved Rosa note survives the source edit and reload. Dev can be marked ready for collection and stays ready after reload.</td></tr><tr><td>Publication tools</td><td>Diagram Design MCP 1.0.0 checked, rendered and exported the three-lane repair handoff. The editable generator, profile and complete model are supplied.</td></tr><tr><td>Native correction</td><td>The first diagram passed the static check and overflowed in Chromium. Explicit SVG text attributes exposed three findings. Correcting the source layout removes those findings and the observed overflow.</td></tr><tr><td>Installed package</td><td>Two on-demand references and a working-flow clarification. No additional Skill installation, executable engine or copied toolchain in the candidate.</td></tr></tbody></table><p>The current external catalogue lists 54 diagram types, and the source engine has 62 rules. This replay exercises the repair handoff and repair-board audit described above. The complete command outputs, first failures, versions and reproduction instructions remain available.</p><div class="actions"><a href="implementation.md">Implementation</a><a href="reproduction.md">Reproduce</a><a href="evidence-index.md">Original evidence</a><a href="official-sources.json">Official sources</a><a href="candidate.patch">Skill changes</a><a href="source-audit/matched-native-results.json">Matched native measurements</a><a href="source-audit/before/">Original source</a><a href="source-audit/after/">Corrected source</a></div></section></main></body></html>'''
(D/'index.html').write_text(body)
receipt={'publicFilesCopied':copied,'sourcePairs':3,'diagramPairs':1,'originalImages':8,'allCopiedBytesEqual':True,'businessContentIdenticalForSourcePairs':True,'newScoresAssigned':False,'frozenCandidateChanged':False}
(I/'publication272.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in receipt.items() if k!='publicFilesCopied'}))
