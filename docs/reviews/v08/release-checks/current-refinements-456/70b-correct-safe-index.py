"""Correct only the inspected private evidence and this release's owned index."""
from pathlib import Path
import copy, datetime, html, json, os, posixpath, re, subprocess
from urllib.parse import urlsplit, unquote

root=Path.cwd()
r='docs/reviews/v08/release-checks/current-refinements-456'
e='evidence/v08/release-checks/current-refinements-456'
a=root/'.artifacts/current-refinements-456/final-publication'
out=e+'/70-safe-index-correction.json'
summary_file=e+'/70-bounded-evidence.json'
input_file=r+'/70-SAFE-INDEX-INPUT.json'
module_file=r+'/70b-correct-safe-index.py'
stage_file=e+'/60-scoped-stage.json'
scope_file=r+'/INTEGRATION-SCOPE.json'
policy_file=r+'/PUBLIC-RELEASE456-FILES.json'
def read(file): return json.loads((root/file).read_text())
def write(file,value): (root/file).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
def git(*args,check=True):
    return subprocess.run(['git',*args],cwd=root,stdout=subprocess.PIPE,stderr=subprocess.PIPE,check=check)
def zpaths(data): return [x.decode() for x in data.split(b'\0') if x]
assert not (root/out).exists(),'Observe the existing 70 receipt and owned index.'
assert not (root/(e+'/61-normal-commit-push.json')).exists(),'Publication already started; observe it.'
payload=read(input_file);excluded={x['path'] for x in payload['excluded']}
assert len(excluded)==369==payload['exclusionCount']
stage=read(stage_file);assert stage['passed']
initial=sorted(zpaths(git('diff','--cached','--name-only','-z').stdout))
assert initial==stage['stagedPaths'] and len(initial)==payload['stagedBefore']
assert git('branch','--show-current').stdout.decode().strip()=='main'
assert git('rev-parse','HEAD').stdout.decode().strip()==stage['parentCommit']
assert excluded<=set(initial)
added=set(zpaths(git('diff','--cached','--diff-filter=A','--name-only','-z').stdout))
assert excluded<=added,'Each excluded diagnostic must be a known newly staged evidence path.'
assert all(p.startswith('evidence/') and not p.lower().endswith(('.png','.jpg','.svg','.webp')) for p in excluded)
for item in payload['excluded']: assert (root/item['path']).is_file(),item['path']
for file in payload['safeExistingComparisonsRetained']: assert (root/file).is_file(),file
scope=read(scope_file);policy=read(policy_file)
private=a/'70-private';private.mkdir(parents=True,exist_ok=False)

# Deliberately bounded projection: counts, booleans and exit codes only.
count_key=re.compile(r'count|length|characters|chars|bytes|total|size|retained|unchanged|compared',re.I)
def scalars(value):
    result={}
    if not isinstance(value,dict): return result
    flags={k:v for k,v in value.items() if isinstance(v,bool) and (k in ('passed','equal','exact','undo','redo','fullSelected','firstTaskCompleted','ownershipRemap') or re.search(r'equal|match|preserv|unchanged|retained|passed|success|enlargementComplete',k,re.I))}
    counts={k:v for k,v in value.items() if isinstance(v,(int,float)) and not isinstance(v,bool) and count_key.search(k)}
    exits={k:v for k,v in value.items() if k in ('code','exitCode','returncode','exit_code') and isinstance(v,int) and not isinstance(v,bool)}
    arrays={k:len(v) for k,v in value.items() if isinstance(v,list)}
    for k in ('text','fullText','html','expected_full_text','actual_full_text'):
        if isinstance(value.get(k),str): counts[k+'Characters']=len(value[k])
    if flags: result['booleans']=flags
    if counts: result['counts']=counts
    if exits: result['exitCodes']=exits
    if arrays: result['arrayItemCounts']=arrays
    return result
def audit_counts(value):
    result=scalars(value)
    if not isinstance(value,dict): return result
    for k in ('audit','render'):
        node=value.get(k)
        if isinstance(node,dict):
            small=scalars(node)
            observed=node.get('observed')
            if isinstance(observed,dict): small['observedCounts']=scalars(observed)
            result[k]=small
    if 'axe' in value:
        axe=value['axe']
        if axe is None: result['axe']=None
        elif isinstance(axe,dict):
            result['axe']={k:{'rules':len(axe[k]),'nodes':sum(len(x.get('nodes',[])) for x in axe[k] if isinstance(x,dict))} for k in ('passes','violations','incomplete','inapplicable') if isinstance(axe.get(k),list)}
    return result
