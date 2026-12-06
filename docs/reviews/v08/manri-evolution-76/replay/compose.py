from pathlib import Path
import shutil
BASE=Path('docs/reviews/v08/manri-evolution-76')
for d in ['.artifacts/manri-evolution-76','docs/reviews/v08/manri-evolution-76','evidence/v08/manri-evolution-76']:
 Path(d).mkdir(parents=True,exist_ok=True)
for n in ['photography-authored-original.json','photography-followup-original.txt','photography-transfer-followup-export.json']:
 if not (Path('evidence/v08/manri-evolution-76')/n).exists():shutil.copy2(Path('evidence/v08/ordinary-cold-71')/n,Path('evidence/v08/manri-evolution-76')/n)
for route in ['a','b']:
 dest=BASE/('composition-'+route);dest.mkdir(exist_ok=True)
 for n in ['index.html','style.css','app.js']:
  content=(Path('docs/studies/plain-brief-photography/refinement-5')/n).read_text().replace('assets/','../../../../studies/plain-brief-photography/refinement-5/assets/').replace('href="credits.html"','href="../../../../studies/plain-brief-photography/refinement-5/credits.html"')
  (dest/n).write_text(content)

from pathlib import Path
import re,json
BASE=Path('docs/reviews/v08/manri-evolution-76')
plans=[
('01','portrait','個人人像','Portrait','4,800','60 分鐘','1 人','12 張','1 套','生活紀念、個人頭像','個人使用','選人像'),
('02','family','家庭日常','Family','6,800','90 分鐘','2–5 人','20 張','1–2 套','家人相聚、親子紀錄','個人使用','選家庭'),
('03','brand','個人品牌','Personal brand','9,800','120 分鐘','1 人','25 張','2–3 套','官網、社群、專業形象','自有品牌網站與社群','選品牌')]
cards='<div class="service-plans" aria-label="拍攝服務比較">'
for num,id,name,en,price,minutes,people,images,clothes,purpose,usage,choose in plans:
 facts=''.join('<div><dt>'+label+'</dt><dd>'+value+'</dd></div>' for label,value in [('拍攝時間',minutes),('人數',people),('精修照片',images),('服裝',clothes),('適合用途',purpose),('使用範圍',usage)])
 cards+='<article class="service-plan" aria-labelledby="plan-'+id+'"><div class="plan-heading"><span class="table-num">'+num+'</span><h3 id="plan-'+id+'">'+name+'</h3><p class="service-en" lang="en">'+en+'</p></div><p class="plan-price"><span class="currency">NT$</span> '+price+'</p><dl>'+facts+'</dl><button class="button primary" type="button" data-choose-service="'+id+'">'+choose+' <span aria-hidden="true">↗</span></button></article>'
