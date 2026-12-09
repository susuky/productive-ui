from pathlib import Path
import json,re,os,subprocess
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/completed-reviews-386';E=R/'evidence/v08/release-checks/completed-reviews-386';A=R/'.artifacts/release-checks/completed-reviews-386'
first=json.loads((E/'public-file-plan.json').read_text())
(E/'public-file-plan-first.json').write_text(json.dumps(first,indent=2)+'\n')
docs=[R/p for p in first if p.startswith('docs/') and p.endswith('.md') and not p.endswith('EVIDENCE-INDEX.md') and '/source-before/' not in p]
referenced=set()
for doc in docs:
    for url in re.findall(r'\]\(([^)]+)\)',doc.read_text()):
        if '://' in url:continue
        p=(doc.parent/url.split('#',1)[0].split('?',1)[0]).resolve()
        if p.is_file() and p.is_relative_to(R):referenced.add(str(p.relative_to(R)))
    # Plain filenames in frozen reports refer to original evidence, too.
texts='\n'.join(p.read_text()for p in docs)
selected=[];raw=[]
for f in first:
    p=R/f
    if not p.exists():continue
    if not f.startswith('evidence/'):
        selected.append(f);continue
    smallrecord=p.suffix in {'.json','.txt','.md','.csv','.atlas'} and p.stat().st_size<=131072
    explicit=f in referenced or (len(p.name)>12 and p.name in texts)
    essential=p.name in {'result.json','stage-result.json','controller-exit.json','release-assets.json'}
    if smallrecord or explicit or essential:selected.append(f)
    else:raw.append(f)
# Preserve the complete original raw set once, with original repository paths.
archive=A/'complete-raw-evidence-386.tar.gz'
assert not archive.exists()
paths=A/'raw-evidence-paths.txt';paths.write_bytes(b'\0'.join(x.encode()for x in raw)+b'\0')
proc=subprocess.Popen(['tar','-czf',str(archive),'-C',str(R),'--null','-T',str(paths)],cwd=R,stdout=(E/'raw-evidence-package.log').open('w'),stderr=subprocess.STDOUT)
(E/'raw-evidence-package-process.json').write_text(json.dumps({'pid':proc.pid,'archive':str(archive.relative_to(R)),'paths':str(paths.relative_to(R)),'files':len(raw),'originalBytes':sum((R/f).stat().st_size for f in raw)},indent=2)+'\n')
# A public index keeps direct links to compact evidence and identifies the archive for raw captures.
idx=R/'docs/reviews/v08/actual-refinement-384/EVIDENCE-INDEX.md'
content=idx.read_text()
archive_url='https://github.com/susuky/productive-ui/releases/download/completed-reviews-386/'+archive.name
content=content.replace('Paths are relative to evidence/v08/actual-refinement-384.','[Complete raw capture archive]('+archive_url+'). Extract at the repository root to restore every archived path. Entries marked “archive” retain their exact original filenames; linked records are available directly.\n\nPaths are relative to evidence/v08/actual-refinement-384.',1)
rawset=set(raw)
def relocate(m):
    target=(idx.parent/m.group(2)).resolve()
    if target.is_relative_to(R) and str(target.relative_to(R)) in rawset:return m.group(1)+' (archive)'
    return m.group(0)
content=re.sub(r'\[([^\]]+)\]\(([^):]+)\)',relocate,content);idx.write_text(content)
p=D/'PUBLIC-MATERIAL.md';s=p.read_text();s=s.replace('## Original large evidence',f'## Complete raw capture records\n\n[Download the complete original raw evidence]({archive_url}). Extract it at the repository root to restore the recorded paths. This one evidence-only archive keeps full measurements and raw operations accessible. The main repository carries the linked before/after screens, compact results, full native work and replay source. Large native files and traces below keep their own original downloads.\n\n## Original large evidence',1);p.write_text(s)
current=subprocess.check_output(['git','diff','--cached','--name-only','-z'],cwd=R).decode().strip('\0').split('\0')
assert set(current)<=set(first)
p=subprocess.run(['git','restore','--staged','--pathspec-from-file=-','--pathspec-file-nul'],cwd=R,input=b'\0'.join(x.encode()for x in current)+b'\0',capture_output=True)
assert p.returncode==0,p.stderr.decode()[:1000]
selected=sorted(set(selected))
(E/'compact-file-plan.json').write_text(json.dumps(selected,indent=2)+'\n')
(E/'compact-evidence-plan.json').write_text(json.dumps({'firstPlannedBytes':sum((R/f).stat().st_size for f in first if (R/f).exists()),'compactPlannedBytes':sum((R/f).stat().st_size for f in selected),'compactFiles':len(selected),'rawArchiveFiles':len(raw),'rawArchiveOriginalBytes':sum((R/f).stat().st_size for f in raw),'originalFilesRetained':True,'newSourceOrDistArchive':False},indent=2)+'\n')
print((E/'compact-evidence-plan.json').read_text())
print('RAW_ARCHIVE_STARTED',proc.pid)
