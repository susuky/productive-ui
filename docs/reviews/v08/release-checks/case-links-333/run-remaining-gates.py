#!/usr/bin/env python3
"""Run the existing CI gates that follow the case viewer; write output in this review."""
from pathlib import Path
import json, os, subprocess, sys
workspace, output, node = map(Path, sys.argv[1:4])
output.mkdir(parents=True, exist_ok=True)
env = {**os.environ, "BROWSER_CHANNEL": "chromium", "PATH": str(node.parent) + os.pathsep + os.environ["PATH"]}
queue = "process.env.QUEUE_CANDIDATE='docs/arena/candidates/queue-productive-ui-v08-1/index.html';process.env.QUEUE_REPORT='docs/reviews/v08/showcase/queue-journeys/verification.json';process.env.QUEUE_EVIDENCE_PREFIX='docs/reviews/v08/showcase/queue-journeys/';import('./docs/arena/notes/queue-v07-verify.mjs')"
commands = [
    ("studies", [str(node), "scripts/verify-studies.mjs"]),
    ("margin", [str(node), "scripts/verify-margin-design.mjs"]),
    ("queue", [str(node), "-e", queue]),
    ("festival", [str(node), "scripts/verify-festival.mjs"]),
    ("audit-cli", [str(node), "scripts/verify-audit-cli.mjs"]),
    ("text-enlargement", [str(node), "skills/productive-ui/scripts/text-enlargement.test.mjs"]),
    ("independent-audit", [str(node), "scripts/verify-independent-audit.mjs"]),
    ("export", [sys.executable, "scripts/export-design-system.test.py"]),
    ("diagram", [sys.executable, "scripts/read-diagram.test.py", "-v"]),
    ("editorial-diagram", [sys.executable, "scripts/read-editorial-diagram.test.py", "-v"]),
]
results = []
for name, command in commands:
    with (output / (name + ".log")).open("w") as stream:
        process = subprocess.Popen(command, cwd=workspace, env=env, stdout=stream, stderr=subprocess.STDOUT)
        record = {"name": name, "command": command, "pid": process.pid, "exitCode": None}
        results.append(record)
        (output / "results.json").write_text(json.dumps(results, indent=2) + "\n")
        record["exitCode"] = process.wait()
        (output / "results.json").write_text(json.dumps(results, indent=2) + "\n")
        print(name, record["exitCode"], flush=True)
sys.exit(int(any(item["exitCode"] != 0 for item in results)))
