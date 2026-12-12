"""Publish saved anonymous judgments and reveal their preassigned mapping."""
from pathlib import Path
import json,shutil,re,html,datetime,os,argparse
from zoneinfo import ZoneInfo
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--packets',default='.artifacts/arena-blind')
parser.add_argument('--study',default='domain-study')
parser.add_argument('--result',default='domain-review')
args=parser.parse_args()
root=Path.cwd(); packets=root/args.packets; base=root/'docs/arena'
plan=json.loads((packets/'mapping.json').read_text())
assert len(plan['pairs'])==9
verdicts={}
for pair in plan['pairs']:
    folder=packets/pair['id']
    verdict=json.loads((folder/'verdict.json').read_text())
    assert verdict['pairId']==pair['id']
    assert verdict['taskPreference'] in ['A','B','tie'] and verdict['visualPreference'] in ['A','B','tie']
    assert verdict['reviewedAt'] and verdict['model']
    assert (folder/'review.md').is_file()
    verdicts[pair['id']]=verdict
records={p.stem:json.loads(p.read_text()) for p in (base/'runs').glob('*.json')}
labels={'candidate':'Productive UI candidate','frontend-design':'Frontend Design'}
titles={'seed-library':'Seed Library','studio-ledger':'Studio Ledger','audio-regions':'AudioMass regions','observing-night':'Observing Night','fossil-catalog':'Fossil Catalog','path-alternatives':'Path Alternatives','seating-plan':'Winter Supper','night-rail':'Lantern Rail','contrast-palette':'Contrast Ratio palette','court-score':'Court Score','bakery-pickup':'Crumb pickups','trail-signs':'Heron Marsh signs'}
esc=lambda value:html.escape(str(value),quote=True)
def inline(text):
    return re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',esc(text))
def markdown(text):
    parts=[]
    for block in text.strip().split('\n\n'):
        if block.startswith('# '):continue
        if block.startswith('## '):parts.append('<h2>'+inline(block[3:])+'</h2>')
        elif all(line.startswith('- ') for line in block.splitlines()):
            parts.append('<ul>'+''.join('<li>'+inline(line[2:])+'</li>' for line in block.splitlines())+'</ul>')
        else:parts.append('<p>'+inline(block).replace('\n','<br>')+'</p>')
    return ''.join(parts)
def image_references(value):
    found=set()
    if isinstance(value,dict):
        for item in value.values():found.update(image_references(item))
    elif isinstance(value,list):
        for item in value:found.update(image_references(item))
    elif isinstance(value,str):
        found.update(re.findall(r'[A-Za-z0-9_./-]+\.(?:png|jpg|jpeg|webp)',value))
    return found
def source_note(record,destination):
    submitted=root/record['candidate']
    source=submitted/'SOURCE.md'
    if not source.exists():return
    def link(match):
        target=match.group(1)
        if re.match(r'^(?:[a-z]+:|#|/)',target,re.I):return match.group(0)
        kind='tree' if (submitted/target).is_dir() else 'blob'
        path=(submitted/target).resolve().relative_to(root).as_posix()
        return ']('+'https://github.com/susuky/productive-ui/'+kind+'/main/'+path+')'
    destination.write_text(re.sub(r'\]\(([^)]+)\)',link,source.read_text()))

