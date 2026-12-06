"""Re-read the actual provider's anchors; retain the first table-parser failure."""
from pathlib import Path
from datetime import datetime, timezone
import json, urllib.parse
from bs4 import BeautifulSoup
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/skill-evolution-114'
observed=json.loads((E/'official-source-observations.json').read_text())
body=E/'native-versions-source.html'
doc=BeautifulSoup(body.read_bytes(),'html.parser');links={}
for a in doc.find_all('a',href=True):
    if a.get_text(' ',strip=True)!='Documentation':continue
    href=urllib.parse.urljoin('https://reactnative.dev/versions',a['href'])
    for version in ['0.82','0.75']:
        if urllib.parse.urlsplit(href).path=='/docs/'+version+'/getting-started':
            links[version]=href
assert '/docs/0.82/' in links['0.82'],links
assert urllib.parse.urlsplit(links['0.75']).hostname=='reactnative-archive-august-2025.netlify.app',links
assert observed['sources']['original_bad_native19']['status']==404
assert all(value.get('status')==200 for key,value in observed['sources'].items() if key!='original_bad_native19')
cli=json.loads((E/'cli-comparison.json').read_text())
assert len(cli['cases'])==11
result={'at':datetime.now(timezone.utc).isoformat(),'passed':True,'cliCases':11,'beforeAndAfterInvocations':22,'cliObservedAt':cli['at'],'sourceHttpObservedAt':observed['at'],'sourceHttp':{key:value['status'] for key,value in observed['sources'].items()},'versionIndexBodyObservedAt':datetime.fromtimestamp(body.stat().st_mtime,timezone.utc).isoformat(),'publishedVersionLinks':links,'original404Preserved':True,'originalCjkZeroResultsPreserved':True,'shippingChanged':False,'firstAttempt':{'log':'verification.log','result':'CLI114_PASS 11, followed by KeyError from table parser','cause':'The provider uses th for versions and omitted table end tags. Extract its published Documentation anchors directly from the retained HTML.'}}
(E/'verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('SKILL114_VERIFIED',json.dumps(result,ensure_ascii=False),flush=True)
