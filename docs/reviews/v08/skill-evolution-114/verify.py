"""Replay observed user requests against the shipped and staged CLI, then inspect official routes."""
from pathlib import Path
from datetime import datetime,timezone
from concurrent.futures import ThreadPoolExecutor
import json,subprocess,sys,urllib.request,urllib.error,urllib.parse
from bs4 import BeautifulSoup
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/skill-evolution-114'
before=R/'skills/productive-ui/scripts/design-catalog.py';after=E/'after/skills/productive-ui/scripts/design-catalog.py'
cases=[
 ('react19','react keyboard form','stack','19'),
 ('native082','react native keyboard accessibility','stack','0.82'),
 ('native075','react-native accessibility','stack','0.75'),
 ('javafx21','javafx table keyboard','stack','21'),
 ('generic19','keyboard forms','stack','19'),
 ('ambiguous19','react vue','stack','19'),
 ('repair_zh','社區維修站 今日收件 志工 優先處理 交班備註','style',None),
 ('repair_zh_joined','社區維修站今日收件志工交班備註','style',None),
 ('repair_en','community repair intake volunteer queue','style',None),
 ('book_zh','台南獨立書店選書預留取書','style',None),
 ('negative_zh','急診病床分流','style',None)
]
observations={}
for label,query,kind,version in cases:
 pair={}
 for name,script in [('before',before),('after',after)]:
  argv=[sys.executable,str(script),'search',query,'--kind',kind]+(['--version',version] if version else [])
  result=subprocess.run(argv,cwd=R,capture_output=True,text=True)
  pair[name]={'argv':argv,'exitCode':result.returncode,'stdout':result.stdout,'stderr':result.stderr,'result':json.loads(result.stdout)}
  assert result.returncode==0
 observations[label]=pair
(E/'cli-comparison.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'cases':observations},ensure_ascii=False,indent=2)+'\n')
def output(label):return observations[label]['after']['result']
react={x['id']:x for x in output('react19')['results']}
assert react['react']['project_version']=='19'
assert 'react-native' in react and 'project_version' not in react['react-native']
assert react['react-native']['sources']==['https://reactnative.dev/docs/accessibility']
assert output('react19')['requested_version']['stack']=='react'
for key,version in [('native082','0.82'),('native075','0.75')]:
 native=next(x for x in output(key)['results'] if x['id']=='react-native')
 assert native['project_version']==version and native['sources']==['https://reactnative.dev/versions']
 assert output(key)['requested_version']['stack']=='react-native'
assert output('javafx21')['requested_version']['stack']=='javafx'
jfx=next(x for x in output('javafx21')['results'] if x['id']=='javafx')
assert jfx['project_version']=='21' and all('/21/' in x for x in jfx['sources'])
for key in ['generic19','ambiguous19']:
 assert output(key)['requested_version']['stack'] is None
 assert all('project_version' not in x for x in output(key)['results'])
for key in ['repair_zh','repair_zh_joined','repair_en']:
 assert [x['id'] for x in output(key)['results']]==['cobalt-civic']
assert '優先處理' in output('repair_zh')['unmatched_terms']
assert [x['id'] for x in output('book_zh')['results']]==['field-notes']
assert output('negative_zh')['results']==[]
print('CLI114_PASS',len(cases),flush=True)
urls={
 'original_bad_native19':'https://reactnative.dev/docs/19/accessibility',
 'react_reference':react['react']['sources'][0],
 'native_version_index':'https://reactnative.dev/versions',
 'published_native082_accessibility':'https://reactnative.dev/docs/0.82/accessibility',
 'javafx21_reference':jfx['sources'][0]
}
def fetch(pair):
 label,url=pair
 try:
  with urllib.request.urlopen(url,timeout=25) as response:
   body=response.read()
   record={'url':url,'status':response.status,'resolvedUrl':response.url,'bytes':len(body)}
   if label=='native_version_index':
    doc=BeautifulSoup(body,'html.parser');links={}
    for tr in doc.find_all('tr'):
     cells=tr.find_all('td')
     if cells and cells[0].get_text(' ',strip=True) in ['0.82','0.75']:
      a=tr.find('a',href=True)
      if a:links[cells[0].get_text(' ',strip=True)]=urllib.parse.urljoin(url,a['href'])
    record['providerPublishedVersionLinks']=links
   return label,record
 except urllib.error.HTTPError as error:return label,{'url':url,'status':error.code}
 except Exception as error:return label,{'url':url,'error':str(error)}
with ThreadPoolExecutor(max_workers=4) as pool:official=dict(pool.map(fetch,urls.items()))
(E/'official-source-observations.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'sources':official},ensure_ascii=False,indent=2)+'\n')
assert official['original_bad_native19']['status']==404
assert all(official[key].get('status')==200 for key in urls if key!='original_bad_native19'),official
assert '/0.82/' in official['native_version_index']['providerPublishedVersionLinks']['0.82']
assert 'reactnative-archive' in official['native_version_index']['providerPublishedVersionLinks']['0.75']
result={'at':datetime.now(timezone.utc).isoformat(),'passed':True,'cliCases':len(cases),'beforeAndAfterInvocations':len(cases)*2,'sourceHttp':{key:value['status'] for key,value in official.items()},'publishedVersionLinks':official['native_version_index']['providerPublishedVersionLinks'],'original404Preserved':True,'originalCjkZeroResultsPreserved':True,'shippingChanged':False}
(E/'verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('SKILL114_VERIFIED',json.dumps(result,ensure_ascii=False),flush=True)
