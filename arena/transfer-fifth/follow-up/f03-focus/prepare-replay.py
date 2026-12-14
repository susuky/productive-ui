#!/usr/bin/env python3
"""Prepare a recorded SVG correction version in a new replay directory."""
from pathlib import Path
import argparse,json,shutil,tarfile,tempfile,subprocess
HERE=Path(__file__).resolve().parent
ROOT=next(p for p in HERE.parents if (p/"arena/transfer-fifth/protocol.json").is_file())
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument("--version",required=True,choices=[f"v{n}" for n in range(1,33)])
parser.add_argument("--output",required=True,type=Path)
args=parser.parse_args()
dest=args.output.resolve()
if dest.exists():parser.error("Choose a new output directory.")
review_name="output/v8/multiline" if args.version=="v8" else ("independent" if args.version=="v1" else "independent-"+args.version)
site=HERE/("reviewed-"+args.version)/"site"
if (not site.is_dir() and not (site.parent/"snapshot.tar.xz").is_file()) or not (HERE/review_name).is_dir():parser.error("This version and its recorded review or author reproduction must be preserved first.")
dest.mkdir(parents=True)
def copy_version(version,target,source_target=None):
 version_dir=HERE/("reviewed-"+version)
 def copy_from(folder):
  shutil.copytree(folder/"site",target)
  if source_target is not None:
   shutil.copytree(ROOT/"arena/transfer-fifth/firsts/f03/source",source_target)
   if (folder/"source").is_dir():shutil.copytree(folder/"source",source_target,dirs_exist_ok=True)
 if (version_dir/"site").is_dir():
  copy_from(version_dir)
 else:
  with tempfile.TemporaryDirectory(dir=dest) as temp:
   with tarfile.open(version_dir/"snapshot.tar.xz","r:xz") as archive:
    archive.extractall(temp,filter="data")
   copy_from(Path(temp))
copy_version(args.version,dest/"site",dest/"source")
if int(args.version[1:])>=3:
 previous=HERE/f"reviewed-v{int(args.version[1:])-1}"/"site"
 copy_version("v"+str(int(args.version[1:])-1),dest/"control")
shutil.copytree(ROOT/"arena/transfer-fifth/firsts/f03/site",dest/"first")
shutil.copytree(ROOT/"arena/transfer-fifth/inputs/svg-palettes/app/dist/editor",dest/"original")
shutil.copytree(HERE/"replay-support/fixtures",dest/"fixtures")
if (HERE/"independent-v5/bay.svg").is_file():shutil.copy2(HERE/"independent-v5/bay.svg",dest/"fixtures/bay-v5.svg")
shutil.copy2(ROOT/"arena/transfer-fifth/inputs/svg-palettes/samples/harbor.svg",dest/"fixtures/harbor.svg")
(dest/"helpers").mkdir()
shutil.copy2(HERE/"replay-support/editor.cjs",dest/"helpers/editor.cjs")
for source in HERE.glob("*.svg"):shutil.copy2(source,dest/source.name)
# Restore recorded screenshots and larger action traces from their published revisions.
media=json.loads((HERE/"historical-review-screens.json").read_text())
screens=set()
traces=set()
screen_revisions=[]
trace_revisions=[]
trace_archive=json.loads((HERE/"historical-review-traces.json").read_text())
for batch in [media,*media.get("additionalArchives",[]),trace_archive]:
    selected={x["path"] for x in batch.get("screens",batch.get("records",[])) if x["path"].startswith(review_name+"/")}
    if not selected:continue
    prefix=batch.get("location",media["location"])+"/"
    command=["git","archive",batch["revision"],"--",prefix+review_name]
    proc=subprocess.Popen(command,cwd=ROOT,stdout=subprocess.PIPE)
    with tarfile.open(fileobj=proc.stdout,mode="r|") as archive:
        for member in archive:
            relative=member.name.removeprefix(prefix)
            if member.isfile() and relative in selected:
                out=dest/"recorded-review"/Path(relative).relative_to(review_name)
                out.parent.mkdir(parents=True,exist_ok=True)
                with archive.extractfile(member) as source,out.open("wb") as target:shutil.copyfileobj(source,target)
    if proc.wait():raise RuntimeError("Recorded review files could not be restored.")
    if "records" in batch:
        traces.update(selected)
        trace_revisions.append(batch["revision"])
    else:
        screens.update(selected)
        screen_revisions.append(batch["revision"])