previous=json.loads((base/(args.result+'.json')).read_text()) if (base/(args.result+'.json')).exists() else {}
result={'cohort':plan['cohort'],'method':'Three fresh gpt-6.3-astra/max reviewers each judged one repetition across three tasks. Each judgment covered three viewports and two supplied states plus actual browser operation. A/B assignments were balanced and randomized before review. Original verdicts were saved before public arm reveal.','reviewerCount':3,'publicRevealAt':previous.get('publicRevealAt') or datetime.datetime.now(datetime.timezone.utc).isoformat(),'pairs':[]}
for pair in plan['pairs']:
    folder=packets/pair['id']; dest=base/'reviews'/pair['id']; dest.mkdir(parents=True,exist_ok=True)
    verdict=verdicts[pair['id']]
    inputs=json.loads((folder/'review.json').read_text())
    shutil.copyfile(folder/'verdict.json',dest/'verdict.json')
    shutil.copyfile(folder/'review.md',dest/'review.md')
    shutil.copyfile(folder/'review.json',dest/'original-inputs.json')
    shutil.copyfile(folder/'TASK.md',dest/'TASK.md')
    shutil.copyfile(folder/'REVIEW.md',dest/'REVIEW.md')
    source_note(records[pair['observations']['A']['run']],dest/'SOURCE.md')
    provided={name for side in inputs['sides'].values() for states in side['screenshots'].values() for name in states.values() if name}
    cited=image_references(verdict)|image_references((folder/'review.md').read_text())
    retained=[]
    cited_names={Path(name).name for name in cited}
    for path in sorted(folder.rglob('*')):
        if not path.is_file():continue
        relative=path.relative_to(folder)
        if relative.parts[0] in ['A','B']:continue
        if relative.as_posix() in ['verdict.json','review.json']:continue
        if path.suffix in ['.cjs','.mjs','.py','.txt','.json','.svg','.csv','.html'] or (path.suffix.lower() in ['.png','.jpg','.jpeg','.webp'] and relative.as_posix() not in provided):
            target=dest/relative;target.parent.mkdir(parents=True,exist_ok=True)
            shutil.copyfile(path,target);retained.append(relative.as_posix())
    input_links={}
    side_records={}
    for side in ['A','B']:
        observed=pair['observations'][side]
        record=records[observed['run']]
        side_records[side]=record
        observed['publicReport']='runs/'+record['id']+'.json'
        source=record.get('source') or 'candidates/'+observed['originalSubmission']+'/'+record.get('entry','index.html')
        input_links[side]={'condition':pair[side],'run':record['id'],'originalSubmission':observed['originalSubmission'],'entry':os.path.relpath(base/source,dest),'screenshots':{}}
        for state,key in [('initial','screenshots'),('active','activeScreenshots')]:
            input_links[side]['screenshots'][state]={}
            for viewport in ['desktop','mobile','short']:
                original_name=inputs['sides'][side]['screenshots'][state][viewport]
                path=record.get(key,{}).get(viewport)
                input_links[side]['screenshots'][state][viewport]={'originalName':original_name,'url':os.path.relpath(base/path,dest) if path else None}
    (dest/'input-links.json').write_text(json.dumps(input_links,indent=2)+'\n')
    winner=lambda field: 'tie' if verdict[field]=='tie' else pair[verdict[field]]
    entry={'id':pair['id'],'task':pair['task'],'repetition':pair['repetition'],'taskWinner':winner('taskPreference'),'visualWinner':winner('visualPreference'),'taskPreference':verdict['taskPreference'],'visualPreference':verdict['visualPreference'],'A':pair['A'],'B':pair['B'],'observations':pair['observations'],'reviewerGroup':pair['repetition'],'reviewedAt':verdict['reviewedAt'],'model':'gpt-6.3-astra','modelSettings':'max','modelEvidence':'Configured native collaboration agent','reviewerReportedModel':verdict['model'],'review':'reviews/'+pair['id']+'/index.html','rawVerdict':'reviews/'+pair['id']+'/verdict.json','retainedExtraEvidence':retained}
    result['pairs'].append(entry)
    views=[]
    for viewport,dimensions in [('desktop','1440 × 900'),('mobile','390 × 640'),('short','320 × 480')]:
        for state in ['initial','active']:
            figures=[]
            for side in ['A','B']:
                shot=input_links[side]['screenshots'][state][viewport]['url']
                figures.append('<figure><figcaption>'+side+' · '+esc(labels[pair[side]])+'</figcaption>'+('<a href="'+esc(shot)+'"><img loading="lazy" src="'+esc(shot)+'" alt="'+side+' '+viewport+' '+state+'"></a>' if shot else '<p>View unavailable in the original observation.</p>')+'</figure>')
            views.append('<details'+(' open' if viewport=='desktop' and state=='initial' else '')+'><summary>'+dimensions+' · '+state+'</summary><div class="pair">'+''.join(figures)+'</div></details>')
    observed=datetime.datetime.fromisoformat(verdict['reviewedAt'].replace('Z','+00:00')).astimezone(ZoneInfo('Asia/Taipei')).strftime('%Y-%m-%d %H:%M Asia/Taipei')
    extra=' · '.join('<a href="'+esc(name)+'">'+esc(name)+'</a>' for name in retained)
    page='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'''+esc(titles[pair['task']])+' · Anonymous review</title><link rel="stylesheet" href="../../arena.css"><style>main{max-width:1120px;margin:auto;padding:24px}article{max-width:76ch}article p{line-height:1.65}.pair{display:grid;grid-template-columns:1fr 1fr;gap:16px}.pair figure{margin:12px 0}.pair img{width:100%;height:auto}.pair figcaption{font-weight:650;margin-bottom:8px}details{margin:20px 0}summary{cursor:pointer}pre{white-space:pre-wrap;overflow-wrap:anywhere}.extra{line-height:1.8;overflow-wrap:anywhere}@media(max-width:550px){main{padding:16px}.pair{grid-template-columns:1fr}}</style></head><body><main><a href="../../'+esc(args.study)+'.html">← Study</a><h1>'+esc(titles[pair['task']])+' · repetition '+str(pair['repetition'])+'</h1><p>'+'Configured reviewer: gpt-6.3-astra · max · '+observed+'</p><p>A: '+esc(labels[pair['A']])+'. B: '+esc(labels[pair['B']])+'. The verdict below was saved before these identities were revealed.</p><article>'+markdown((folder/'review.md').read_text())+'</article><div class="links"><a href="verdict.json">Original verdict</a><a href="review.md">Original review</a><a href="original-inputs.json">Original input record</a><a href="input-links.json">Revealed input links</a><a href="TASK.md">User task</a></div><h2>Matched views</h2>'+''.join(views)+'<h2>Operate the originals</h2><div class="links">'+''.join('<a href="'+esc(input_links[side]['entry'])+'">Open '+side+' · '+esc(labels[pair[side]])+'</a>' for side in ['A','B'])+'</div><details><summary>Additional operated evidence</summary><p class="extra">'+extra+'</p></details></main></body></html>'
    (dest/'index.html').write_text(page+'\n')
