from pathlib import Path
from datetime import datetime,timezone
import json,re
from html import escape
from urllib.parse import urljoin
from bs4 import BeautifulSoup
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/integration-80/discovery-source';E.mkdir(parents=True,exist_ok=True)
changed=[]
def put(rel,text):
 p=R/rel;old=p.read_text()
 if old==text:return
 target=E/'before'/rel;target.parent.mkdir(parents=True,exist_ok=True);assert not target.exists(),target
 target.write_text(old);p.write_text(text);changed.append(rel)
home=R/'docs/index.html';s=home.read_text();assert '<a href="#work">The work</a>' in s
put('docs/index.html',s.replace('<a href="#work">The work</a>','<a href="work/">The work</a>'))
p=R/'docs/sitemap.xml';s=p.read_text()
for route in ['work/','studies/plain-brief-photography/']:
 url='https://susuky.github.io/productive-ui/'+route
 assert url not in s
 s=s.replace('</urlset>','  <url><loc>'+url+'</loc><lastmod>'+datetime.now(timezone.utc).date().isoformat()+'</lastmod></url>\n</urlset>')
put('docs/sitemap.xml',s)
p=R/'docs/llms.txt';s=p.read_text()
s=s.replace('## Start\n','## Start\n\n- [Working UI gallery](https://susuky.github.io/productive-ui/work/): Ten working interfaces and daily-product redesigns, grouped by task with direct project links.\n')
s=s.replace('## Discoverability case\n','- [Photography from an ordinary request](https://susuky.github.io/productive-ui/studies/plain-brief-photography/): MANRI, an interactive photography example with complete service plans, ordered reference selection, editable enquiries and portable drafts.\n\n## Discoverability case\n')
put('docs/llms.txt',s)
p=R/'docs/studies/plain-brief-photography/index.html';s=p.read_text()
title='慢日攝影網站範例 — Productive UI'
description='由 Productive UI 製作的可操作攝影網站範例：瀏覽拍攝方向、比較完整方案、選擇參考照片，編輯、保存並交付拍攝詢問。'
canonical='https://susuky.github.io/productive-ui/studies/plain-brief-photography/'
image='https://susuky.github.io/productive-ui/assets/social.png'
s=re.sub(r'<title>.*?</title>','<title>'+title+'</title>',s,count=1,flags=re.S)
s=re.sub(r'<meta name="description" content="[^"]*">','<meta name="description" content="'+description+'">',s,count=1)
assert 'rel="canonical"' not in s
meta='\n<link rel="canonical" href="'+canonical+'">\n<meta name="robots" content="index,follow,max-image-preview:large">\n'
for prop,val in [('og:type','website'),('og:site_name','Productive UI'),('og:title',title),('og:description',description),('og:url',canonical),('og:image',image),('og:image:alt','Productive UI working interface examples')]:meta+='<meta property="'+prop+'" content="'+escape(val,quote=True)+'">\n'
for name,val in [('twitter:card','summary_large_image'),('twitter:title',title),('twitter:description',description),('twitter:image',image)]:meta+='<meta name="'+name+'" content="'+escape(val,quote=True)+'">\n'
schema={'@context':'https://schema.org','@type':'WebPage','@id':canonical+'#example','name':title,'description':description,'url':canonical,'isPartOf':{'@type':'WebSite','name':'Productive UI','url':'https://susuky.github.io/productive-ui/'}}
meta+='<script type="application/ld+json">'+json.dumps(schema,ensure_ascii=False)+'</script>\n'
put('docs/studies/plain-brief-photography/index.html',s.replace('</head>',meta+'</head>',1))
p=R/'docs/work/index.html';s=p.read_text();soup=BeautifulSoup(s,'html.parser');node=soup.select_one('script[type="application/ld+json"]');data=json.loads(node.string)
data['mainEntity']={'@type':'ItemList','itemListElement':[{'@type':'ListItem','position':i+1,'name':a.select_one('h2').get_text(' ',strip=True),'url':urljoin('https://susuky.github.io/productive-ui/work/',a['href'])} for i,a in enumerate(soup.select('.work-card > a'))]}
put('docs/work/index.html',s.replace(str(node.string),json.dumps(data,ensure_ascii=False,separators=(',',':')),1))
(E/'changes.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'changed':changed,'indexablePages':21,'workEntries':10},indent=2)+'\n')
print(json.dumps({'changed':changed,'indexablePages':21}))