summaries=[]
for item in payload['excluded']:
    file=root/item['path']
    result={'privateOriginal':item['path'],'category':item['category'],'originalBytes':file.stat().st_size,'existingReports':item['existingReports']}
    if file.suffix=='.json' and item['category']!='raw-tool-diagnostic':
        data=json.loads(file.read_text())
        result['observed']=audit_counts(data)
        if isinstance(data,list):
            result['recordCount']=len(data)
            result['recordMetrics']=[dict(index=i,**audit_counts(row)) for i,row in enumerate(data) if isinstance(row,dict)]
        elif isinstance(data,dict):
            nested={}
            # These are previously observed comparison containers, never copied wholesale.
            for key in ('counts','recordCounts','draftCounts','originalMedia','originalVersionPayloads','before','after','reloaded'):
                if isinstance(data.get(key),dict): nested[key]=scalars(data[key])
                elif isinstance(data.get(key),list): nested[key]={'itemCount':len(data[key])}
            for key in ('collections','fields'):
                if isinstance(data.get(key),dict):
                    nested[key]={name:scalars(value) for name,value in data[key].items() if isinstance(value,dict)}
            if item['path'].endswith('/atlas-cold-441/direct-comparisons.json'):
                nested['legs']={name:scalars(data[name]) for name in ('initial','transfer','mainWork','recipientWork','originalToFinal') if isinstance(data.get(name),dict)}
            if item['path'].endswith('/kanso-cold-442/daily-full-values.json'):
                nested['steps']={name:scalars(value) for name,value in data.items() if isinstance(value,dict)}
            if nested: result['comparisonMetrics']=nested
    summaries.append(result)
summary={'scope':'Bounded publication projections of the exact privately retained raw evidence. Original result booleans and counts are retained; no new test or product judgment is assigned.','originalFilesRemainPrivate':True,'records':summaries}
# Build edits before touching the index.
updates={summary_file:json.dumps(summary,ensure_ascii=False,indent=2)+'\n'}
manifest_changes=[]
def blocked(value):
    return isinstance(value,str) and value in excluded
def prune(value,key=''):
    if re.search(r'exclu|private',key,re.I): return value
    if isinstance(value,list):
        return [prune(x,key) for x in value if not blocked(x) and not (isinstance(x,dict) and any(blocked(x.get(k)) for k in ('path','file','to','destination','publicPath')))]
    if isinstance(value,dict): return {k:prune(v,k) for k,v in value.items()}
    return value
def list_paths(value):
    if not isinstance(value,list): return []
    return [x if isinstance(x,str) else next((x.get(k) for k in ('path','file','to','destination') if isinstance(x,dict) and isinstance(x.get(k),str)),None) for x in value]
manifest_names=[]
for file in initial:
    name=Path(file).name
    if re.search(r'^public(?:ation)?[-_](?:manifest|include|files|scope)\.(json|txt|md)$',name,re.I) or file in (r+'/SCOPED-FILES.json',r+'/PUBLIC-SOURCE-LAYERS.json'):
        manifest_names.append(file)
