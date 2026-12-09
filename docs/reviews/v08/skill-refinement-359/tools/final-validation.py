"""Freeze candidate 359's full values, runnable sources and observed checks."""
import difflib,json,pathlib,re,subprocess,tarfile
ROOT=pathlib.Path("/home/nvidia/ping/productive-ui")
D=ROOT/"docs/reviews/v08/skill-refinement-359"
E=ROOT/"evidence/v08/skill-refinement-359"
A=ROOT/".artifacts/skill-refinement-359"
baseline=ROOT/"docs/reviews/v08/capture-precision-357/after"
original=ROOT/".artifacts/kanso-cold-353/phase2/harbour-original"
input_source=ROOT/".artifacts/kanso-cold-353/phase2/final-full-day-with-pending.json"
paths=lambda root:sorted(p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file())
skill_paths=paths(baseline)
assert paths(D/"before")==paths(D/"after")==skill_paths and len(skill_paths)==60
assert all((baseline/p).read_bytes()==(D/"before"/p).read_bytes() for p in skill_paths)
changed=[p for p in skill_paths if (D/"before"/p).read_bytes()!=(D/"after"/p).read_bytes()]
assert changed==json.loads((D/"changedfiles.json").read_text()) and len(changed)==9
assert paths(original)==paths(A/"soundings-before") and len(paths(original))==14
assert all((original/p).read_bytes()==(A/"soundings-before"/p).read_bytes() for p in paths(original))
assert input_source.read_bytes()==(A/"original-full-day-with-pending.json").read_bytes()
for folder in ["soundings-after","soundings-route-b"]:
    assert paths(A/folder)==paths(original)
    assert json.loads((A/folder/"input.json").read_text())==json.loads(input_source.read_text())
all_app_paths=sorted(set(paths(A/"soundings-before"))|set(paths(A/"soundings-after")))
app_changed=[p for p in all_app_paths if (A/"soundings-before"/p).read_bytes()!=(A/"soundings-after"/p).read_bytes()]
app_diff="".join("".join(difflib.unified_diff((A/"soundings-before"/p).read_text().splitlines(keepends=True),(A/"soundings-after"/p).read_text().splitlines(keepends=True),fromfile="soundings-before/"+p,tofile="soundings-after/"+p)) for p in app_changed)
(D/"Soundings-source.diff").write_text(app_diff)
app_comparison={"originalFiles":paths(original),"selectedFiles":paths(A/"soundings-after"),"alternateFiles":paths(A/"soundings-route-b"),"originalSourceFullBytesEqual":True,"inputFullBytesEqual":True,"selectedInputFullValuesEqual":True,"alternateInputFullValuesEqual":True,"changed":app_changed}
(E/"soundings-source-comparison.json").write_text(json.dumps(app_comparison,indent=2)+"\n")
archive=A/"soundings-359.tar.gz"
members=[*(p for name in ["soundings-before","soundings-after","soundings-route-b"] for p in (A/name).rglob("*") if p.is_file()),A/"original-full-day-with-pending.json"]
with tarfile.open(archive,"w:gz") as stream:
    for p in sorted(members):stream.add(p,arcname=p.relative_to(A).as_posix(),recursive=False)
with tarfile.open(archive,"r:gz") as stream:
    archived_files=stream.getmembers()
    assert len(archived_files)==len(members)
    assert all(stream.extractfile(m).read()==(A/m.name).read_bytes() for m in archived_files)
python_paths=[D/"after/scripts/apple-guidance.py",D/"tools/worker.py",D/"tools/final-validation.py"]
for p in python_paths:compile(p.read_text(),str(p),"exec")
json_paths=sorted((D/"after/data").glob("*.json"))
for p in json_paths:json.loads(p.read_text())
entry=json.loads((D/"after/data/apple-guidance.json").read_text())
ids=[r["id"] for r in entry["entries"]]
assert len(ids)==len(set(ids))==23
front=(D/"after/SKILL.md").read_text()
assert front.startswith("---\n") and re.search(r"^name: productive-ui$",front,re.M)
assert len(front.splitlines())<500
javascript=[D/"after/scripts/capture-design.mjs",A/"soundings-after/app.mjs",*sorted((D/"tools").glob("*.mjs"))]
syntax=[]
for p in javascript:
    result=subprocess.run(["node","--check",str(p)],cwd=ROOT,text=True,capture_output=True)
    syntax.append({"path":str(p.relative_to(ROOT)),"exitCode":result.returncode,"stdout":result.stdout,"stderr":result.stderr})
    assert result.returncode==0
