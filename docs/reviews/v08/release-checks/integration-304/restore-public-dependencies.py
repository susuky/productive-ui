from pathlib import Path
from urllib.parse import urlsplit, unquote
from datetime import datetime, timezone
import json,re,subprocess
R=Path('/home/nvidia/ping/productive-ui')
REV='aae2f33d305c1379faef2c0f36e6345f42dc7d58'
D=R/'docs/reviews/v08/release-checks/integration-304'
E=R/'evidence/v08/release-checks/integration-304'
D.mkdir(parents=True,exist_ok=True);E.mkdir(parents=True,exist_ok=True)
tracked=set(subprocess.check_output(['git','ls-tree','-r','--name-only',REV],cwd=R,text=True).splitlines())
log=(R/'evidence/v08/release-checks/integration-292/ci-check-failed.log').read_text()
issues=[(m.group(1),m.group(2)) for m in re.finditer(r'(docs/[^:\n]+): broken link ([^\r\n]+)',log)]
copies=[];pending=[];unresolved=[]
def original(path):
    return subprocess.check_output(['git','show',REV+':'+path],cwd=R)
def copy(source,dest):
    dest=dest.resolve()
    assert dest.is_relative_to(R/'docs/reviews/v08')
    data=original(source)
    if dest.exists():
        assert dest.read_bytes()==data, str(dest)
        return
    dest.parent.mkdir(parents=True,exist_ok=True)
    dest.write_bytes(data)
    copies.append({'source':source,'destination':str(dest.relative_to(R)),'bytes':len(data)})
    if dest.suffix.lower() in ['.md','.html']:pending.append((source,dest,data.decode()))
for source in sorted(tracked):
    if source.startswith('skills/productive-ui/'):
        copy(source,R/'docs/reviews/v08/skill-refinement-285'/source.removeprefix('skills/productive-ui/'))
for page,link in issues:
    dest=(R/page).parent.joinpath(unquote(urlsplit(link).path)).resolve()
    if '/ordinary-refinement-284/' in page:
        source=str(dest).split('/277/',1)[1]
    elif '/final-demo-source/' in page:
        source=str(dest).split('/final-demo-source/',1)[1]
    else:continue
    if source in tracked:copy(source,dest)
    else:unresolved.append({'page':page,'link':link,'source':source})
while pending:
    source,dest,body=pending.pop(0)
    links=re.findall(r'\[[^\]]*\]\(([^)\s]+)(?:\s+[^)]*)?\)',body)
    links+=re.findall(r'(?:href|src)\s*=\s*["\']([^"\']+)["\']',body)
    for link in links:
        parsed=urlsplit(link)
        if parsed.scheme or parsed.netloc or not parsed.path or parsed.path.startswith('/'):continue
        rel=unquote(parsed.path)
        target=dest.parent.joinpath(rel).resolve()
        if target.exists():continue
        source_target=(R/source).parent.joinpath(rel).resolve()
        if not source_target.is_relative_to(R):continue
        canonical=str(source_target.relative_to(R))
        if canonical in tracked:
            copy(canonical,target)
        else:unresolved.append({'page':str(dest.relative_to(R)),'link':link,'source':canonical})
ep=R/'docs/reviews/v08/actual-cold-287/EVIDENCE.md'
before=original(str(ep.relative_to(R))).decode()
after=before
for app,title in [('atlas','Atlas complete frozen source/frontend'),('kanso','Kanso complete frozen source/frontend')]:
    value='../../../../.artifacts/actual-refinement-278/frozen/'+app+'278-source-dist.tar.gz'
    replacement=title+': local replay archive '+chr(96)+str((ep.parent/value).resolve())+chr(96)+' ([replay setup](../actual-refinement-278/REVIEWER-START.md)).'
    after=after.replace('['+title+']('+value+')',replacement)
assert after!=before
ep.write_text(after)
(E/'EVIDENCE287-before-public-link-correction.txt').write_text(before)
record={'sourceCommit':REV,'recordedAt':datetime.now(timezone.utc).isoformat(),'failedCheckRun':48084538154,'initialBrokenLinks':len(issues),'copiedFiles':copies,'unresolved':unresolved,'localArchivePresentationCorrection':'Two local-only archive Markdown links are rendered as exact code paths with public replay setup links. Review scores, observations and archive contents are unchanged.'}
(E/'dependency-closure.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
(D/'README.md').write_text('# Public replay dependency correction\n\nThe Check workflow for '+REV+' failed on 179 links in copied replay material. The original failure is retained in integration-292. This change restores the directly referenced, already-published original files from that exact commit. Standalone Skill core references retain the complete 59-file package. The demo replay receives its existing runtime dependencies. Historical source and sealed verdict contents remain unchanged.\n\nThe two frozen application archives in review 287 live in the local replay workspace. Their exact paths are now displayed as code beside the public setup link, rather than presented as public download URLs. The original evidence-index bytes are retained as a text attachment.\n\nSee [dependency closure](../../../../../evidence/v08/release-checks/integration-304/dependency-closure.json) for original and restored paths. The existing CI workflow is rerun without changing its checks.\n')
print(json.dumps({'copied':len(copies),'bytes':sum(x['bytes'] for x in copies),'unresolved':unresolved},ensure_ascii=False))
assert not unresolved, unresolved