cards+='</div>'
common_css="""
/* Evolution76 composition study: full plans and a compact working surface. */
.service-plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,18em),1fr));gap:2rem;max-width:1512px;margin:auto}
.service-plan{border-top:2px solid var(--accent);min-width:0;display:flex;flex-direction:column}
.plan-heading{padding-top:1.25rem}.plan-heading .table-num{margin:0 0 .4rem}.plan-heading h3{font:500 1.6rem/1.5 var(--serif)}.plan-heading .service-en{font-size:1.5rem}
.plan-price{font-size:1.85rem;line-height:1.3;font-variant-numeric:tabular-nums;margin:1rem 0}.plan-price .currency{display:inline;font-size:.8rem}
.service-plan dl{margin:0 0 1.25rem}.service-plan dl>div{display:flex;flex-wrap:wrap;gap:.25rem .75rem;justify-content:space-between;padding:.75rem 0;border-top:1px solid var(--rule)}
.service-plan dt{font-size:.875rem;color:var(--muted)}.service-plan dd{margin:0;font-size:1rem;max-width:100%;overflow-wrap:anywhere}.service-plan .button{margin-top:auto;width:100%}
.gallery{grid-template-columns:repeat(auto-fit,minmax(min(100%,max(10em,28%)),1fr))}
.photo-card:nth-child(n){padding-top:0}
.card-caption>div{min-width:0}.save-card{flex:0 0 auto;min-width:44px;width:auto;height:auto;min-height:44px;padding:.15em .3em;line-height:1.2}
body.is-inquiry .site-header{display:none}.inquiry.section{padding-top:12px}
.inquiry-heading{display:flex;align-items:center;gap:12px;flex-wrap:nowrap;margin:0 0 20px;padding:0 0 12px;border-bottom:1px solid var(--rule)}
.inquiry-heading h1{font:500 1.125rem/1.4 var(--serif);letter-spacing:0;margin:0}
.inquiry-heading .inquiry-back{flex:none;width:44px;min-height:44px;display:grid;place-items:center;border:1px solid var(--rule);text-decoration:none;font-size:1rem}
.inquiry-heading .draft-menu{margin-inline-start:auto}.inquiry-heading .draft-menu>summary{padding:0 8px;font-size:1.25rem;min-width:44px;justify-content:center;gap:0}
.inquiry-heading .draft-menu>summary span{font-size:inherit}
.inquiry-layout legend{margin-bottom:16px}
@media(max-width:600px){.service-plans{gap:2rem}.services .section-heading{margin-bottom:24px}.service-plan dd{font-size:.9375rem}.inquiry-heading{gap:8px}}
"""
for route in ['a','b']:
 d=BASE/('composition-'+route)
 html=(d/'index.html').read_text()
 html=html.replace('style.css?v=refinement5','style.css?v=composition76'+route).replace('app.js?v=refinement5','app.js?v=composition76'+route).replace('<script src="offline.js" defer></script>','')
 html=html.replace('TAINAN · PORTRAITS & EVERYDAY STORIES','台南｜街巷・家・工作桌').replace('把日子，<br>慢慢留下。','把日子，<br>留在台南。')
 html=html.replace('人像、家庭、個人品牌。<br>在台南，為真實的你留一段光。','人像、家庭、個人品牌。<br>從騎樓的光，走到熟悉的工作桌。')
 html=html.replace('<span>家庭選輯</span>','<span>家庭 · 授權概念選輯</span>')
 html=html.replace('<p class="eyebrow">02 / A SESSION FOR YOU</p><h2 id="services-title">留一段時間，<br>給重要的人與事。</h2>','<h2 id="services-title">拍攝方案</h2>')
 html=html.replace('先選最接近的方案，<br>再把你的想法慢慢填進來。','概念方案・金額均為新臺幣。<br>人數或用途不同，可以在詢問中討論。')
 html=re.sub(r'<div class="comparison-wrap".*?</table></div>',cards,html,flags=re.S)
 menu=re.search(r'<details class="draft-menu".*?</details>',html,re.S).group()
 menu=menu.replace('<summary>草稿選項 <span aria-hidden="true">⋯</span></summary>','<summary aria-label="草稿選項"><span aria-hidden="true">⋯</span></summary>')
 start=html.index('<div class="inquiry-heading">')
 end=html.index('<div class="inquiry-layout">',start)
 html=html[:start]+'<div class="inquiry-heading"><a class="inquiry-back" href="#work" aria-label="回作品選輯">←</a><h1 id="inquiry-title" tabindex="-1">拍攝詢問</h1>'+menu+'</div>\n'+html[end:]
 (d/'index.html').write_text(html)
 js=(d/'app.js').read_text().replace("const isInquiry=location.hash==='#inquiry';","const isInquiry=location.hash==='#inquiry';document.body.classList.toggle('is-inquiry',isInquiry);")
 (d/'app.js').write_text(js)
 css=(d/'style.css').read_text()+common_css
 if route=='b':
  css+="""
/* Contact sheet: photography leads, facts form a left-hand index. */
.hero{grid-template-columns:.65fr 1.5fr;gap:4%;align-items:start}
.hero-copy{padding-top:1.5rem;border-top:3px solid var(--accent)}
.hero h1{font-size:clamp(2.6rem,3.6vw,4rem);line-height:1.35}
.hero-aside{margin-top:2rem;display:block}.hero-aside img{width:100%;max-width:240px;margin-bottom:1rem}.hero-aside .script{font-size:2rem}
.inquiry-layout{grid-template-columns:.75fr 1.3fr;gap:5%}
.inquiry-layout form{grid-column:2;grid-row:1}
.inquiry-preview{grid-column:1;grid-row:1;background:transparent;padding:24px 0;border-top:3px solid var(--accent)}
.summary-photo{margin:0 0 24px}.summary-photo p{margin-inline:0}
@media(max-width:800px){.inquiry-layout{display:flex;flex-direction:column}.inquiry-layout form,.inquiry-preview{width:100%}.inquiry-preview{margin-top:30px}}
@media(max-width:600px){.hero{display:flex;flex-direction:column}.hero-copy{display:grid;grid-template-columns:1fr;order:1;padding-top:0;border-top:0}.hero-photo{order:0;width:100%}.hero h1{font-size:2rem;line-height:1.5;margin-top:8px}.hero-copy .eyebrow{display:block}.hero-aside{display:none}.hero .button{width:max-content}.hero-description{margin-bottom:18px}.hero-photo figcaption{display:flex}}
"""
 (d/'style.css').write_text(css)
print('Two complete compositions ready.')