for record in records.values():
    if record.get('cohort')!=plan['cohort']:continue
    original=record.get('replayOf',record['id'])
    references=[]
    for pair in result['pairs']:
        for side in ['A','B']:
            if pair['observations'][side]['originalSubmission']!=original:continue
            references.append({'pair':pair['id'],'kind':'independent-ai-review','model':pair['model'],'reviewedAt':pair['reviewedAt'],'evidence':pair['review'],'judgedRun':pair['observations'][side]['run'],'taskPreference':pair['taskPreference'],'visualPreference':pair['visualPreference'],'side':side})
    if references:
        record['visualVotes']=references
        (base/'runs'/(record['id']+'.json')).write_text(json.dumps(record,indent=2)+'\n')
(base/(args.result+'.json')).write_text(json.dumps(result,indent=2)+'\n')
(base/(args.result+'-map.json')).write_text(json.dumps(plan,indent=2)+'\n')
(base/'data.js').write_text('window.ARENA_RESULTS = '+json.dumps(sorted((r for r in records.values() if r.get('published')),key=lambda r:r['id']),separators=(',',':'))+';\n')
print(json.dumps({'pairs':len(result['pairs']),'candidateVisualWins':sum(p['visualWinner']=='candidate' for p in result['pairs']),'candidateTaskWins':sum(p['taskWinner']=='candidate' for p in result['pairs'])}))
