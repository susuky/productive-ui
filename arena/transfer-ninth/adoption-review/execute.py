"""在隔離目錄執行本輪原始重算，僅讀當輪封存資料，保留原始 results.json。"""
import json, subprocess, tempfile, pathlib, shutil, sys
here=pathlib.Path(__file__).resolve().parent
root=here.parent
with tempfile.TemporaryDirectory(dir=here) as td:
    work=pathlib.Path(td)
    for folder in ['reviews','firsts','protocol.json','identity-reveal.json']:
        (work/folder).symlink_to(root/folder)
    shutil.copy2(root/'recompute.py',work/'recompute.py')
    run=subprocess.run([sys.executable,str(work/'recompute.py')],capture_output=True, text=True, check=True)
    recomputed=json.loads((work/'results.json').read_text())
    original=json.loads((root/'results.json').read_text())
    # Only the blind material and pre-decision metrics are in scope.
    original['adoption'].pop('independentDecision',None)
    diff=[k for k in sorted(set(recomputed)|set(original)) if recomputed.get(k)!=original.get(k)]
    out={'returnCode':run.returncode,'differentKeys':diff,'originalScriptOutput':json.loads(run.stdout),'preferences':recomputed['preference'],'rawCores':recomputed['rawCoreStatusCounts'],'rawSizes':recomputed['designatedViewportStatusCounts']}
    (here/'recomputed.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps(out,ensure_ascii=False,indent=2))
