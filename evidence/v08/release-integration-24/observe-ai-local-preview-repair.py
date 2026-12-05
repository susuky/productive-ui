from pathlib import Path
from datetime import datetime,timezone
import importlib.util,json,subprocess,urllib.request,shutil
pui=Path('/home/nvidia/ping/productive-ui')
repo=Path('/home/nvidia/ping/ai-discoverability')
out=repo/'examples/productive-ui/publication-24'
spec=importlib.util.spec_from_file_location('discoverability_audit',repo/'skills/ai-discoverability/scripts/audit.py')
audit=importlib.util.module_from_spec(spec);spec.loader.exec_module(audit)
url='https://susuky.github.io/productive-ui/cases/'
before=subprocess.check_output(['git','show','30618517c06e83e094aae76712bcd64a9c007d35:docs/cases/index.html'],cwd=pui,text=True)
with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'AI-Discoverability-Case-Observation/1.0'}),timeout=30) as response:
 after=response.read().decode('utf-8');status=response.status;final=response.url
assert status==200
observations=[]
for phase,body in [('before',before),('after',after)]:
 (out/f'cases-{phase}.html').write_text(body)
 page=audit.html_report({'body':body,'final_url':url,'headers':{}},[],{'status':404,'truncated':False})
 observations.append({'phase':phase,'localPreviewLinks':page['local_preview_links'],'fullSizeImageLinks':[x['url'] for x in page['links'] if x['href'].endswith('.png')],'serverHtmlTextCharacters':page['server_html_text_characters']})
assert len(observations[0]['localPreviewLinks'])==1,observations[0]
assert observations[1]['localPreviewLinks']==[],observations[1]
record={'observedAt':datetime.now(timezone.utc).isoformat(),'method':'Parse the exact prior committed publication HTML and the actual current public response with the same audit implementation. No external linked URL is fetched.','beforeSource':'https://github.com/susuky/productive-ui/blob/30618517c06e83e094aae76712bcd64a9c007d35/docs/cases/index.html','afterUrl':url,'afterFinalUrl':final,'afterHttpStatus':status,'afterRelease':'9ac80506b0fd67062ea0a911fbcbab5e967eab2d','observations':observations}
(out/'local-preview-comparison.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
report=audit.audit('https://susuky.github.io/productive-ui/',max_pages=18,timeout=15)
(out/'live-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
(out/'live-audit.md').write_text(audit.markdown(report))
for name in ['release-9ac805.json','indexnow-dispatch-9ac805.json','indexnow-response-9ac805.json','google-ui-followup-20261205-24.json']:
 shutil.copy2(pui/'docs/discoverability/published'/name,out/name)
print(json.dumps({'matchedLocalPreviewLinksBefore':len(observations[0]['localPreviewLinks']),'matchedLocalPreviewLinksAfter':len(observations[1]['localPreviewLinks']),'livePages':report['coverage']['fetched_pages'],'findings':report['findings'],'searchOutcomes':report['search_outcomes']},ensure_ascii=False))
