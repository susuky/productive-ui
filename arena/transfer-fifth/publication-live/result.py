import json,datetime,collections,re
from pathlib import Path
def read(f):return json.loads(Path(f).read_text())
issues=read('audit-issues.json')+read('http/errors.json')+read('sitemap-errors.json')
def expect(valid,name):
 if not valid:issues.append(name)
deploy='0c400b382d7014832b0d19bf5c8dcd0a882a33a6'
base='https://susuky.github.io/productive-ui/'
study=base+'arena/transfer-fifth-study.html'
visible=read('visible-site.json');static=read('static-site.json');paths=read('crawl-no-js.json');links=read('links.json');extras=read('source-links.json');trees=read('raw-trees.json');dl=read('downloads.json');issues.extend(dl['issues']);audio=read('audio-twelve.json');obs=read('observations.json');src=read('source-and-keys.json')
expect(len(visible)==len(static)==len({i['requested'] for i in visible})==61 and all(q['status']==200 and q['canonical']==q['requested']==q['staticCanonical'] and 'noindex' not in str(q.get('robots')) and q['body'] and not q['pe'] for q in visible) and all(q['status']==200 and q['body'] and q['canonical']==q['url'] and 'noindex' not in str(q.get('robots')) for q in static),'sitemap')
newset=[q for q in paths if q['url'].endswith(('fifth-study.html','clearance-stack.html','meter-intervals.html','svg-palettes.html'))]
expect(len(newset)==4 and all(next(r for r in static if r['url']==q['url'])['sameMetadata'] and q['text'].startswith(next(r for r in visible if r['requested']==q['url'])['body']) for q in newset) and read('http/study.json')['text']==next(i for i in newset if i['url']==study)['text'],'new static/live')
runs=set(i for i in next(r for r in paths if r['url']==base+'arena/')['links'] if '/runs/fifth-' in i);expected={i['url'] for i in read('http/requests.json') if '/runs/fifth-' in i['url']};expect(len(runs)==36 and runs==expected,'static all 36')
newPaths={i['url'] for i in links if '/arena/task-' in i['url'] and i['url'].endswith('.html') and i.get('status')==200}
expect(len(newPaths)==31,'task entries')
expect(all(x.get('status')==200 for x in extras+trees) and all(x.get('status')==200 for x in links if x.get('category')=='raw of deployed revision'),'direct links')
expect(all(x['status']==200 and not x['errors'] and x['time']>0 and x['playing'] and x['wave']>0 and [200,base+'arena/shared/audiomass/test.mp3'] in x['media'] for x in audio) and len(audio)==12,'test.mp3')
expect(sum(1 for x in links if x.get('sampleBytesIdentical'))==21,'shared media')
expect(all(x['status']==200 for x in read('http/requests.json')),'http')
expect(all(len(read('path-'+str(w)+'-log.json')['report'])==6 and all(w==r['viewport']==r['page'] for s,r in read('path-'+str(w)+'-log.json')['report']) for w in [1440,390,320]),'three widths')
expect(all(x['status']==200 for x in links if x.get('category')=='Pages' and not x['url'].endswith('/robots.txt')),'Pages links')
expect(len(obs['byEntry'])==36 and sum(i['checks']['pass'] for i in obs['byEntry'])==432,'432')
official=read('../results.json');actual={t:official['preferenceByTask'][t]['overall']['release']['wins'] for t in official['preferenceByTask']}
expect(list(actual.values())==[2,0,2] and obs['preference']['overall']['release']['wins']==4 and obs['preference']['visual']['oil-ui']['wins']==7,'nonadoption')
original_keys=[(read('../reviews/svg-palettes/group-1/focus/baseline.json')['states']['after-arrow']['shapes']['seal']['bbox'][0]),read('../reviews/svg-palettes/group-2/arrow/original/edits.json')['states']['seal-one']['shapes']['seal']['bbox'][0],read('../reviews/svg-palettes/group-3/first/original/run.json')['states']['fixed-right']['shapes']['ribbon']['bbox'][0]]
expect(original_keys==[118,118,17],'original arrows')
mismatches=[x['url'] for x in static if not x['sameMetadata']]
data={'revision':deploy,'pagesRun':49163124430,'url':study,'verdict':'pass' if not issues else 'review','researchDecision':obs['decision'],'newPublicationBlockers':issues,'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'environment':{'chromium':read('native/f01/record.json')['chrome'],'locale':'en-US','DPR':1,'viewports':[[1440,900],[390,640],[320,480]],'touchWidths':[390,320],'browserFileAccess':'SVG-Edit HTML picker via --disable-blink-features=FileSystemAccessLocal','responseReplacement':False,'stateInjection':False},
'entries':len(runs),'groups':len(obs['groups'])//3,'images':{'checked':len(read('pixel-comparison.json')),'comparison':'RGB pixels from published WebP and selected PNG, original dimensions','wrong':sum(i[3] is not None for i in read('pixel-comparison.json')),'blindStates':len(read('blind.json')),'blindDefault':'desktop/entry at all three widths'},'fixed':{'expected':432,'observed':obs['coreRecords'],'passByCondition':{a:sum(x['checks']['pass'] for x in obs['byEntry'] if x['condition']==a) for a in ['release','candidate','oil-ui','no-skill']},'firstFailureEventsIncludingHarness':obs['firstFailureEntries'],'buildsWithFirstEvents':sum(x['failureCount']>0 for x in obs['byEntry'])},'preference':obs['preference'],'overallWinsAgainstReleaseByTask':actual,'softTargetSeconds':900,'overruns':obs['overruns'],'efficiency':obs['usage'],'evidence':{'first':'preliminary.md','native':'downloads.json','keyboardAndSource':'source-and-keys.json','counts':'observations.json','pixels':'pixel-comparison.json','route':'path-*-log.json','browser':'http/*-dom.json','urls':'http/requests.json','pages':['static-site.json','visible-site.json','crawl-no-js.json'],'external':['links.json','raw-trees.json','source-links.json'],'firstAttempts':'first/'},
'procedures':{'uniqueWorkflows':len(dl['native']),'newBrowserContexts':sum(len(q['contexts'])==2 for q in dl['native']),'downloadsFifth':sum(len(x['downloads']) for x in dl['native']),'audioDetailed':len(dl['audioMass']),'downloadsAudio':sum(len(x['downloads']) for x in dl['audioMass']),'wavSeconds':{x['entry']:x['wav']['seconds'] for x in dl['audioMass']},'audioMenuPlay':len(audio),'sharedAssetsIdentical':sum(1 for x in links if x.get('sampleBytesIdentical'))},
'svgEdit':{'retainedSourcePathsPerBuild':676,'builds':len(src),'sourceVersion':extras[-1]['version'],'upstreamArrowX':original_keys,'didNotMove':[x['id'] for x in src if x['keyboard']['from']==x['keyboard']['to']],'moved':[x['id'] for x in src if x['keyboard']['from']!=x['keyboard']['to']]},
'publication':{'canonical':len(visible),'staticVisible':len(static),'studyAndBriefsEqual':len(newset),'olderTaskEntries':len(newPaths)-3,'runtimeTitlesDiffer':mismatches,'robots':{'host':404,'project':404},'GitHubWebRateLimit':429,'revisionRawFiles':sum(q.get('category')=='raw of deployed revision' for q in links),'revisionTreeSamples':len(trees),'runtimeLicenseFiles':sum(x.get('category')=='Pages' and any(k in x['url'] for k in ['LICENSE','AUTHORS']) for x in links)}}
Path('result.json').write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n');print(data['verdict'],issues,data['fixed'],data['procedures'],data['publication'])

