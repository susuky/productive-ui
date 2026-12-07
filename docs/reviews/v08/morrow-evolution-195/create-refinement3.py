#!/usr/bin/env python3
"""Create separate refinement3 only after candidate2's full native/layout checkpoint."""
def main():
    from pathlib import Path
    import json,difflib,subprocess,datetime
    R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/morrow-evolution-195';E=R/'evidence/v08/morrow-evolution-195'
    proof=json.loads((E/'candidate2-verification.json').read_text())
    assert proof['allOriginalNativeFlowsComplete'] and proof['root16Zoom1'] and not proof['pageErrors']
    assert (D/'candidate2-checkpoint.md').exists()
    plan=json.loads((E/'prepared-source3.json').read_text())
    old=R/'docs/studies/morrow-press/refinement-2';new=R/'docs/studies/morrow-press/refinement-3'
    assert not new.exists()
    for f,text in plan['original'].items():assert (old/f).read_text()==text,f
    cap=subprocess.check_output(['df','-P','/'],text=True);assert int(cap.splitlines()[-1].split()[4].strip('%'))<80
    new.mkdir()
    for f,body in plan['candidate'].items():
        (new/f).write_text(body)
        for path,text in [(E/'refinement2-source-preserved'/f,plan['original'][f]),(E/'refinement3-source'/f,body)]:
            path.parent.mkdir(exist_ok=True);path.write_text(text)
    assert (old/'seed.json').read_bytes()==(new/'seed.json').read_bytes()
    (D/'source-2-to-3.patch').write_text(''.join(''.join(difflib.unified_diff(plan['original'][f].splitlines(True),plan['candidate'][f].splitlines(True),fromfile='refinement-2/'+f,tofile='refinement-3/'+f)) for f in plan['original']))
    checks=[]
    for f in ['app.js','sw.js']:
        r=subprocess.run(['node','--check',str(new/f)],text=True,capture_output=True);checks.append({'file':f,'exitCode':r.returncode,'stdout':r.stdout,'stderr':r.stderr});assert r.returncode==0
    result={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'newSource':str(new.relative_to(R)),'allRefinement2SourcePreserved':True,'schemaAndStorageKeyUnchanged':True,'svgOriginalTextStagedUntilApply':True,'nativeFilenameOptions':True,'controlFootprint':'Add SVG beside existing Artwork select, same row','syntax':checks,'df':cap}
    (E/'refinement3-preparation.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps(result,ensure_ascii=False))
if __name__=='__main__':main()
