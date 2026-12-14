#!/usr/bin/env python3
"""Install a project-local Claude Code edit hook for Productive UI's existing rendered audit."""
import argparse
import json
import shlex
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

SCRIPT = Path(__file__).resolve()
AUDIT = SCRIPT.with_name("audit-page.mjs")
EXTENSIONS = {".html", ".css", ".scss", ".js", ".jsx", ".ts", ".tsx", ".vue", ".svelte"}

def write_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")

def install(args):
    root = Path(args.project).resolve()
    config_path = root / ".productive-ui" / "edit-hook.json"
    settings_path = root / ".claude" / "settings.local.json"
    settings = json.loads(settings_path.read_text()) if settings_path.exists() else {}
    command = shlex.join([sys.executable, str(SCRIPT), "run", "--config", str(config_path)])
    entry = {"matcher": "Edit|Write", "hooks": [{"type": "command", "command": command, "timeout": 90}]}
    hooks = settings.setdefault("hooks", {}).setdefault("PostToolUse", [])
    if entry not in hooks:
        hooks.append(entry)
    write_json(config_path, {
        "project": str(root), "cwd": str(Path(args.runtime_root or root).resolve()),
        "url": args.url, "viewport": args.viewport, "ready": args.ready,
        "axe": args.axe, "report": str(root / ".productive-ui" / "edit-audit.json"),
        "command": command
    })
    write_json(settings_path, settings)
    print(json.dumps({"status": "installed", "settings": str(settings_path), "config": str(config_path),
                      "event": "PostToolUse", "matcher": "Edit|Write"}, indent=2))

def remove(args):
    root = Path(args.project).resolve()
    config_path = root / ".productive-ui" / "edit-hook.json"
    settings_path = root / ".claude" / "settings.local.json"
    config = json.loads(config_path.read_text())
    settings = json.loads(settings_path.read_text())
    entries = settings.get("hooks", {}).get("PostToolUse", [])
    for entry in list(entries):
        entry["hooks"] = [h for h in entry.get("hooks", []) if h.get("command") != config["command"]]
        if not entry["hooks"]:
            entries.remove(entry)
    write_json(settings_path, settings)
    config_path.unlink()
    print(json.dumps({"status": "removed", "settings": str(settings_path)}))

def run(args):
    config = json.loads(Path(args.config).read_text())
    event = json.load(sys.stdin)
    changed = event.get("tool_input", {}).get("file_path") or event.get("tool_response", {}).get("filePath")
    if event.get("hook_event_name") != "PostToolUse" or event.get("tool_name") not in {"Edit", "Write"}:
        return
    if not changed or Path(changed).suffix.lower() not in EXTENSIONS:
        return
    root = Path(config["project"])
    changed = Path(changed)
    changed = (changed if changed.is_absolute() else root / changed).resolve()
    if not changed.is_relative_to(root):
        return
    args = ["node", str(AUDIT), config["url"], "--viewport", config["viewport"], "--out", config["report"]]
    if config.get("ready"):
        args += ["--ready", config["ready"]]
    if config.get("axe"):
        args.append("--axe")
    result = subprocess.run(args, cwd=config["cwd"], capture_output=True, text=True, timeout=85)
    record = {
        "event": event["hook_event_name"], "tool": event["tool_name"], "file": str(changed),
        "at": datetime.now(timezone.utc).isoformat(), "exit": result.returncode,
        "report": config["report"], "stderr": result.stderr
    }
    write_json(root / ".productive-ui" / "edit-hook-last.json", record)
    detail = f"Productive UI rendered audit exit {result.returncode}; report: {config['report']}"
    print(json.dumps({"hookSpecificOutput": {"hookEventName": "PostToolUse", "additionalContext": detail}}))

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    actions = parser.add_subparsers(dest="action", required=True)
    setup = actions.add_parser("install")
    setup.add_argument("--project", required=True)
    setup.add_argument("--url", required=True)
    setup.add_argument("--runtime-root", help="Project providing Playwright and optional axe.")
    setup.add_argument("--viewport", default="390x640")
    setup.add_argument("--ready")
    setup.add_argument("--axe", action="store_true")
    uninstall = actions.add_parser("remove")
    uninstall.add_argument("--project", required=True)
    execute = actions.add_parser("run")
    execute.add_argument("--config", required=True)
    args = parser.parse_args()
    {"install": install, "remove": remove, "run": run}[args.action](args)

if __name__ == "__main__":
    main()
