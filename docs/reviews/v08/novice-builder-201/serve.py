#!/usr/bin/env python3
"""Serve only the documentation tree for this static framing-studio review."""
import argparse
import functools
import http.server
import pathlib
import subprocess

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--port', type=int, choices=range(24440, 24444), default=24440)
args = parser.parse_args()
disk = subprocess.run(['df', '-P', '/'], check=True, capture_output=True, text=True).stdout
print(disk, end='', flush=True)
used = int(disk.splitlines()[1].split()[4].rstrip('%'))
if used >= 80:
    raise SystemExit('Root filesystem Use% must be strictly below 80 before starting.')
root = pathlib.Path(__file__).resolve().parents[4]
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(root / 'docs'))
try:
    server = http.server.ThreadingHTTPServer(('127.0.0.1', args.port), handler)
except OSError as error:
    raise SystemExit(f'Port {args.port} is unavailable: {error}')
print(f'Open http://127.0.0.1:{args.port}/studies/frame-studio/', flush=True)
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass
finally:
    server.server_close()
