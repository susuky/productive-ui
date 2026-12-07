#!/usr/bin/env python3
"""Create only the new Morrow refinement2 from complete frozen194/refinement1 preimages."""
def main():
    from pathlib import Path
    import json,subprocess,difflib,datetime,shutil
    R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/morrow-evolution-195';E=R/'evidence/v08/morrow-evolution-195';W=R/'.artifacts/morrow-evolution-195'
    for p in (D,E,W):p.mkdir(parents=True,exist_ok=True)
    cap=subprocess.check_output(['df','-P','/'],text=True);assert int(cap.splitlines()[-1].split()[4].strip('%'))<80,cap
    plan=json.loads((E/'prepared-source.json').read_text())
    before=R/'docs/studies/morrow-press/refinement-1';after=R/'docs/studies/morrow-press/refinement-2'
    assert not after.exists(),'Refinement2 already exists; inspect evidence instead of overwriting.'
    for f,text in plan['original'].items():
        assert (before/f).read_text()==text,f
        assert (before/f).read_bytes()==(R/'evidence/v08/morrow-cold-194/source-frozen'/f).read_bytes(),f
    after.mkdir()
    for f,text in plan['candidate'].items():
        for directory,body in [(E/'source-before',plan['original'][f]),(E/'source-after',text)]:
            directory.mkdir(exist_ok=True);(directory/f).write_text(body)
        (after/f).write_text(text)
    assert (after/'seed.json').read_bytes()==(before/'seed.json').read_bytes()
    patch=''.join(''.join(difflib.unified_diff(plan['original'][f].splitlines(True),plan['candidate'][f].splitlines(True),fromfile='refinement-1/'+f,tofile='refinement-2/'+f)) for f in plan['original'])
    (D/'source.patch').write_text(patch)
    fixture_names=['operator-input.json','operator-native-input.json','native-saved-and-pending.json','native-after-blocked-details.json','native-failure-workspace-after-reload.json','operator-original-tide.svg','operator-original-garage.svg']
    fixture_dir=E/'fixtures';fixture_dir.mkdir()
    for f in fixture_names:
        (fixture_dir/f).write_bytes((R/'evidence/v08/morrow-cold-194'/f).read_bytes())
    syntax=[]
    for f in ['app.js','sw.js']:
        r=subprocess.run(['node','--check',str(after/f)],text=True,capture_output=True)
        syntax.append({'path':str((after/f).relative_to(R)),'exitCode':r.returncode,'stdout':r.stdout,'stderr':r.stderr})
        assert r.returncode==0,syntax[-1]
    (E/'syntax.json').write_text(json.dumps(syntax,indent=2)+'\n')
    (D/'README.md').write_text('# Morrow evolution195 — original artwork relations\n\nNew candidate: docs/studies/morrow-press/refinement-2/index.html. Frozen refinement1 and sealed cold194 remain unchanged. The original194 score62.5/100 belongs to refinement1; no new score is assigned.\n\nThe new source derives Artwork choices from the actual workspace, preserves an unchanged relation during contact edits, and keeps the observed broken-reference workspace operable for an explicit artwork choice in Details. Queue search/filter controls use intrinsic text height.\n\nNative original-workload, recovery and matched text-size verification is in progress. [Source patch](source.patch).\n')
    result={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'source':'docs/studies/morrow-press/refinement-2/','frozen1FiveFilesExact':True,'seedBytesUnchanged':True,'changedFiles':[f for f in plan['original'] if plan['original'][f]!=plan['candidate'][f]],'originalFixtureBytesCopied':fixture_names,'syntax':syntax,'df':cap}
    (E/'source-preparation.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps(result,ensure_ascii=False))
if __name__=='__main__':main()
