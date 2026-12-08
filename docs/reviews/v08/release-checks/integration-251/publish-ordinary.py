from pathlib import Path
from PIL import Image
from html import escape
import json,re,shutil
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/ordinary-refinement-246'
E=R/'evidence/v08/ordinary-refinement-246'
W=R/'docs/reviews/v08/release-checks/integration-251'
P=R/'evidence/v08/release-checks/integration-251'
G='https://github.com/susuky/productive-ui/blob/main/'
S='https://susuky.github.io/productive-ui'
pairs=json.loads((D/'artifact-map.json').read_text())['matchedImages']
validation=json.loads((E/'validation-summary.json').read_text())
assert len(pairs)==18 and validation['completed']==37
assets=D/'assets';assets.mkdir(exist_ok=True)
style=re.search(r'<style>(.*?)</style>',(R/'docs/reviews/v08/borrowed-evolution-243/index.html').read_text(),re.S).group(1)
names={'stillwork':'Stillwork','morrow':'Morrow Press','frame':'留白 Frame Studio','photography':'慢日 MANRI','bookshop':'頁邊 Bookshop','plain-handoff':'MANRI inquiry handoff'}
changes={
'stillwork':'Document headings keep their native levels. The outline is directly reachable on a phone, and each downloaded reply retains its own recorded time.',
'morrow':'The full production form has room to work. The phone action bar keeps the quote and Save together, and Compare reveals the complete price breakdown.',
'frame':'The original filename sits beside the existing photo action. The queue names the work still awaiting pickup.',
'photography':'The opening photograph now leads with the family work. Existing images and their attributions remain in the collection.',
'bookshop':'The book cover keeps its proportions in the detail view. The same layout correction ships in the portable offline package.',
'plain-handoff':'Plain inquiries use the existing email action. Inquiries carrying original images use the complete EML download.'
}
routes={'stillwork':'../../../demo/?scene=inbox&amp;mode=after','morrow':'../../../studies/morrow-press/','frame':'../../../studies/frame-studio/','photography':'../../../studies/plain-brief-photography/','bookshop':'../../../studies/plain-brief-bookshop/refinement-18/','plain-handoff':'../../../studies/plain-brief-photography/'}
sections=[]
copied=[]
for pair in pairs:
    product=pair['product'];width=pair['width'];figures=[]
    for phase in ['before','after']:
        source=R/pair[phase];target=assets/f'{product}-{width}-{phase}{source.suffix}'
        shutil.copy2(source,target)
        with Image.open(source) as im:w,h=im.size
        assert w==width
        copied.append({'source':str(source.relative_to(R)),'published':str(target.relative_to(R)),'width':w,'height':h})
        figures.append(f'<figure><figcaption>{phase.title()} · {w} × {h}</figcaption><a href="assets/{target.name}"><img src="assets/{target.name}" width="{w}" height="{h}" alt="{escape(names[product])}, {phase}, {w} pixels wide" loading="lazy"></a></figure>')
    label='Desktop' if width==1440 else ('Phone' if width==390 else 'Narrow phone')
    introduction=f'<p>{escape(changes[product])} <a href="{routes[product]}">Open {escape(names[product])}</a></p>' if width==1440 else ''
    sections.append(f'<section id="{product}-{width}"><h2>{escape(names[product])} · {label}</h2>{introduction}<div class="pair{" phone" if width<640 else ""}">{"".join(figures)}</div></section>')