review=dest/"review";review.mkdir()
if args.version=="v27":shutil.copytree(HERE/review_name/"inputs",review/"inputs")
if args.version=="v11":
    shutil.copytree(HERE/review_name/"data",review/"data")
    for folder in ["screens","checks","native"]:(review/folder).mkdir()
    old_files=dest/"fixtures/old-v10";old_files.mkdir()
    for label in ["tide","bell"]:
        for width in [1440,390,320]:
            folder=f"layout2-{label}-{width}"
            (old_files/folder).mkdir()
            shutil.copy2(HERE/"output/v11/native"/folder/"translated.svg",old_files/folder/"translated.svg")
if args.version=="v23":
    for folder in ["files","runs","shots"]:(review/folder).mkdir()
    for name in ["clean-1440-old.svg","orig-1440-upstream.svg",*[f"lines-{w}-restored.svg" for w in [1440,390,320]]]:
        shutil.copy2(HERE/review_name/"files"/name,review/"files"/name)
changed=[]
replacements=[
 (".artifacts/joint-iteration/v5-input-research/svg-edit/prepared/build/dist/editor",str(dest/"original")),
 (".artifacts/joint-iteration/arena-navigation-independent-v3",str(dest/"arena-replay")),
 ("path.join(root,'arena/transfer-fifth/inputs/svg-palettes/app/dist/editor')","path.resolve(__dirname,'../original')"),
 ("path.join(__dirname,'..','reviewed-v29/site')","path.resolve(__dirname,'../site')"),
 ("../../../../v5-input-research/svg-edit/prepared/build/dist/editor","../original"),
 ("../../../../v5-input-research/svg-edit/prepared/private-review/fixtures","../fixtures"),
 ("../../../inputs/svg-palettes/samples/harbor.svg","../fixtures/harbor.svg"),
 ("../output/v11/native/","../fixtures/old-v10/"),
 ("../../../replay-support/editor.cjs","../helpers/editor.cjs"),
 ("../../../reviewed-v7/site","../control"),
 ("../../../app/dist/editor","../site"),
 (f"../reviewed-{args.version}/site","../site"),
 (f"../reviewed-v{int(args.version[1:])-1}/site","../control"),
 ("../replay-support/editor.cjs","../helpers/editor.cjs"),
 ("../independent-v5/bay.svg","../fixtures/bay-v5.svg"),
 ("../../../../../../arena/transfer-fifth/inputs/svg-palettes/app/dist/editor","../original"),
 ("../../../private/svg/editor.cjs","../helpers/editor.cjs"),
 ("../../../private/svg/fixtures","../fixtures"),
 ("../app/dist/editor","../site"),
 ("../reviewed-v2/site","../control"),
 ("../reviewed-v3/site","../control"),
 (str(ROOT/"arena/transfer-fifth/firsts/f03/site"),"../first"),
 (str(ROOT/"arena/transfer-fifth/inputs/svg-palettes/app/dist/editor"),"../original"),
 ("'arena/transfer-fifth/firsts/f03/site'","path.resolve(__dirname,'../first')"),
 ("'arena/transfer-fifth/inputs/svg-palettes/app/dist/editor'","path.resolve(__dirname,'../original')")
]
sources=list((HERE/review_name).iterdir())
if args.version=="v29":
 # Repeat the original v28 failure with the same fixture and gesture sequence on v29.
 sources.extend(HERE/"independent-v28"/name for name in ("keybreak.cjs","lab.cjs","Wren.svg"))
for source in sources:
 if not source.is_file() or source.suffix not in {".cjs",".js",".mjs",".py",".sh",".svg",".ndjson"}:continue
 target=review/source.name
 if source.suffix==".svg":shutil.copy2(source,target);continue
 original=source.read_text();text=original
 if args.version=="v29" and source.name=="lab.cjs":text=text.replace("../reviewed-v28/site","../site")
 for old,new in replacements:text=text.replace(old,new)
 target.write_text(text);shutil.copymode(source,target)
 if text!=original:changed.append(source.name)
