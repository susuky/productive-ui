"""Keep the maintained human evidence page and machine-readable guide on the same published evidence."""
from pathlib import Path
import json
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/discoverability-forward-348'
E=R/'evidence/v08/release-checks/discoverability-forward-348'
A=R/'.artifacts/release-checks/discoverability-forward-348'
for p in (D,E,A): p.mkdir(parents=True,exist_ok=True)
names=['docs/llms.txt','docs/evidence/index.html']
before={}
for name in names:
    p=R/name;before[name]=p.read_text()
    saved=E/'source-before'/name
    saved.parent.mkdir(parents=True,exist_ok=True)
    assert not saved.exists(),'already prepared; inspect current state before repeating'
    saved.write_text(before[name])
s=before['docs/llms.txt']
s=s.replace('complete 59-file package','complete 60-file package')
s=s.replace('- [Package321](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/skill-evolution-321/README.md): exact before/after instructions, observed input geometry and installed-source behavior.',
'''- [Package 342](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/skill-evolution-342/README.md): exact 59-file before and 60-file after, all nine changed files, and executed Apple, brand and publication-diagram workflows.
- [Earlier package 321](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/skill-evolution-321/README.md): original input-geometry and installed-source observations.''')
s=s.replace('## Operate the products','''## Installed design workflows

- Critique, polish, simplify, normalize and adapt a running product with its complete content and existing project context.
- Search the current Hallmark brand-direction catalogue and acquire a complete selected reference, preview, exact token CSS and license into the project.
- Read complete selected official Apple design articles, save their sources and read times locally, and reopen those saved articles offline.
- Prepare maintained diagram type guides, named profiles, import guidance and tools; keep the complete editable model through actual SVG, PNG and PDF export.
- Operate the full product, preserve visible local work while synchronization is pending, and read the final artifact as its recipient. The [342 source and executed evidence](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/skill-evolution-342/README.md) records the exact scope.

## Operate the products''')
s=s.replace('- [Training Atlas and Kanso]', '- [Silver Room](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-refinement-340/README.md): complete film-shop orders, independent-client pending work, payments, original files and customer delivery; run the supplied shared local workspace.\n- [Training Atlas and Kanso]')
s=s.replace('| Training Atlas312 · review313 | 7.91/10 | No | No |\n| Kanso308 · review313 | 8.32/10 | Yes | No |',
'''| Training Atlas325 · review334 | 90/100 | Yes | No |
| Kanso335 · review339 | 84/100 | No | No |
| Silver Room329 · review336 | 84/100 | Yes | No |''')
marker='- [Actual313]'
s=s.replace(marker,'''- [Atlas review 334](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-cold-334/JUDGMENT-SEALED.md): original 90/100 judgment, daily use Yes, immediate wow Yes, world-class No.
- [Kanso review 339](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-339/REVIEW.md): actual pending-sync export omitted a visible local paragraph. The original profile retained it; a later synchronized export included it. [All ten complete native archives](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-339/PUBLIC-MATERIALS.md) retain the failure and control.
- [Silver Room review 336](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-product-cold-336/report.md): full orders, drafts, history and originals; 84/100 and daily use Yes, with first-view wow and world-class No.
- [Atlas candidate 338](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-refinement-338/REPORT.md) and [Silver Room candidate 340](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-refinement-340/report.md): complete operated refinements with fresh independent reviews in progress; their build evidence does not change the earlier sealed scores.
- Earlier exact sources Atlas312 and Kanso308 scored 7.91/10 and 8.32/10 respectively in review313.
'''+marker)
s=s.replace('## Skill adoption and alternatives\n','''## Skill adoption and alternatives

- [Latest published adoption decision 336](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-product-cold-336/phase2-adoption-decision.json): primary Skill Yes; uninstall all other Skills No; autonomous design engineering Yes; novice world-class No. The reviewer would remove five packages and retain Impeccable, Hallmark, Diagram Design and Apple Design Skill. The nine alternatives were compared from current official source, without matched competing-product generation.
- [Skill 342 response](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/skill-evolution-342/README.md): complete changes and real tool/workflow checks addressing those four retained areas. Kanso344 is the first product repair using this frozen package. A new sole-Skill or novice-world-class verdict has not been sealed for 342.
''')
s=s.replace('## Latest sealed product observations','## Latest published, sealed product observations')
(R/'docs/llms.txt').write_text(s)
h=before['docs/evidence/index.html']
old='<tr><td>Training Atlas312 · review313</td><td>7.91/10</td><td>No</td><td>No</td></tr><tr><td>Kanso308 · review313</td><td>8.32/10</td><td>Yes</td><td>No</td></tr>'
new='<tr><td>Training Atlas325 · review334</td><td>90/100</td><td>Yes</td><td>No</td></tr><tr><td>Kanso335 · review339</td><td>84/100</td><td>No</td><td>No</td></tr><tr><td>Silver Room329 · review336</td><td>84/100</td><td>Yes</td><td>No</td></tr>'
assert old in h
h=h.replace(old,new)
start=h.index('<p><a href="../reviews/v08/actual-refinement-314/EVIDENCE-INDEX.md">')
end=h.index('</section>',start)
h=h[:start]+'''<p><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-cold-334/JUDGMENT-SEALED.md">Atlas334</a> scores the exact325 candidate 90/100. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-339/REVIEW.md">Kanso339</a> scores candidate335 84/100: a native export made while local work awaited synchronization omitted a visible paragraph. The original profile retained it, and the synchronized control export included it. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-339/PUBLIC-MATERIALS.md">All ten complete native downloads</a> preserve the failure and its controls.</p><p><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-product-cold-336/report.md">Silver Room336</a> scores candidate329 84/100, daily use Yes, immediate wow and world-class No. Earlier source312/308 scores remain 7.91/10 and 8.32/10 in the original <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-cold-313/REVIEW-COMPLETE.md">review313</a>.</p><p><a href="../reviews/v08/actual-refinement-338/REPORT.md">Atlas338</a> reduces the 320 px enlarged-text navigation from225 to69 px and preserves history on unchanged saves. <a href="../reviews/v08/novice-refinement-340/report.md">Silver Room340</a> adds direct Undo/Redo, independent pending work and customer delivery with the first photograph at286 px on a390 px phone. Both retain complete originals through actual cold offline work and two empty restores. Their new independent reviews are in progress.</p>'''+h[end:]
needle='<section><h2>Use the products.</h2>'
insert='''<section><h2>The installed Skill, through342.</h2><p>The <a href="../reviews/v08/skill-evolution-342/README.md">complete342 package</a> has60 files. It adds complete offline Apple guidance, searchable brand materials, editable publication diagrams and focused critique/refinement. Five complete official Apple articles were read online and offline with identical content and zero offline network calls. A real edited diagram retained its native model through SVG, PNG and PDF export, with zero final checker findings.</p><p>The <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-product-cold-336/phase2-adoption-decision.json">published adoption decision336</a> chooses Productive UI as the primary Skill and keeps four specialist packages. Package342 implements and operates the corresponding workflows. Its first subsequent product repair is Kanso344; a new adoption verdict will be published with its exact evaluated source.</p></section>'''
assert needle in h
h=h.replace(needle,insert+needle)
for a,b in [('through342','through 342'),('complete342','complete 342'),('has60','has 60'),('from225 to69','from 225 to 69'),('at286','at 286'),('a390','a 390'),('decision336','decision 336'),('Package342','Package 342'),('candidate335','candidate 335'),('candidate329','candidate 329'),('exact325','exact 325')]: h=h.replace(a,b)
h=h.replace('<h2>Latest sealed product reviews.</h2>','<h2>Published product reviews.</h2>')
(R/'docs/evidence/index.html').write_text(h)
(D/'README.md').write_text("""# Discoverability source refresh 348

The maintained evidence page and llms.txt now describe the same published Skill and reviews.

| Field | Before | After |
|---|---|---|
| Installed package | 59 files; package321 | 60 files; frozen package342 and exact workflow evidence |
| Atlas latest published review | source312/review313, 7.91/10 | source325/review334, 90/100 |
| Kanso latest published review | source308/review313, 8.32/10 | source335/review339, 84/100 |
| Film-shop result | absent from current table | source329/review336, 84/100 |
| Latest adoption decision | 285/review286 | 330-era source review336; primary Yes, uninstall-all No |
| New operated candidates | older314/323 | complete338/340 sources; new independent review in progress |

Original sealed reviews remain unchanged and linked. The previous machine guide and human page remain in the publication evidence. This is an update to source accuracy and discoverability infrastructure; the Google rank1 acceptance target remains unmet.

Skill342 has executed source/tool checks. Its later product and adoption results are recorded separately. Neither the new package nor the operated candidate receives a replacement self-score.
""")
(E/'source-change-record.json').write_text(json.dumps({'files':[{'path':n,'beforeBytes':len(before[n].encode()),'afterBytes':(R/n).stat().st_size} for n in names],'preservedSealedScores':True,'rankTarget':'unmet','changedPublicUrl':'https://susuky.github.io/productive-ui/evidence/'},indent=2)+'\n')
print(json.dumps({'updated':names,'machineBytes':len(s.encode()),'humanPageBytes':len(h.encode())}))