navigation=''.join(f'<a href="#{p}-1440">{escape(names[p])}</a>' for p in names)
page=f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Five working products, refined — Productive UI 246</title>
<meta name="description" content="Eighteen native before-and-after pairs: document navigation, book details, photographer inquiries, print jobs and framing work.">
<meta name="robots" content="noindex,follow"><link rel="canonical" href="{S}/reviews/v08/ordinary-refinement-246/">
<link rel="stylesheet" href="../../../site.css"><style>{style}</style></head><body><main>
<header><a href="../../../work/">Productive UI · The work</a><a href="../../../evidence/">Evidence</a></header>
<h1>The details of daily work.</h1><p class="lead">Five products, refined through complete native tasks.</p>
<nav aria-label="Compared products">{navigation}</nav>
{''.join(sections)}
<section><h2>Operated results.</h2><p>The selected final run contains 37 completed cases, 925 checks, 50 audited states with no findings, 74 text-enlargement trials and no page errors. It includes 1440, 390 and 320 px workspaces, original attachments, edits, save and reopen, and the complete portable bookshop.</p>
<p>The images above are the original native screenshots. Every earlier attempt and its observations remain beside the selected results. This refinement introduces no new review score.</p>
<p class="actions"><a href="{G}docs/reviews/v08/ordinary-refinement-246/HANDOFF.md">Changes and complete handoff</a><a href="{G}evidence/v08/ordinary-refinement-246/validation-summary.json">Selected native results</a><a href="{G}docs/reviews/v08/ordinary-refinement-246/artifact-map.json">Every screenshot and run</a></p></section>
</main></body></html>'''
(D/'index.html').write_text(page)
(P/'gallery246-images.json').write_text(json.dumps(copied,ensure_ascii=False,indent=2)+'\n')
posters={
'morrow':E/'native-run-2/after-morrow-1440/01-full-print-job.jpg',
'frame':E/'native-run-1/after-frame-1440/03-completed-native-edit.jpg',
'photography':E/'native-run-1/after-photography-1440/01-home-first.jpg',
'stillwork':E/'native-run-1/after-stillwork-1440/02-full-conversation.jpg'
}
poster_dir=R/'docs/work/assets/ordinary-246';poster_dir.mkdir(exist_ok=True)
work=R/'docs/work/index.html';text=work.read_text()
for product,source in posters.items():
    target=poster_dir/f'{product}-1440.jpg';shutil.copy2(source,target)
    with Image.open(source) as im:w,h=im.size
    pattern=rf'src="assets/ordinary-238/{product}-1440.jpg" width="\d+" height="\d+"'
    text,count=re.subn(pattern,f'src="assets/ordinary-246/{target.name}" width="{w}" height="{h}"',text)
    assert count==1,(product,count)
text=text.replace('MANRI pairs a Tainan street photograph with a portrait studio composition','MANRI leads with a family photograph beside its quiet editorial composition')
work.write_text(text)
for filename,zh in [('README.md',False),('README.zh-TW.md',True)]:
    path=R/filename;value=path.read_text()
    needle='[完整作品集]' if zh else 'The [full gallery]'
    addition=('[最新原生前後對比](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-246/)：五個作品的 18 組桌面與手機畫面，含文件大綱、書籍詳情、攝影詢問與製作工作區；refinement246 的 37 組實測已完成，前輪封存評分仍標示其確切受評版本。\n\n' if zh else '[Latest native before/after](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-246/): 18 desktop and phone pairs across five products, including document navigation, book details, photography inquiries and production workspaces. Refinement246 completes 37 operated cases; sealed review scores retain their exact reviewed inputs.\n\n')
    assert value.count(needle)==1;path.write_text(value.replace(needle,addition+needle))
llms=R/'docs/llms.txt';value=llms.read_text()
start=value.index('## Working products');end=value.index('## Independent results and scope')
part=value[start:end].replace('refinement238.','refinement246.').replace('date refinement233.','refinement246, retaining date refinement233.')
part+='[Latest five-product comparison](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-246/): 18 native pairs across 1440, 390 and 320 px; 37 operated cases, 925 checks and 74 text-enlargement trials. The linked cold242 review retains its earlier 238/233 input versions.\n\n'
llms.write_text(value[:start]+part+value[end:])
evidence=R/'docs/evidence/index.html';value=evidence.read_text()
needle='<li><strong>借物所243</strong>'
addition=f'<li><strong>Five products246</strong> — document outline hierarchy and reply times, proportional book details, family photography, direct inquiry handoff, complete print production and quiet original filenames. The selected final runs complete 37 native cases and 925 checks, including 74 text-enlargement trials. <a href="../reviews/v08/ordinary-refinement-246/">Eighteen native before-and-after pairs</a> · <a href="{G}docs/reviews/v08/ordinary-refinement-246/HANDOFF.md">Complete source and retained attempts</a>.</li>\n'
assert value.count(needle)==1;value=value.replace(needle,addition+needle)
match=re.search(r'<script type="application/ld\+json">(.*?)</script>',value,re.S);schema=json.loads(match.group(1));schema['citation'].append(G+'docs/reviews/v08/ordinary-refinement-246/HANDOFF.md')
value=value[:match.start(1)]+json.dumps(schema,ensure_ascii=False,separators=(',',':'))+value[match.end(1):];evidence.write_text(value)
register=R/'docs/reviews/v08/README.md';value=register.read_text();lines=value.splitlines(True);lines.insert(2,'\n[Five-product refinement246: native comparison gallery](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-246/) · [Complete handoff](ordinary-refinement-246/HANDOFF.md).\n');register.write_text(''.join(lines))
print(json.dumps({'galleryPairs':len(pairs),'originalImages':len(copied),'updatedPosters':len(posters),'nativeCases':validation['completed']}))
