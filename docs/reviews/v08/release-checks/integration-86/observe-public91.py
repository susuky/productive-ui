from pathlib import Path
from datetime import datetime,timezone
import importlib.util,json,xml.etree.ElementTree as ET
A=Path('/home/nvidia/ping/ai-discoverability');O=A/'examples/productive-ui/publication-91';O.mkdir(exist_ok=True)
spec=importlib.util.spec_from_file_location('discoverability',A/'skills/ai-discoverability/scripts/audit.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
base='https://susuky.github.io/productive-ui/'
robots=m.fetch('https://susuky.github.io/robots.txt',timeout=20);groups=m.robots_groups(robots['body']) if robots['status']==200 else []
site=m.fetch(base+'sitemap.xml',timeout=20);assert site['status']==200
urls=[n.text for n in ET.fromstring(site['body']).iter() if n.tag.endswith('}loc')]
pages=[]
for url in urls:
 response=m.fetch(url,timeout=30); report=m.html_report(response,groups,robots)
 checks={'status200':response['status']==200,'canonicalMatches':report['canonical']==[url],'hasTitle':bool(report['title']),'hasDescription':bool(report['description']),'hasServerText':report['server_html_text_characters']>100,'jsonLdValid':bool(report['json_ld']) and all(x['valid_json'] for x in report['json_ld']),'googleIndexable':not report['googlebot_noindex'],'bingIndexable':not report['bingbot_noindex'],'noLocalPreviewLinks':not report['local_preview_links']}
 pages.append({'url':url,'status':response['status'],'finalUrl':response['final_url'],'checks':checks,'observation':report})
 print(url,all(checks.values()),flush=True)
record={'observedAt':datetime.now(timezone.utc).isoformat(),'environment':'Public HTTP responses; initial server HTML, packaged AI Discoverability parser','sourceCommit':'063830c064b47179d944fd048bd0eeb98c9669bc','maintainedRoutes':len(urls),'allPassed':all(all(x['checks'].values()) for x in pages),'pages':pages}
(O/'public-pages.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
artifacts=['evidence/v08/atlas-evolution-85/replay-source/authored-fixture-v2.json','evidence/v08/atlas-evolution-85/replay-source/fixture-state.json','evidence/v08/atlas-evolution-85/replay-source/harness85.py','evidence/v08/ordinary-cold-88/replay-source/scaling-verified.cjs','evidence/v08/ordinary-cold-88/replay-source/matrix.cjs']
public=[]
for path in artifacts:
 url='https://raw.githubusercontent.com/susuky/productive-ui/063830c064b47179d944fd048bd0eeb98c9669bc/'+path
 result=m.fetch(url,timeout=30);public.append({'url':url,'status':result['status'],'bytes':len(result['body'].encode()),'error':result['error'],'truncated':result['truncated']});assert result['status']==200 and not result['truncated']
(O/'published-evidence-links.json').write_text(json.dumps({'observedAt':datetime.now(timezone.utc).isoformat(),'files':public,'allPassed':True},indent=2)+'\n')
for name in ['llms.txt']:
 result=m.fetch(base+name,timeout=30);(O/(name+'.observation.json')).write_text(json.dumps({'url':base+name,'status':result['status'],'characters':len(result['body']),'mentionsWorkGallery':'/work/' in result['body'],'mentionsSkill':'productive-ui' in result['body'],'body':result['body']},ensure_ascii=False,indent=2)+'\n');assert result['status']==200
assert record['allPassed'],[(x['url'],x['checks']) for x in pages if not all(x['checks'].values())]
print('PUBLIC_DISCOVERABILITY_PASS',len(urls),len(public),flush=True)