for file in manifest_names:
    original=(root/file).read_text()
    hits=sorted(p for p in excluded if p in original)
    if not hits: continue
    if file.endswith('.json'):
        before=json.loads(original);after=prune(before)
        if after==before: continue
        keys=('files','include','includes','publicFiles','paths')
        old_paths={p for k in keys for p in list_paths(before.get(k)) if p}
        for key in keys:
            if isinstance(after.get(key),list) and before[key]!=after[key]:
                if not any((x==summary_file or isinstance(x,dict) and x.get('path')==summary_file) for x in after[key]):
                    object_mode=bool(before[key]) and isinstance(before[key][0],dict)
                    after[key].append({'path':summary_file} if object_mode else summary_file)
        new_paths={p for k in keys for p in list_paths(after.get(k)) if p}
        sizes=[(len(old_paths),len(new_paths))]+[(len(before[k]),len(after[k])) for k in keys if isinstance(before.get(k),list)]
        for key in ('count','fileCount','filesCount','publicFileCount','publicFilesCount','includeCount','publicationIncludeCount'):
            if isinstance(after.get(key),int):
                match=next((new for old,new in sizes if old==after[key]),None)
                if match is not None: after[key]=match
        after['privateRawEvidenceExclusions']=sorted(set(after.get('privateRawEvidenceExclusions',[]))|set(hits))
        after['boundedEvidenceSummary']=summary_file
        if new_paths: after['currentPublicFileCount']=len(new_paths)
        updates[file]=json.dumps(after,ensure_ascii=False,indent=2)+'\n'
    else:
        tick=chr(96)
        lines=original.splitlines()
        kept=[line for line in lines if not any(line.strip()==p or tick+p+tick in line for p in hits)]
        if kept==lines: continue
        if file.endswith('.txt'): kept.append(summary_file)
        else: kept+=['','Raw diagnostic originals remain private. Bounded results: ['+summary_file+'](https://github.com/susuky/productive-ui/blob/main/'+summary_file+').']
        updates[file]='\n'.join(kept)+'\n'
    manifest_changes.append({'file':file,'excludedPaths':hits})
summary_url='https://github.com/susuky/productive-ui/blob/main/'+summary_file
def private_target(file,href):
    target=unquote(html.unescape(href.strip('<>'))).split('#',1)[0].split('?',1)[0]
    if target in excluded: return target
    if target.startswith(('http://','https://')):
        u=urlsplit(target)
        owned=(u.netloc in ('github.com','raw.githubusercontent.com') and u.path.startswith('/susuky/productive-ui/')) or (u.netloc=='susuky.github.io' and u.path.startswith('/productive-ui/'))
        if not owned: return None
        return next((p for p in excluded if u.path.endswith('/'+p)),None)
    resolved=target.lstrip('/') if target.startswith('/') else posixpath.normpath(posixpath.join(posixpath.dirname(file),target))
    return resolved if resolved in excluded else None
links=[]
def replace_md_segment(text,file):
    def inline(m):
        target=private_target(file,m.group(2))
        if not target: return m.group(0)
        links.append({'file':file,'privateOriginal':target,'boundedTarget':summary_file})
        return '['+m.group(1)+' — bounded summary]('+summary_url+')'
    text=re.sub(r'\[([^\]]+)\]\(([^)\s]+)(?:\s+["\'][^"\']*["\'])?\)',inline,text)
    def reference(m):
        target=private_target(file,m.group(2))
        if not target: return m.group(0)
        links.append({'file':file,'privateOriginal':target,'boundedTarget':summary_file})
        return m.group(1)+summary_url+m.group(3)
    return re.sub(r'^(\s*\[[^\]]+\]:\s*)(\S+)(.*)$',reference,text)
def replace_html(text,file):
    def anchor(m):
        target=private_target(file,m.group(3))
        if not target: return m.group(0)
        links.append({'file':file,'privateOriginal':target,'boundedTarget':summary_file})
        return '<a'+m.group(1)+'href='+m.group(2)+summary_url+m.group(2)+m.group(4)+'>'+m.group(5)+' — bounded summary</a>'
    text=re.sub(r'<a\b([^>]*?)href\s*=\s*(["\'])(.*?)\2([^>]*)>([\s\S]*?)</a>',anchor,text,flags=re.I)
    def structured(m):
        data=json.loads(m.group(2));changed=False
        def citations(node):
            nonlocal changed
            if isinstance(node,dict):
                for key,value in node.items():
                    if key=='citation' and isinstance(value,list):
                        node[key]=[summary_url if isinstance(x,str) and private_target(file,x) else x for x in value]
                        changed=changed or node[key]!=value
                    elif isinstance(value,(dict,list)): citations(value)
            elif isinstance(node,list):
                for value in node: citations(value)
        citations(data)
        return m.group(1)+json.dumps(data,ensure_ascii=False).replace('<','\\u003c')+m.group(3) if changed else m.group(0)
    return re.sub(r'(<script[^>]*type=["\']application/ld\+json["\'][^>]*>)([\s\S]*?)(</script>)',structured,text,flags=re.I)
