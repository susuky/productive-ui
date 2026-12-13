from pathlib import Path
from collections import Counter
import json, subprocess
base = Path('.artifacts/joint-iteration/transfer-fifth/publication-checks')
old = json.load(open(base/'build-pages-9a97e60.json'))
archive = set(old['archivePaths'])
sizes = {}
for f in Path('docs').rglob('*'):
    if f.is_file() and f.relative_to('docs').as_posix() not in archive:
        sizes[f.relative_to('docs')] = f.stat().st_size
dirs = {p for f in sizes for p in f.parents}
hidden = [f.as_posix() for f in sizes if any(part.startswith('.') for part in f.parts)]
long = [f for f in sizes if len(('./'+f.as_posix()).encode())>100]
out = {
    'revision': old['revision'], 'sourceFilesAfterArchivedExclusions':len(sizes), 'directories':len(dirs), 'uncompressedRewritten': old['publishedBytes'],
    'uncompressedOriginal': sum(sizes.values()),'regularFilesOnly': all(not (Path('docs')/f).is_symlink() for f in sizes),
    'longPaths':len(long),'hidden':hidden[:12],'longest': max((len(f.as_posix().encode()),f.as_posix()) for f in sizes),
    'beforeRewritesFileBlockBytes4K':sum(((s+4095)//4096)*4096 for s in sizes.values()), 'beforeRewritesDirectoryBlockBytes4KMinimum':len(dirs)*4096,
    'beforeRewritesRawTarEstimate':sum(((s+511)//512+1)*512 for s in sizes.values())+512*len(dirs)+1024*len(long),
    'archiveZipBytes': json.load(open(base/'pages-first-artifact.json'))['size_in_bytes']
}
runs=sorted(Path('docs/arena/candidates').glob('audio-regions-*/upstream/src'))
out['audioMassPreviews'] =len(runs)
kinds=Counter()
for file in runs[0].rglob('*'):
    if not file.is_file(): continue
    rel=file.relative_to(runs[0])
    same=all((d/rel).is_file() and (d/rel).read_bytes()==file.read_bytes() for d in runs[1:])
    family='about-assets' if rel.parts[0]=='about' else 'mp3' if file.suffix=='.mp3' else 'other'
    kinds[(family,'shared' if same else 'varies')]+=file.stat().st_size
out['oneRunUpstreamSrc']={k[0]+':'+k[1]:v for k,v in kinds.items()}
out['savingsForIdenticalMediaOnly']=sum(kinds[(kind,'shared')]*(len(runs)-1) for kind in ('mp3','about-assets'))
print(json.dumps(out,indent=2))