record={"version":args.version,"recordedReview":str((HERE/review_name).relative_to(ROOT)),
 "recordedSite":str(site.relative_to(ROOT)),"recordedSnapshot":str((site.parent/"snapshot.tar.xz").relative_to(ROOT)) if (site.parent/"snapshot.tar.xz").is_file() else None,"preparedDirectory":str(dest),
 "restoredRecordedScreenshots":len(screens),"recordedScreenshotsRevision":screen_revisions[0] if len(screen_revisions)==1 else None,"recordedScreenshotsRevisions":screen_revisions,
 "restoredRecordedTraces":len(traces),"recordedTracesRevisions":trace_revisions,
 "modifiedPreparedScriptPaths":changed,"sourceChange":"Only copied helper, fixture and version entry paths change. Original scripts, judgments, outputs and product files are retained."}
(dest/"preparation.json").write_text(json.dumps(record,ensure_ascii=False,indent=2)+"\n")
if args.version=="v1":
 command="cd review\nnode tab.cjs\n# Keyboard Undo followed by canvas input is retained as a v1 failure.\n"
elif args.version=="v2":
 command="cd review\nnode loss.cjs typing-replay candidate\n# Full recorded sequence:\nbash replay.sh full-replay"
elif args.version=="v3":
 command="cd review\nnode single-tab.cjs replay-id candidate 390,320 opened\n# The saved duplicate IDs are a retained v3 failure."
elif args.version=="v4":
 command="cd review\nnode reproduce.cjs\n# The saved stale-property edit is a retained v4 failure."
elif args.version=="v5":
 command="cd review\nbash replay.sh\n# The toolbar gesture failures are retained."
elif args.version=="v6":
 command="cd review\nnode replay.cjs replay swipes,rename,clone,delete,move_top v6 390,320\n# For every recorded condition: bash replay.sh all"
elif args.version=="v7":
 command="cd review\nnode replay.cjs replay\n# The native export after Undo is a retained v7 failure."
elif args.version=="v8":
 command="cd review\nmkdir native-fill\nnode replay-native-fill.cjs\n# Author reproduction: v8 writes invalid tspan coordinates on Undo; v7 remains the control."
elif args.version=="v9":
 command="cd review\nnode ime.cjs rerun-ime\n# The uncommitted composition text is a retained v9 failure. For every recorded sequence: bash replay.sh"
elif args.version=="v10":
 command="cd review\nnode confirm.cjs\n# Parent coordinate-list moves and native composition Undo are retained v10 failures.\n# Reopened multiline text: node layout2.cjs; node values.cjs; node again.cjs"
elif args.version=="v11":
 command="cd review\nnode isolated.cjs\nnode groupColor.cjs\n# Redo after leaving text focus and grouped palette deselection are retained v11 failures. Each preparation uses fresh checks/, screens/ and native/ folders."
elif args.version=="v12":
 command="cd review\nnode replay.cjs fresh-replay clipboard\n# The reviewed editor preserves its six unit-paste failures; the upstream value checks pass with its original Save errors retained.\n# Full original contract: node replay.cjs full-replay"
elif args.version=="v13":
 command="cd review\nnode check-12.cjs palDelete\nnode check-16.cjs angle,touchshift,step\n# The reviewed palette deletion and original upstream behavior failures remain visible.\n# Full contract: bash replay.sh"
elif args.version=="v14":
 command="cd review\nbash replay.sh color\n# Explicit tspan colors stay unchanged in this retained failed version.\n# Full native contract: bash replay.sh"
elif args.version=="v15":
 command="cd review\nbash replay.sh regression\n# Unit-draft ArrowDown writes a negative width in this retained failed version.\n# Full native contract: bash replay.sh"
elif args.version=="v16":
 command="cd review\nRUN=replay-mini node minimal.cjs\n# A legal draft is lost when the native step is bounded in this retained failed version.\n# Full contract: bash replay.sh"
elif args.version=="v17":
 command="cd review\nOUT=fresh-replay node edges.cjs\nOUT=fresh-replay node after.cjs\n# Unit radius and text continuation remain failures in this retained version.\n# Full contract: bash replay.sh"
elif args.version=="v18":
 command="cd review\nbash replay.sh precision\n# Unit-step precision and range failures are retained.\n# Full contract: bash replay.sh all"
elif args.version=="v19":
 command="cd review\nbash replay.sh quick\n# Middle-text Undo/Redo and continued input remain failures in this retained version.\n# Full contract: bash replay.sh full"
elif args.version=="v20":
 command="cd review\nbash replay.sh short\n# Child-text focus and deselection label failures remain recorded.\n# Full contract: bash replay.sh full"
