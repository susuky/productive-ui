from pathlib import Path
import json, shutil, subprocess, zipfile
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/release-checks/integration-275'
revision='5b87ace46bac57fc4e0aad6e8f5487a1901a645b'
contexts=[
R/'docs/reviews/v08/ordinary-cold-271/source',
R/'docs/reviews/v08/ordinary-refinement-277/source-before',
R/'docs/reviews/v08/ordinary-refinement-277/source']
targets=[
'docs/reviews/v08/ordinary-evolution-214/HANDOFF.md',
'docs/reviews/v08/ordinary-evolution-214/source.patch',
'docs/reviews/v08/ordinary-evolution-214/validation-summary.json',
'evidence/v08/ordinary-evolution-214/screens/final-after-morrow-desktop.jpg',
'docs/reviews/v08/ordinary-cold-211/phase1-sealed.md']
added=[]
for context in contexts:
    for name in targets:
        source=R/name;target=context/name
        assert source.is_file() and not target.exists()
        target.parent.mkdir(parents=True,exist_ok=True)
        if source.suffix=='.md':
            title=source.read_text().splitlines()[0].lstrip('# ')
            target.write_text('# '+title+'\n\n[Read the complete original report](https://github.com/susuky/productive-ui/blob/'+revision+'/'+name+').\n\nThis link accompanies the unchanged frozen runtime source.\n')
            mode='Original report at the exact published revision'
        else:
            shutil.copyfile(source,target)
            assert target.read_bytes()==source.read_bytes()
            mode='Direct original file copy'
        added.append({'path':str(target.relative_to(R)),'original':name,'mode':mode})
zip_path=R/'docs/reviews/v08/ordinary-refinement-277/candidate-source.zip'
before=E/'before-context-source277.zip'
assert not before.exists()
shutil.copyfile(zip_path,before)
with zipfile.ZipFile(zip_path,'r') as archive:
    original={i.filename:archive.read(i.filename) for i in archive.infolist()}
print('Original archive names',list(original)[:5])
with zipfile.ZipFile(zip_path,'a',compression=zipfile.ZIP_DEFLATED) as archive:
    prefix='source/' if any(n.startswith('source/docs/') for n in original) else ''
    for name in targets:
        archive.write(contexts[-1]/name,prefix+name)
with zipfile.ZipFile(zip_path,'r') as archive:
    assert all(archive.read(name)==value for name,value in original.items())
native=[p for p in (R/'evidence/v08/actual-cold-264').rglob('*.zip') if 'trace' not in p.name and '/private/' not in str(p)]
report={'originalFailure':'check48049935277-failure.log','addedContextReferences':added,'frozenRuntimeFilesChanged':0,'archiveOriginalEntries':len(original),'archiveAddedContextEntries':len(targets),'archiveOriginalBytesUnchanged':True,'completeNativeArchives':[str(p.relative_to(R)) for p in native]}
(E/'context-link-repair.json').write_text(json.dumps(report,indent=2)+'\n')
(R/'docs/reviews/v08/ordinary-refinement-277/ARCHIVE-CONTEXT.md').write_text('# Source archive context\n\nThe original96 frozen files remain byte-for-byte unchanged. The archive also includes five context references required by the included historical README: two links to the complete original reports at commit '+revision+', the original source patch, validation data and native screenshot. The first archive is retained in the integration275 evidence.\n')
print(json.dumps({'addedContextFiles':len(added),'nativeArchives':len(native),'originalRuntimeEntries':len(original),'sourceFilesChanged':0}))
