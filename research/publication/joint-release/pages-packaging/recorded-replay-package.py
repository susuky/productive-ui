from pathlib import Path, PurePosixPath
import json,subprocess,tempfile,shutil
here=Path(__file__).resolve().parent
site=here/'site'
orig=json.load(open(here.parent/'transfer-fifth/publication-checks/build-pages-9a97e60.json'))
updated=json.load(open(here/'build-pages.json'))
before=json.load(open(here/'before.json'))
sizes={p.relative_to(site):p.stat().st_size for p in site.rglob('*') if p.is_file()}
old={p:s for p,s in sizes.items() if not p.is_relative_to('arena/shared')}
changed=['about.html','ui.js','multitrack.js','dist/wavesurfer.js']
all_audio=sorted(Path('docs/arena/candidates').glob('audio-regions-*/upstream/src'))
with tempfile.TemporaryDirectory(dir=here) as tmp:
    t=Path(tmp)
    (t/'scripts').mkdir();(t/'docs').mkdir()
    (t/'scripts/build-pages.py').write_bytes(subprocess.check_output(['git','show',orig['revision']+':scripts/build-pages.py']))
    shutil.copy2('docs/sitemap.xml',t/'docs')
    for folder in all_audio:
        for f in changed+['index.html']:
            p=folder/f
            (t/p).parent.mkdir(parents=True,exist_ok=True)
            shutil.copy2(p,t/p)
        for pattern in ('about/*','mp3/multi/*.mp3','piano-sample.mp3','test.mp3'):
            for media in folder.glob(pattern):
                shared=site/'arena/shared/audiomass'/media.relative_to(folder)
                assert shared.read_bytes()==media.read_bytes()
                old[media.relative_to('docs')]=media.stat().st_size
    subprocess.run(['python3',t/'scripts/build-pages.py','--destination','comparison','--revision',orig['revision']],check=True,stdout=subprocess.DEVNULL)
    for folder in all_audio:
        for name in changed:
            p=(folder/name).relative_to('docs')
            old[p]=(t/'comparison'/p).stat().st_size
def align(n,b):
    return ((n+b-1)//b)*b
def metrics(files):
    kept={p:s for p,s in files.items() if all(not part.startswith('.') for part in p.parts)}
    dirs={d for f in kept for d in f.parents}
    paths=['./'+str(p) for p in kept]+['./'+str(d)+'/' for d in dirs]
    extra=sum(512+align(len(x.encode())+1,512) for x in paths if len(x.encode())>100)
    return {'files':len(files),'publishedBytes':sum(files.values()),'uploadedRegularFiles':len(kept),'tarDirectoryCount':len(dirs),'uploadedLogicalBytes':sum(kept.values()),'rawTarByEntry':align(sum(align(s,512) for s in kept.values())+len(paths)*512+extra+1024,10240),'fileBlocks4KiB':sum(align(s,4096) for s in kept.values()),'minimumDirectoryBlocks4KiB':4096*len(dirs),'tarLongPathCount':sum(len(x.encode())>100 for x in paths),'longestTarPathBytes':max(len(x.encode()) for x in paths)}
out={'before':metrics(old),'after':metrics(sizes),'reduction':sum(old.values())-sum(sizes.values()),'media':{'runs':len(all_audio),'singleCopyFiles':len([p for p in sizes if p.is_relative_to('arena/shared')]),'unchangedMediaAcrossAllRuns':True},'actualStreamedTarBytes':int((here/'tar-bytes.txt').read_text()),'actualBuildDiskBytes':int((here/'site-on-disk.txt').read_text().split()[0]),'checkoutWithBuildUniqueBytesExcludingGitAndNodeModules':int((here/'checkout-with-build.txt').read_text().split()[0])}
print(json.dumps(out,indent=2))
for report,key in ((orig,'before'),(updated,'after')):
    assert (out[key]['files'],out[key]['publishedBytes'])==(report['files'],report['publishedBytes'])
assert out['actualStreamedTarBytes']==out['after']['rawTarByEntry']
