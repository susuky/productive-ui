#!/usr/bin/env python3
"""Start an isolated Atlas review runtime with an optional native fixture."""
from pathlib import Path
import argparse
import json
import os
import secrets
import shutil
import sqlite3

parser = argparse.ArgumentParser()
parser.add_argument('--workspace', required=True, type=Path)
parser.add_argument('--port', required=True, type=int)
parser.add_argument('--fixture', type=Path)
parser.add_argument('--empty', action='store_true')
parser.add_argument('--dist', type=Path)
args = parser.parse_args()
if args.empty and args.fixture:
    parser.error('Choose --empty or --fixture.')
base = Path('/home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-44')
workspace = args.workspace.resolve()
workspace.mkdir(mode=0o700, parents=True, exist_ok=False)
shutil.copytree(base / 'source', workspace / 'source',
                ignore=shutil.ignore_patterns('node_modules', '.git', 'dist', '.state', '.cache'))
(workspace / 'source' / 'node_modules').symlink_to(
    Path('/home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-40/node_modules'),
    target_is_directory=True)
shutil.copytree(args.dist or base / 'dist-frozen', workspace / 'frontend')
db = workspace / 'atlas.sqlite'
if not args.empty:
    fixture = (args.fixture or base / 'fixtures/cold41-original.sqlite').resolve()
    with sqlite3.connect(f'file:{fixture}?mode=ro', uri=True) as original:
        with sqlite3.connect(db) as owned:
            original.backup(owned)
    backup_dir = Path(str(fixture) + '.backups')
    if backup_dir.exists():
        shutil.copytree(backup_dir, Path(str(db) + '.backups'))
credential = {'accessCode': secrets.token_urlsafe(24)}
access = workspace / 'local-development-access.json'
access.write_text(json.dumps(credential) + '\n')
access.chmod(0o600)
env = os.environ.copy()
env.update(HOST='127.0.0.1', PORT=str(args.port), LOCAL_DB=str(db),
           LOCAL_WEB_DIR=str(workspace / 'frontend'), LOCAL_DEV_AUTH_ENABLED='true',
           DEV_AUTH_SECRET=credential['accessCode'], CODEX_ENABLED='false')
log = workspace / 'runtime.log'
print(f'Local runtime http://127.0.0.1:{args.port}; private access file {access}; log {log}', flush=True)
fd = os.open(log, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
os.dup2(fd, 1)
os.dup2(fd, 2)
os.close(fd)
os.chdir(workspace / 'source')
os.execvpe('node', ['node', '--experimental-transform-types', 'scripts/local-server.ts'], env)