elif args.version=="v21":
 command="cd review\nnode unit-button.cjs native-unit\n/usr/bin/python3 render.py native-unit\nnode new-chromium.cjs native-unit\n# The unit draft disables the pointer decrement while ArrowDown still decrements.\n# Full recorded contract: bash replay.sh"
elif args.version=="v22":
 command="cd review\nbash rerun.sh alpha 1440 390 320\n# Fractional opacity truncation remains a recorded failure.\n# Upstream control: bash rerun.sh upstream 1440"
elif args.version=="v23":
 command="cd review\nnode freshhit.cjs\n# Legacy multiline glyph hits still insert into the wrong line.\n# Compact and native controls: node hit.cjs"
elif args.version=="v24":
 command="cd review\nnode events.cjs candidate\n# Desktop word-range displacement is retained; phone double taps do not dispatch dblclick.\n# Original upstream control: node events.cjs vendor"
elif args.version=="v25":
 command="cd review\nnode saving.cjs save-replay\n# Save clears text selection; immediate Undo/Redo and typing retain the recorded focus failure."
elif args.version=="v26":
 command="cd review\nnode compareDirect.cjs\n# Real phone double taps still move only the caret; retained native exports and upstream controls expose the observed failure."
elif args.version=="v27":
 command="cd review\nnode cases.cjs\nnode visible.cjs '^visible-AB-as-esc$'\nnode direct.cjs '^direct-compact-coast$'\n/usr/bin/python3 render2.py\nnode contexts.cjs\n# Complete original contract and retained first attempts: see independent-v27/review.md."
elif args.version=="v28":
 command="cd review\nW=320 node keybreak.cjs\n# The retained v28 joins taps across an intervening ArrowRight. Read retap mode and native events in the new JSON files.\n# Full recorded contract: see independent-v28/review.md."
elif args.version=="v29":
 command="""# Start in the prepared directory, with ROOT set to the repository root.
export NODE_PATH="$ROOT/node_modules"
W=320 node review/keybreak.cjs
# The three keybreak-*-320.json files should show 'select' at retap and movement on ArrowRight.
# Full independent replay with Xvfb, xdotool, Python GI and librsvg, in a new directory:
bash review/replay.sh "$ROOT" "$PWD/site/index.html" "$PWD/replay" """
elif args.version=="v30":
 command="""# Start in this prepared directory.
export NODE_PATH="$ROOT/node_modules"
node review/keyboard.cjs "$PWD/site" "$PWD/focus-replay"
node review/replay.cjs "$PWD/site" "$PWD/native-replay"
# Shift+Tab escapes the dialog and keyboard Open/Save does not fire in this recorded version.
"""
elif args.version=="v31":
 command="""# Start in this prepared directory, with ROOT set to the repository root.
export NODE_PATH="$ROOT/node_modules"
export D="$PWD/replay" A="$PWD/arena-replay" S="$PWD/site"
P="$PWD"
mkdir "$D" "$A"
cp review/sapphire.svg "$D/sapphire.svg"
cd "$ROOT"
node "$P/review/decline.cjs"
node "$P/review/restart.cjs"
node "$P/review/recovery.cjs"
# This version retains palette persistence after No local storage, unchecked persistent consent and the 320 px palette position failure.
"""
elif args.version=="v32":
 (dest/"arena-replay").mkdir(exist_ok=True)
 command="""# Start in this prepared directory, with ROOT set to the repository root.
export NODE_PATH="$ROOT/node_modules"
node review/storage.cjs
node review/pal.cjs
node review/shift.cjs
# Native GTK open/save and a fresh Chromium handoff; requires Xvfb, xdotool and ImageMagick:
node review/native.cjs
node review/resume.cjs
# The original canvas Tab selection behavior and its two failed input sequences remain in independent-v32.
"""
(dest/"README.md").write_text("# Versioned SVG replay\n\nVersion: "+args.version+". The selected product is in site/, with original upstream and first submission beside it. Use the repository's installed Playwright and Chromium (CHROME when supported).\n\nThe original review remains at "+record["recordedReview"]+". Older screenshots are restored in recorded-review/ from the recorded Git revision.\n\nRun inside this prepared directory:\n\n```sh\n"+command+"\n```\n")
print(json.dumps(record,ensure_ascii=False))
