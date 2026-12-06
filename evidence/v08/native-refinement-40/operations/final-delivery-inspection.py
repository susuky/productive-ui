from pathlib import Path
import json, zipfile, subprocess
E=Path("evidence/v08/native-refinement-40")
after=E/"runs/47609406095/after"
source=E/"source-after/Afterlight-source/source/AfterlightApp.swift"
with zipfile.ZipFile(after/"deliverables/Afterlight-source.zip") as z:
    product_names=[n for n in z.namelist() if n.endswith("/source/AfterlightApp.swift") and not n.startswith("__MACOSX")]
    test_names=[n for n in z.namelist() if n.endswith("/tests/AfterlightUITests.swift") and not n.startswith("__MACOSX")]
    assert len(product_names)==1 and len(test_names)==1
    source_equal=z.read(product_names[0])==source.read_bytes()
    harness_equal=z.read(test_names[0])==(E/"NativeRefinementUITests.swift").read_bytes()
files=[p for d in [E,Path("docs/reviews/v08/native-refinement-40")] for p in d.rglob("*") if p.is_file()]
large=[{"path":str(p),"bytes":p.stat().st_size} for p in files if p.stat().st_size>50000000]
result={"ci_source_zip_equals_source_after":source_equal,"ci_complete_test_equals_retained_test":harness_equal,
        "retained_test_equals_successful_before_test":(E/"NativeRefinementUITests.swift").read_bytes()==(E/"attempts/01-first-candidate/NativeRefinementUITests.swift").read_bytes(),
        "source_after_revision":"5b64f56f7c4e862852f7c0826658925a5039c0b4",
        "build_result_lines":[x for x in (after/"build.log").read_text().splitlines() if "** BUILD" in x],
        "cleanup_log":(after/"cleanup.log").read_text(),
        "files_over_50MB":large,"file_count":len(files),"total_bytes":sum(p.stat().st_size for p in files),
        "deliverables":[{"path":str(p),"bytes":p.stat().st_size} for p in (after/"deliverables").iterdir() if p.is_file()]}
final=json.loads((E/"final-native-comparison.json").read_text())
final["keyboard_capture_observation"]={"capture":"45-largest-editor-keyboard","before_native_input_mode":"Zhuyin","after_native_input_mode":"English","screen_points":[402,874],"system_content_size":"accessibility-extra-extra-extra-large","interpretation":"The 330 to 331 point height difference is a native observation; no material keyboard-space improvement is attributed to it. The empty-form comparison is captured with the keyboard closed."}
(E/"final-native-comparison.json").write_text(json.dumps(final,ensure_ascii=False,indent=2)+"\n")
(E/"delivery-inspection.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
print(json.dumps(result,ensure_ascii=False,indent=2))
assert source_equal and harness_equal and result["retained_test_equals_successful_before_test"]