read=lambda name:json.loads((E/name).read_text())
apple=read("apple-matched-final/results.json")
assert len([r for r in apple if r["version"]=="after"])==10
assert all(r["returncode"]==0 and r["expected_topics_present"] for r in apple if r["version"]=="after")
journeys=read("journeys/full-results.json")
assert journeys["scenarios"][0]["savedRedoMissing"] is True
assert all(r["passed"] is True and r["exported"]==r["expectedExport"] for r in journeys["scenarios"][1:])
replacement=read("selected-replacement/results.json");assert replacement["passed"] is True
text200=read("text200-complete/results.json")
assert len(text200["results"])==4
assert all(r["fullValueSaveReload"] and r["pageFits"] and r["axesFit"] and r["scale"]["complete"] and r["scaleAfterSave"]["complete"] and not r["axe"]["violations"] and not r["renderedAudit"]["findings"] for r in text200["results"])
native=read("native-chrome200-window/results.json")
assert native["passed"] and native["zoom"]["factor"]==2 and native["resetZoom"]==1 and native["contextClosed"] and native["profileRemoved"]
capture=read("capture354/benchmark.json")
assert capture["coldOriginal"]["status"]=="different" and capture["coldBefore"]["status"]=="different"
assert capture["coldAfter"]["status"]=="verified" and capture["coldAfter"]["differences"]==[]
assert capture["negativeResult"]["status"]=="different" and capture["originalBytesUnchanged"]
audits=read("final-audits/results.json")
assert len(audits["cases"])==6 and all(r["passed"] and not r["axe"]["violations"] and not r["rendered"]["findings"] for r in audits["cases"])
composition=read("final-composition-observations.json")
assert all(r["snapshot"]["displayed"]==journeys["input"]["records"][0]["note"] for r in composition["results"])
assert all(abs(a["effectiveSize"]-14)<0.000001 for r in composition["results"] if r["name"]!="soundings-before" for a in r["snapshot"]["axes"])
benchmarks={
 "skillSource":read("skill-source-comparison.json"),"soundingsSource":app_comparison,
 "apple":apple,"savedWork":journeys,"selectedReplacement":replacement,
 "text200":text200,"native200":native,"capture354":capture,"compositions":composition,"normalAudits":audits,
 "preservedFirstFailures":["original353-apple-guidance-output.txt","apple-before-original-output.json","apple-matched-full/results.json","journeys/full-results.json","text200-first/results.json","text200-final/results.json","capture354/benchmark.json","native-chrome200/results.json"]
}
(E/"benchmarks.json").write_text(json.dumps(benchmarks,ensure_ascii=False,indent=2)+"\n")
result=subprocess.run(["python3","scripts/check.py"],cwd=ROOT,text=True,capture_output=True)
(E/"repository-check.log").write_text(result.stdout+result.stderr)
validation={
 "passed":result.returncode==0,"skillFiles":60,"changedSkillFiles":changed,
 "baselineFullBytesEqual":True,"originalSoundingsFullBytesEqual":True,"originalDataFullBytesEqual":True,
 "soundingsFilesEach":14,"archive":str(archive.relative_to(ROOT)),"archiveFiles":len(members),"archiveFullBytesEqual":True,
 "pythonCompiledWithoutBytecode":[str(p.relative_to(ROOT)) for p in python_paths],
 "jsonParsed":[str(p.relative_to(ROOT)) for p in json_paths],"javascriptSyntax":syntax,
 "appleCasesPassed":10,"soundingsJourneyWidths":[1440,390,320],"text200CasesPassed":4,
 "nativeZoom":2,"normalAuditsPassed":6,"capture354After":"verified","capture354NoScrollNegative":"different",
 "repositoryCheckExitCode":result.returncode,"repositoryCheckLog":"repository-check.log"
}
(E/"final-validation.json").write_text(json.dumps(validation,indent=2)+"\n")
print(json.dumps({k:validation[k] for k in ["passed","skillFiles","changedSkillFiles","soundingsFilesEach","archiveFiles","archiveFullBytesEqual","appleCasesPassed","text200CasesPassed","nativeZoom","normalAuditsPassed","capture354After","repositoryCheckExitCode"]},indent=2))
if result.returncode:print(result.stdout+result.stderr)
assert result.returncode==0