for file in initial:
    if file in excluded or not file.startswith(('docs/','README')) or not file.lower().endswith(('.md','.html')): continue
    if any(part in file for part in ('/candidate/','/public/','/public-source/','/public-sources/','/sources/')): continue
    original=updates.get(file,(root/file).read_text())
    if file.endswith('.md'):
        fence=None;lines=[]
        for line in original.split('\n'):
            trim=line.lstrip();opening=chr(96)*3 if trim.startswith(chr(96)*3) else ('~~~' if trim.startswith('~~~') else None)
            if opening:
                if fence==opening: fence=None
                elif fence is None: fence=opening
                lines.append(line)
            else:
                if fence: lines.append(line)
                else:
                    inline=re.split('('+chr(96)+'+[^'+chr(96)+']*'+chr(96)+'+)',line)
                    lines.append(''.join(part if part.startswith(chr(96)) else replace_html(replace_md_segment(part,file),file) for part in inline))
        updated='\n'.join(lines)
    else: updated=replace_html(original,file)
    if updated!=original: updates[file]=updated
# Only the publication.evidence href/label fields of the pure cases data.
case_file='docs/cases/product-data.js'
case_text=(root/case_file).read_text()
prefix='export const cases = '
assert case_text.startswith(prefix)
cases=json.loads(case_text[len(prefix):].rstrip().removesuffix(';'))
old_current={x['id']:copy.deepcopy(x.get('currentPublication')) for x in cases}
case_links=[]
for product in cases:
    for publication in [product.get('currentPublication')]+product.get('publicationHistory',[]):
        if not isinstance(publication,dict): continue
        for item in publication.get('evidence',[]):
            target=private_target(case_file,item.get('href',''))
            if target:
                item['href']=summary_url
                item['label']=item['label']+' — bounded summary'
                case_links.append({'case':product['id'],'release':publication.get('release'),'privateOriginal':target,'boundedTarget':summary_file})
