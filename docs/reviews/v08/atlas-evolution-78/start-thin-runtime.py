#!/usr/bin/env python3
"""Owned empty database with shared read-only frontend/media and candidate backend."""
from pathlib import Path
import argparse,json,os,secrets,socket
p=argparse.ArgumentParser();p.add_argument('--workspace',type=Path,required=True);p.add_argument('--dist',type=Path,required=True);p.add_argument('--source',type=Path,required=True);p.add_argument('--port',type=int,required=True)
a=p.parse_args();workspace=a.workspace.resolve();source=a.source.resolve();dist=a.dist.resolve()
with socket.socket() as sock:
 if sock.connect_ex(('127.0.0.1',a.port))==0:raise SystemExit('Requested port is occupied')
workspace.mkdir(parents=True,exist_ok=True,mode=0o700)
access=workspace/'local-development-access.json'
if access.exists():credential=json.loads(access.read_text())
else:
 credential={'accessCode':secrets.token_urlsafe(24)};access.write_text(json.dumps(credential)+'\n');access.chmod(0o600)
env=os.environ.copy();env.update(HOST='127.0.0.1',PORT=str(a.port),LOCAL_DB=str(workspace/'atlas.sqlite'),LOCAL_WEB_DIR=str(dist),LOCAL_DEV_AUTH_ENABLED='true',DEV_AUTH_SECRET=credential['accessCode'],CODEX_ENABLED='false')
fd=os.open(workspace/'runtime.log',os.O_WRONLY|os.O_CREAT|os.O_APPEND,0o600);os.dup2(fd,1);os.dup2(fd,2);os.close(fd)
os.chdir(source);os.execvpe('node',['node','--experimental-transform-types','scripts/local-server.ts'],env)
