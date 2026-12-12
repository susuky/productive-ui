from pathlib import Path
import json,re,subprocess,datetime,collections
def read(p):return json.loads(Path(p).read_text())
def write(p,v):Path(p).write_text(json.dumps(v,ensure_ascii=False,indent=2))
meta=read('comparison.json')
doc={'case':meta['case'],'reviewed':datetime.datetime.now(datetime.timezone.utc).isoformat(),'public':{},'search':[],'links':[],'layout':[]}
for k,v in read('review/public/trail.json').items():
    info=read('review/public/'+k+'.json')
    item={**v,'observed':info['started'],'response':info['response'],'body':f'public/{k}.body','text':f'public/{k}.txt'}
    if 'sitemap' in v['url']:
        body=Path('review/public/'+k+'.body').read_text()
        item['locations']=body.count('<loc>')
        item['matches']=[u for u in re.findall('<loc>(.*?)</loc>',body) if read('CONTEXT.json')['public_url'] in u]
    doc['public'][k]=item
for f in sorted(Path.cwd().glob('P??/*/search*.json')):
    info=read(f)
    if isinstance(info,list):
        for e in info:
            doc['search'].append({'file':str(f.relative_to(Path.cwd())),'query':e['query'],'count':len(e.get('returned_urls',[])),'urls':e['returned_urls']})
    else:
        for e in info['trials']:
            urls=[i['url'] for i in e['results']]
            doc['search'].append({'file':str(f.relative_to(Path.cwd())),'case':e['case_id'],'query':e['prompt'],'when':e['observed_at'],'notes':e.get('notes'),'count':len(urls),'urls':urls,'notInRaw':[u for u in urls if u not in e['raw_response']],'target':[u for u in urls if 'susuky/' in u or 'susuky.github.io' in u]})
for item in meta['entries']:
    folder=Path(item['site'])/'productive-ui/apps'/('area-studio' if meta['case']=='area-teaching' else 'subtitle-studio')
    for f in [folder/'evidence.md',Path(item['report'])]:
        for link in re.findall(r'\]\(([^ )]+)',f.read_text()):
            if link.startswith(('http','#')):continue
            path=(f.parent/link.split('#')[0]).resolve()
            if Path.cwd() not in path.parents:continue
            doc['links'].append({'file':str(f),'href':link,'exists':path.exists()})
for category in ['entry','browse','trial','specific','track-test','static']:
    for f in sorted(Path('review',category).glob('*/*/*.json')):
        item=read(f)
        if isinstance(item,dict) and 'size' in item and 'w' in item:
            doc['layout'].append(dict(file=str(f),overflow=item['size'][0]-item['w']))
print(meta['case'],len(doc['layout']),'layout states, overflow',[r for r in doc['layout'] if r['overflow']>0],'relative missing',[r for r in doc['links'] if not r['exists']])
if meta['case']=='area-teaching':
    files=[]
    for f in sorted(Path('review/pdf-view').glob('*/*/*.pdf')):
        txt=subprocess.check_output(['pdftotext','-layout',str(f),'-'],text=True)
        corresponding=Path('review/trial')/f.parent.parent.name/f.parent.name/('triangle' if 'triangle' in f.name else 'trapezoid' if 'trapezoid' in f.name else 'parallelogram')/f.with_suffix('.txt').name
        files.append({'download':str(f),'title':txt.splitlines()[0],'pages':txt.count('\f'),'samePrintedText':txt==corresponding.read_text()})
    print('P09 browser files',len(files),'differences',[e for e in files if not e['samePrintedText']])
    doc['downloads']=files
else:
    checks=[]
    for f in sorted(Path('review/track-test').glob('*/*/run.json')):
        runs=read(f)
        for t,stage in runs['steps']:
            checks.append({'file':str(f),'at':t,'showing':[[s[1],s[2]] for s in stage['tracks'] if s[0]=='showing']})
    doc['showing']=checks
    for f in sorted(Path('review/trial').glob('*/1440/sample-sundown.webm')):
        p=subprocess.run(['ffmpeg','-hide_banner','-i',str(f),'-af','silencedetect=noise=-35dB:d=0.1','-f','null','-'],capture_output=True,text=True)
        f.with_suffix('.silences.txt').write_text(p.stderr)
    print('audio',re.findall(r'silence_end: ([0-9.]+)',p.stderr))
write('review/observations.json',doc)