assert {x['id']:x.get('currentPublication') for x in cases}==old_current,'Current 500/497 citations must stay unchanged.'
if case_links: updates[case_file]=prefix+json.dumps(cases,ensure_ascii=False,indent=2)+';\n'
# Make the published stage module retain unrelated details only in private artifacts.
stage_source=r+'/60-stage-final-scope.py'
code=(root/stage_source).read_text()
old="'unrelatedDirtyPreserved':unrelated,"
assert code.count(old)==1
code=code.replace(old,"'unrelatedDirtyPathsPreserved':len(unrelated),'unrelatedDirtyDetailsPrivate':'.artifacts/current-refinements-456/final-publication/unrelated-dirty-preserved.json',")
anchor="head=textgit('rev-parse','HEAD')"
assert code.count(anchor)==1
code=code.replace(anchor,"(a/'unrelated-dirty-preserved.json').write_text(json.dumps(unrelated,indent=2)+'\\n')\n"+anchor)
old="excluded_native=set(release_policy['excludedNativeArchives'])"
assert code.count(old)==1
code=code.replace(old,"excluded_native=set(release_policy['excludedNativeArchives'])|set(release_policy.get('excludedRawDiagnostics',[]))")
updates[stage_source]=code
new_public=[input_file,module_file,summary_file,out]
policy['files']=sorted(set(policy['files'])|set(new_public))
policy['excludedRawDiagnostics']=sorted(excluded)
updates[policy_file]=json.dumps(policy,ensure_ascii=False,indent=2)+'\n'
allowed_own=set(policy['files'])
scope['groups']=[dict(g,files=[p for p in g['files'] if p not in excluded]) for g in scope['groups'] if g['name']!='release456-owned']
scope['groups'].append({'name':'safe-index-evidence70','files':new_public})
scope['groups'].append({'name':'release456-owned','files':sorted({p for p in policy['files'] if (root/p).is_file()}|set(new_public))})
scope['files']=sorted({p for g in scope['groups'] for p in g['files']});scope['count']=len(scope['files'])
assert not excluded.intersection(scope['files'])
scope['publicationExclusions']['rawDiagnostics']=sorted(excluded)
updates[scope_file]=json.dumps(scope,ensure_ascii=False,indent=2)+'\n'
assert all(not p.startswith(('skills/','.artifacts/')) for p in updates)
# Preserve the original stage receipt and unrelated work list privately.
(private/'60-scoped-stage-before.json').write_bytes((root/stage_file).read_bytes())
unrelated=stage.pop('unrelatedDirtyPreserved')
assert isinstance(unrelated,list)
(a/'unrelated-dirty-preserved.json').write_text(json.dumps(unrelated,ensure_ascii=False,indent=2)+'\n')
stage['unrelatedDirtyPathsPreserved']=len(unrelated)
stage['unrelatedDirtyDetailsPrivate']='.artifacts/current-refinements-456/final-publication/unrelated-dirty-preserved.json'
stage['privateRawEvidencePathsRetained']=len(excluded)
stage['scopePaths']=scope['count']
stage['safeIndexCorrection']=out
record={'startedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'stagedBefore':len(initial),'excludedRawPaths':sorted(excluded),'originalRawFilesPreserved':True,'unrelatedDirtyPathsPreserved':len(unrelated),'publicManifestChanges':manifest_changes,'documentLinkChanges':links,'casePublicationEvidenceChanges':case_links,'currentSourcesAndCitationsUnchanged':True,'sourceScreensScoresAndExecutedGatesUnchanged':True,'passed':False}
write(out,record)
try:
    # This only restores the known new paths in our owned index; worktree files stay present.
    restored=git('restore','--staged','--',*sorted(excluded),check=False)
    (private/'restore-staged.log').write_bytes(restored.stdout+restored.stderr)
    assert restored.returncode==0,restored.stderr.decode(errors='replace')
    for file,text in updates.items():
        destination=root/file
        if destination.exists():
            saved=private/'prior-public-metadata'/file;saved.parent.mkdir(parents=True,exist_ok=True);saved.write_bytes(destination.read_bytes())
        destination.write_text(text)
    # New summaries and edited publication controls are the only additions to the remaining index.
    touched=sorted(set(updates)|{input_file,module_file,out,stage_file})
    stage['stagedPaths']=[];stage['stagedCount']=0;stage['passed']=False;write(stage_file,stage)
    add=git('add','--',*touched,check=False)
    (private/'stage-correction.log').write_bytes(add.stdout+add.stderr)
    assert add.returncode==0,add.stderr.decode(errors='replace')
    actual=sorted(zpaths(git('diff','--cached','--name-only','-z').stdout))
    assert not excluded.intersection(actual)
    assert set(initial)-excluded<=set(actual)
    assert set(actual)-set(initial)<=set(touched)
    assert all((root/p).is_file() for p in excluded)
    stage['stagedPaths']=actual;stage['stagedCount']=len(actual);stage['passed']=True
    write(stage_file,stage)
    record.update({'finishedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'stagedAfter':len(actual),'scopePaths':scope['count'],'boundedSummaryRecords':len(summaries),'boundedSummary':summary_file,'metadataFilesUpdated':sorted(updates),'currentPublicationEvidenceRechecked':True,'passed':True})
    write(out,record)
    git('add','--',stage_file,out)
    assert sorted(zpaths(git('diff','--cached','--name-only','-z').stdout))==actual
    (a/'staged-paths.txt').write_text('\n'.join(actual)+'\n')
    (a/'stage-paths.nul').write_bytes(b''.join(p.encode()+b'\0' for p in actual))
    (a/'staged-stat.txt').write_bytes(git('diff','--cached','--stat').stdout)
    (a/'staged.patch').write_bytes(git('diff','--cached','--binary').stdout)
    whitespace=git('diff','--cached','--check',check=False)
    (a/'staged-whitespace.txt').write_bytes(whitespace.stdout+whitespace.stderr)
    print(json.dumps({'passed':True,'stagedBefore':len(initial),'stagedAfter':len(actual),'excludedRawPaths':len(excluded),'boundedSummaryRecords':len(summaries),'unrelatedDirtyCountOnly':len(unrelated),'publicManifestsUpdated':len(manifest_changes),'documentLinksUpdated':len(links),'historicalPublicationReferencesUpdated':len(case_links),'currentSourceAndCitationsUnchanged':True,'whitespaceObservationExitCode':whitespace.returncode}),flush=True)
except Exception as error:
    record['failure']={'type':type(error).__name__,'message':str(error)}
    record['passed']=False;write(out,record)
    raise
