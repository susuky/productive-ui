#!/usr/bin/env python3
"""Replay the public SVG-Edit native file flows in a fresh output directory."""
from pathlib import Path
import argparse, subprocess, os, shutil, json
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument("--output",type=Path,required=True)
args=parser.parse_args()
source=Path(__file__).resolve().parent/"native"
destination=args.output.resolve()
destination.mkdir(parents=True,exist_ok=False)
for folder in ["review","helpers"]:
 (destination/folder).mkdir()
for name in ["visible.cjs","direct.cjs","harness.cjs","common.cjs","native-picker.cjs","contexts.cjs","render2.py"]:
 shutil.copy2(source/"review"/name,destination/"review"/name)
shutil.copytree(source/"review/inputs",destination/"review/inputs")
shutil.copy2(source/"helpers/editor.cjs",destination/"helpers/editor.cjs")
display=subprocess.Popen(["Xvfb","-displayfd","1","-screen","0","1600x1050x24","-nolisten","tcp"],stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
commands=[]
try:
 env=dict(os.environ,DISPLAY=":"+display.stdout.readline().strip(),SERIAL="1")
 for argv in [
  ["node","visible.cjs","^visible-AB-as-esc$"],
  ["node","direct.cjs","^direct-compact-coast$"],
  ["/usr/bin/python3","render2.py"],
  ["node","contexts.cjs",r"/(continued|glyphs)\.svg$"],
 ]:
  result=subprocess.run(argv,cwd=destination/"review",env=env,capture_output=True,text=True,timeout=180)
  log="command-"+str(len(commands)+1)+".log"
  (destination/log).write_text(result.stdout+result.stderr)
  commands.append(dict(argv=argv,exitCode=result.returncode,log=log))
  print(result.stdout,flush=True)
finally:
 display.terminate()
 display.wait(timeout=5)
(destination/"commands.json").write_text(json.dumps(commands,indent=2)+"\n")
cases=[json.loads(p.read_text()) for p in (destination/"review/runs").glob("*/*/data.json")]
svg=json.loads((destination/"review/readback/svg.json").read_text())
received=[json.loads(line) for line in (destination/"review/readback/browser.jsonl").read_text().splitlines()]
summary=dict(flows=len(cases),checks=sum(len(c["checks"]) for c in cases),
 failedChecks=[r for c in cases for r in c["checks"] if not r["pass"]],
 stops=[c.get("stop") for c in cases if c.get("stop")],
 browserErrors=[e for c in cases for e in c["errors"]],
 actualSavedFiles=sum(len(c["downloads"]) for c in cases),
 parsedSVG=len(svg),parseFailures=[r for r in svg if r.get("failure")],
 reopened=len(received),reopenFailures=[r for r in received if r["issues"] or r.get("stop") or r["errors"]],
 actualTokens=None,costUSD=None)
(destination/"results.json").write_text(json.dumps(summary,ensure_ascii=False,indent=2)+"\n")
print(json.dumps(summary,ensure_ascii=False))
raise SystemExit(int(any(c["exitCode"] for c in commands) or len(cases)!=6 or len(received)!=6 or any(summary[k] for k in ["failedChecks","stops","browserErrors","parseFailures","reopenFailures"])))
