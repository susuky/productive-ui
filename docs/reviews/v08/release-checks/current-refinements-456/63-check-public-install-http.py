"""Install the public Skill branch and inspect the published selected pages."""
from pathlib import Path
from html.parser import HTMLParser
import datetime,json,subprocess,sys,urllib.request,urllib.parse
root=Path.cwd();r=root/'docs/reviews/v08/release-checks/current-refinements-456';e=root/'evidence/v08/release-checks/current-refinements-456';a=root/'.artifacts/current-refinements-456/final-publication'
ci=json.loads((e/'62-publication-ci.json').read_text());assert ci['ready'],'Observe existing workflows until all three succeed.'
assert len(sys.argv) in (1,3),'Pass both the selected publication and landing receipt.'
selectionPath=Path(sys.argv[1]) if len(sys.argv)==3 else r/'FINAL-PRODUCT-SELECTION.json'
landingPath=Path(sys.argv[2]) if len(sys.argv)==3 else e/'37-selected-landing.json'
selection=json.loads(selectionPath.read_text())
skill=json.loads((r/'FINAL-SKILL496-INPUT.json').read_text());assert skill['candidate']==496
installReceipt=e/'63-public-install.json';installRoot=a/'public-install496'
if installReceipt.exists():
    installed=json.loads(installReceipt.read_text());assert installed['passed'],'Inspect the retained failed install before choosing a correction.'
else:
    assert not installRoot.exists(),'Observe the existing installation directory/process; do not start another install.'
    installRoot.mkdir(parents=True)
    command=['npx','--yes','skills','add','susuky/productive-ui#skill','--skill','productive-ui','--agent','codex','--yes','--copy','--no-gitignore']
    with (a/'public-install.log').open('xb') as stream:
        result=subprocess.run(command,cwd=installRoot,stdout=stream,stderr=subprocess.STDOUT,timeout=900)
    installed={'observedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'commit':ci['commit'],'candidate':496,'command':command,'exitCode':result.returncode,'scope':'isolated project','passed':False}
    if result.returncode==0:
        package=installRoot/'.agents/skills/productive-ui';assert package.is_dir()
        expected={row['relativePath']:row for row in skill['copyFiles']}
        actual={p.relative_to(package).as_posix() for p in package.rglob('*') if p.is_file()}
        comparisons=[{'path':name,'bytes':(package/name).stat().st_size,'completeBytesEqual':(package/name).read_bytes()==(root/row['source']).read_bytes()} for name,row in expected.items() if (package/name).is_file()]
        installed.update({'files':len(actual),'expectedFiles':len(expected),'missing':sorted(set(expected)-actual),'unexpected':sorted(actual-set(expected)),'comparisons':comparisons,'bytes':sum(x['bytes'] for x in comparisons)})
        installed['passed']=actual==set(expected) and all(x['completeBytesEqual'] for x in comparisons) and len(actual)==68
    installReceipt.write_text(json.dumps(installed,indent=2)+'\n')
    assert installed['passed'],installed
class Page(HTMLParser):
    def __init__(self):super().__init__();self.canonical=[];self.robots=[];self.links=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='link' and a.get('rel')=='canonical':self.canonical.append(a.get('href'))
        if tag=='meta' and a.get('name','').lower()=='robots':self.robots.append(a.get('content',''))
        if tag=='a' and 'href' in a:self.links.append(a['href'])
site='https://susuky.github.io/productive-ui/'
observations=[]
def get(url,expected_statuses=(200,)):
    req=urllib.request.Request(url,headers={'User-Agent':'productive-ui-publication-check','Cache-Control':'no-cache'})
    try:response=urllib.request.urlopen(req,timeout=45)
    except urllib.error.HTTPError as error:
        if error.code not in expected_statuses:raise
        response=error
    with response:
        body=response.read();observations.append({'url':url,'status':response.status,'bytes':len(body),'contentType':response.headers.get('Content-Type'),'finalUrl':response.url})
        assert response.status in expected_statuses
        return body
report={'observedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'commit':ci['commit'],'selection':[{'id':x['id'],'release':x['release']} for x in selection['current']],'requests':observations,'passed':False}
try:
    home=get(site).decode();script=get(site+'site.js').decode()
    page=Page();page.feed(home);assert site in page.canonical
    assert not any('noindex' in value.lower() for value in page.robots)
    assert 'susuky/productive-ui#skill' in home
    stages=json.loads(landingPath.read_text())['stages'];images=[];imageBodies={}
    for stage in stages.values():
        assert stage['sourceRelease'] in script
        for key in ['image','mobileImage']:
            relative=stage[key]
            if relative in images:continue
            images.append(relative);body=get(site+relative);imageBodies[relative]=body
            assert body==(root/'docs'/relative).read_bytes(),relative
    report['selectedImagesCompleteBytesEqual']=len(images)
    studies=[];studyImages=[]
    for item in selection['current']:
        pub=item['publication'];url=site+'cases/'+pub['study']['slug']+'/'
        html=get(url).decode();parsed=Page();parsed.feed(html)
        assert url in parsed.canonical,url
        assert not any('noindex' in value.lower() for value in parsed.robots)
        expected=[x['href'] for x in pub['evidence']]
        absent=[href for href in expected if href not in html and href.replace('/blob/main/','/blob/'+ci['commit']+'/') not in html]
        assert not absent,{'missingCurrentEvidenceLinks':absent}
        assert pub['study']['headline'] in html
        for key in ['desktop','phone'] if 'views' in item else []:
            view=next(view for view in item['views'] if view['id']==pub['study'][key])
            relative='cases/'+view['after']
            assert view['after'] in html,relative
            if relative not in imageBodies:imageBodies[relative]=get(site+relative)
            assert imageBodies[relative]==(root/'docs'/relative).read_bytes(),relative
            studyImages.append({'product':item['id'],'viewport':key,'view':view['id'],'url':site+relative,'completeBytesEqual':True})
        studies.append({'url':url,'sourceRelease':item['release'],'currentEvidenceLinks':len(expected),'canonical':parsed.canonical,'staticContentPresent':True})
    robots_url=urllib.parse.urljoin(site,'/robots.txt')
    get(robots_url,expected_statuses=(200,404))
    robots_response=observations[-1]
    report['originRobots']={'url':robots_url,'status':robots_response['status'],'interpretation':'no robots.txt crawl restrictions for Google' if robots_response['status']==404 else 'published origin policy','ruleEvaluation':'HTTP status only; deployed 200 rules require the discoverability audit','source':'https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec'}
    sitemap=get(site+'sitemap.xml').decode()
    for study in studies:assert study['url'] in sitemap
    for relative in ['SKILL.md','scripts/capture-design.mjs']:
        raw='https://raw.githubusercontent.com/susuky/productive-ui/skill/skills/productive-ui/'+relative
        assert get(raw)==(root/'skills/productive-ui'/relative).read_bytes(),relative
    report['studyImages']=studyImages;report['uniqueImageBodiesCompared']=len(imageBodies)
    report['studies']=studies;report['installReceipt']=installReceipt.relative_to(root).as_posix();report['passed']=True
except BaseException as error:
    report['error']=str(error);raise
finally:
    report['finishedAt']=datetime.datetime.now(datetime.timezone.utc).isoformat()
    with (e/'63-http-observations.jsonl').open('a') as stream:stream.write(json.dumps(report)+'\n')
    (e/'63-public-http.json').write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps({k:v for k,v in report.items() if k!='requests'}),flush=True)
