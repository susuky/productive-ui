from pathlib import Path
import json
root=Path('/home/nvidia/ping/productive-ui')
out=root/'scripts/fixtures/diagram-adapters'
svg='''<svg xmlns="http://www.w3.org/2000/svg" width="1060" height="450" viewBox="0 0 1060 450" role="img" aria-labelledby="title desc">
<title id="title">The route from a draft to publication</title>
<desc id="desc">Draft enters editorial review. Approval publishes it. Changes return to review.</desc>
<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#59695e"/></marker></defs>
<style>svg{background:#f7f5ef;font-family:Arial,sans-serif}rect{fill:#fffdf7;stroke:#b4beb0;stroke-width:1.5}text{fill:#233d32;font-size:20px}path[data-diagram-edge]{fill:none;stroke:#59695e;stroke-width:2;marker-end:url(#arrow)}.edge-label{font-size:16px;fill:#59695e}.number{font-size:12px;letter-spacing:2px;fill:#6b796e}</style>
<g data-diagram-node="draft" id="draft"><rect x="80" y="90" width="220" height="90" rx="12"/><text x="100" y="117" class="number">01</text><text x="100" y="150">Draft</text></g>
<g data-diagram-node="review" id="review"><rect x="420" y="90" width="220" height="90" rx="12"/><text x="440" y="117" class="number">02</text><text id="review-title" x="440" y="150">Editorial review</text></g>
<g data-diagram-node="published" id="published"><rect x="760" y="90" width="220" height="90" rx="12"/><text x="780" y="117" class="number">03</text><text x="780" y="150">Published</text></g>
<g data-diagram-node="changes" id="changes"><rect x="420" y="310" width="220" height="90" rx="12"/><text x="440" y="337" class="number">REVISION</text><text x="440" y="370">Changes</text></g>
<path data-diagram-edge="submit" data-source="draft" data-target="review" id="submit" d="M300 135H420"/>
<path data-diagram-edge="approve" data-source="review" data-target="published" id="approve" d="M640 135H760"/>
<path data-diagram-edge="request" data-source="review" data-target="changes" id="request" d="M530 180V310"/>
<path data-diagram-edge="resubmit" data-source="changes" data-target="review" id="resubmit" d="M420 355H350V215H460V180"/>
<text data-diagram-label="approve-label" data-owner="approve" x="660" y="115" class="edge-label">Approve</text>
<text data-diagram-label="request-label" data-owner="request" x="550" y="253" class="edge-label">Request changes</text>
<text data-diagram-label="resubmit-label" data-owner="resubmit" x="245" y="285" class="edge-label">Resubmit</text>
</svg>
'''
(out/'editorial-publication.svg').write_text(svg)
bad=svg.replace('x="760" y="90" width="220"','x="510" y="90" width="220"').replace('id="review-title" x="440"','id="review-title" x="980"').replace('data-target="review" id="resubmit"','data-target="absent" id="resubmit"').replace('id="submit" d="M300 135H420"','id="submit" d="M300 135L530 355L420 135"')
(out/'editorial-publication-bad.svg').write_text(bad)
edges='\n'.join(line for line in svg.splitlines() if line.startswith('<path data-diagram-edge='))
edges=edges.replace('data-diagram-edge=','data-original-edge=')
html='''<!doctype html><html lang="en"><meta charset="utf-8"><title>A clear publication route</title>
<style>
html{font-size:16px}body{margin:0;background:#f7f5ef;color:#233d32;font-family:Arial,sans-serif;padding:28px}
h1{font-size:28px;letter-spacing:-.7px;margin:0 0 12px}p{max-width:62ch;line-height:1.6}
.stage{position:relative;width:1060px;height:450px;transform:scale(.75);transform-origin:top left}
.node{box-sizing:border-box;position:absolute;width:220px;height:90px;background:#fffdf7;border:1.5px solid #b4beb0;border-radius:12px;padding:16px 20px}
.node h2{font-size:20px;margin:10px 0 0}.node small{font-size:12px;letter-spacing:2px;color:#6b796e}
#draft{left:80px;top:90px}#review{left:420px;top:90px}#published{left:760px;top:90px}#changes{left:420px;top:310px}
svg{position:absolute;inset:0}path[data-original-edge]{fill:none;stroke:#59695e;stroke-width:2;marker-end:url(#arrow)}
</style><body><h1>A clear route from draft to release.</h1><p>Approval publishes the draft. Requested changes return to the same review.</p><figure class="stage" aria-label="Publication workflow">
<svg xmlns="http://www.w3.org/2000/svg" width="1060" height="450" viewBox="0 0 1060 450">
<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#59695e"/></marker></defs>'''+edges+'''</svg>
<article class="node" id="draft"><small>01</small><h2>Draft</h2></article>
<article class="node" id="review"><small>02</small><h2>Editorial review</h2></article>
<article class="node" id="published"><small>03</small><h2>Published</h2></article>
<article class="node" id="changes"><small>REVISION</small><h2>Changes</h2></article>
</figure></body></html>
'''
(out/'editorial-publication.html').write_text(html)
model={'id':'publication','viewport':{'width':1000,'height':650},'nodes':[{'id':n,'selector':'#'+n,'labelSelector':'#'+n+' h2'} for n in ['draft','review','published','changes']],'edges':[{'id':i,'selector':'#'+i,'source':a,'target':b} for i,a,b in [('submit','draft','review'),('approve','review','published'),('request','review','changes'),('resubmit','changes','review')]]}
(out/'editorial-publication.map.json').write_text(json.dumps(model,ensure_ascii=False,indent=2)+'\n')
print('Created 4 authored fixtures; one SVG contains deliberate defects; HTML has no diagram annotations.')
