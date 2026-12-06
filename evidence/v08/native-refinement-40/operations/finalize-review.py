from pathlib import Path
import json, shutil, subprocess
W=Path("/home/nvidia/ping/productive-ui/.artifacts/native-refinement-40/worktree")
assert Path.cwd()==W
def run(argv):
    r=subprocess.run(argv,capture_output=True,text=True,check=True)
    return r.stdout
assert run(["git","branch","--show-current"]).strip()=="review/native-refinement-40"
E=Path("evidence/v08/native-refinement-40")
D=Path("docs/reviews/v08/native-refinement-40")
A=Path("/home/nvidia/ping/productive-ui/.artifacts/native-refinement-40")
final=json.loads((E/"final-native-comparison.json").read_text())
assert final["all_seven_complete_native_documents_equal"]
for variant in ["before","after"]:
    s=final["full_native_summaries"][variant]
    assert s["test_exit_code"]==0 and s["journey_complete"]
    assert s["all_complete_fields_equal"] and s["all_identities_equal"]
inspection=json.loads((E/"delivery-inspection.json").read_text())
assert inspection["ci_source_zip_equals_source_after"] and inspection["ci_complete_test_equals_retained_test"]
assert inspection["retained_test_equals_successful_before_test"]
assert not inspection["files_over_50MB"]
inspection["build_result_lines"]=[line for line in (E/"runs/47609406095/after/build.log").read_text().splitlines() if "BUILD" in line and "SUCCEEDED" in line]
(E/"delivery-inspection.json").write_text(json.dumps(inspection,ensure_ascii=False,indent=2)+"\n")
p=D/"METHOD.md"
s=p.read_text()
s += "\n## Completed pair and input-mode observation\n\nThe successful before job is 145949579251 in run 47607570495 (826.268 seconds, zero failures). The final after job is 145955382581 in run 47609406095 (1120.557 seconds, zero failures), built from source candidate 5b64f56f7c4e862852f7c0826658925a5039c0b4. The active native XCTest is directly equal in both packages.\n\nCapture 45 shows a native Zhuyin keyboard before and an English keyboard after. The observed note-field heights are 330 and 331 points. The report records this input-mode difference and attributes the substantial space improvement to the keyboard-closed empty form (263.33 to 449 points). Both form captures use the actual maximum accessibility category and the same 402 by 874 point viewport.\n"
p.write_text(s)
p=D/"failure-log.md"
s=p.read_text().replace("Final native outcome is recorded in README.md and final-native-comparison.json after this run completes.","This attempt completed successfully: the full native test passed in 1120.557 seconds with zero failures. The controller, Simulator and Simulator UI process were closed at 05:07:55 UTC; simctl shutdown returned 0. After has 129 complete-record comparison rows, 86 identity comparison rows and six whole-document continuity pairs, all equal. Seven exact-original whole native documents are equal across successful before and after. README.md and final-native-comparison.json retain the complete result.")
p.write_text(s)
artifacts=[
 {"run_id":47607570495,"variant":"before","job_id":145949579251,"conclusion":"success","artifact_id":15970133661,"size_in_bytes":163617022},
 {"run_id":47607570495,"variant":"after","job_id":145949579071,"conclusion":"failure","artifact_id":15969852413,"size_in_bytes":60289642},
 {"run_id":47608752450,"variant":"after","job_id":145953324788,"conclusion":"cancelled","artifact_id":15970009144,"size_in_bytes":12848},
 {"run_id":47609406095,"variant":"after","job_id":145955382581,"conclusion":"success","artifact_id":15971377845,"size_in_bytes":175960067}
]
for row in artifacts:
 row["job_url"]=f'https://github.com/susuky/productive-ui/actions/runs/{row["run_id"]}/job/{row["job_id"]}'
 row["artifact_url"]=f'https://github.com/susuky/productive-ui/actions/runs/{row["run_id"]}/artifacts/{row["artifact_id"]}'
(E/"ci-artifacts.json").write_text(json.dumps(artifacts,indent=2)+"\n")
ops=E/"operations"
ops.mkdir(exist_ok=True)
for name in ["final-download-analysis.log","root-final-command-results.json","final-delivery-inspection.log","final-delivery-inspection.py"]:
 if (A/name).exists(): shutil.copy2(A/name,ops/name)
shutil.copy2(A/"finalize-review.py",ops/"finalize-review.py")
(D/"OPERATIONS.md").write_text("""# Native refinement 40 operations

All product and review mutations use the independent worktree at /home/nvidia/ping/productive-ui/.artifacts/native-refinement-40/worktree, branch review/native-refinement-40. The root main worktree and the original native-cold-38 worktree were not used for staging or commits.

The ll1 task is 2bef71476bf34f3891695091bffd84f0 in local/productive-ui. The exact frozen source, app, original records and successful native path were read from the sealed review. Native builds and UI tests use the dedicated native-refinement-40 workflow.

The first product candidate is ca7c1610117e9cb3c24ab7c33541982ed3f86149. The pasteboard harness attempt is 7b25afa1f5b6f51aa0c972871ee87761adaef278. The final tested product source is 5b64f56f7c4e862852f7c0826658925a5039c0b4. The before evidence checkpoint is c16237137a98cc5c59c71794e83ff5248e358ead. The first candidate and all native attempts remain in the review.

The final after run was observed to completion without resubmitting it. When ll1 declined new exec commands due shared process capacity, those rejected commands had not started. The root agent's existing worker then performed exactly one artifact download followed sequentially by analyze-evidence.py and compare-final.py, each with exit 0. The supplied cwd and all outputs stayed within this review's owned paths. The command results and output are retained in evidence/v08/native-refinement-40/operations.

The final source ZIP and complete native test are compared directly with the retained source and successful-before test in delivery-inspection.json. No additional native test run was needed after both complete journeys passed.

The final after cleanup log records controller stopped, Simulator shutdown exit 0, and Simulator UI process stopped at 05:07:55 UTC. The successful before cleanup records controller stopped and Simulator shutdown exit 0 at 04:38:04 UTC. The cancelled compilation's original job teardown log is retained separately. Every ll1 process owned by the native-refinement-40 task was observed completed or cancelled and drained; task liveness reported running_count 0.

The original sealed review remains clean at f0bac20985dd36b1994e7db45f9a5cafca05e3ea. Its score and finding text are unchanged. This review's original-final.json and original-draft.json compare equal as complete native documents to their sealed originals.
""")
run(["git","add","--","docs/reviews/v08/native-refinement-40","evidence/v08/native-refinement-40"])
paths=run(["git","diff","--cached","--name-only"]).splitlines()
assert paths and all(p.startswith(("docs/reviews/v08/native-refinement-40/","evidence/v08/native-refinement-40/")) for p in paths)
print("Final owned files staged:",len(paths),flush=True)
run(["git","commit","--quiet","-m","Deliver verified native Afterlight refinement with full original before-after evidence"])
run(["git","push","--quiet","origin","review/native-refinement-40"])
head=run(["git","rev-parse","HEAD"]).strip()
status=run(["git","status","--short"])
result={"commit":head,"branch":"review/native-refinement-40","git_status":status,
        "source_after_tested_revision":"5b64f56f7c4e862852f7c0826658925a5039c0b4",
        "seven_complete_native_documents_equal":True,"build_result_lines":inspection["build_result_lines"],
        "readme":"docs/reviews/v08/native-refinement-40/README.md",
        "precise_patch":"evidence/v08/native-refinement-40/product.patch"}
(A/"final-handoff.json").write_text(json.dumps(result,indent=2)+"\n")
print(json.dumps(result,indent=2),flush=True)
