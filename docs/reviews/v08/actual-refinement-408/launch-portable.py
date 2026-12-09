#!/usr/bin/env python3
"""Start an independent review runtime with a chosen frontend; no fixture import."""
import argparse, json, os, secrets, signal, socket, subprocess
from pathlib import Path

parser=argparse.ArgumentParser()
parser.add_argument('--dist', required=True, type=Path)
parser.add_argument('--state', required=True, type=Path)
parser.add_argument('--port', required=True, type=int)
parser.add_argument('--backend-root', type=Path, required=True)
args=parser.parse_args()
args.dist=args.dist.resolve()
args.state=args.state.resolve()
args.backend_root=args.backend_root.resolve()
assert (args.backend_root / 'scripts/local-server.ts').is_file()
assert args.dist.is_dir() and (args.dist/'index.html').is_file()
with socket.socket() as sock:
    assert sock.connect_ex(('127.0.0.1',args.port)) != 0, 'Requested port is already in use'
args.state.mkdir(parents=True,exist_ok=True,mode=0o700)
private=args.state/'access-private.json'
if private.exists():
    auth=json.loads(private.read_text())
else:
    auth={'accessCode':secrets.token_urlsafe(24),'sessionSecret':secrets.token_urlsafe(32)}
    private.write_text(json.dumps(auth));private.chmod(0o600)
env={k:v for k,v in os.environ.items() if not any(x in k for x in ['DATABASE','DB_PATH','LOCAL_DB','MEDIA_DIR','BACKUP_DIR','EXPORT_DIR','APP_ORIGIN','DEV_AUTH','SESSION_SECRET'])}
env.update(HOST='127.0.0.1',PORT=str(args.port),APP_ORIGIN=f'http://127.0.0.1:{args.port}',LOCAL_DEV_AUTH_ENABLED='true',DEV_AUTH_SECRET=auth['accessCode'],SESSION_SECRET=auth['sessionSecret'],LOCAL_DB=str(args.state/'atlas.sqlite'),MEDIA_DIR=str(args.state/'media'),BACKUP_DIR=str(args.state/'backups'),EXPORT_DIR=str(args.state/'exports'),LOCAL_WEB_DIR=str(args.dist),CODEX_ENABLED='false')
with (args.state/'runtime.log').open('a') as stream:
    process=subprocess.Popen([os.environ.get('NODE_BINARY', 'node'),'--experimental-transform-types','scripts/local-server.ts'],cwd=args.backend_root,env=env,stdout=stream,stderr=subprocess.STDOUT)
    def stop(signum,frame):
        if process.poll() is None:process.terminate()
    signal.signal(signal.SIGTERM,stop)
    signal.signal(signal.SIGINT,stop)
    print(json.dumps({'pid':process.pid,'origin':env['APP_ORIGIN'],'dist':str(args.dist),'state':str(args.state),'privateAuthFile':str(private)}),flush=True)
    raise SystemExit(process.wait())
