"""Operate the observed GTK Save File dialog on an owned Xvfb display."""
import argparse,json,os,subprocess,time
from pathlib import Path
from PIL import ImageGrab
p=argparse.ArgumentParser();p.add_argument('--display',required=True);p.add_argument('--file',required=True,type=Path);p.add_argument('--evidence',required=True,type=Path);a=p.parse_args()
a.evidence.mkdir(parents=True,exist_ok=True)
env={**os.environ,'DISPLAY':a.display}
def xdo(*args):
 r=subprocess.run(['xdotool',*args],env=env,text=True,capture_output=True)
 if r.returncode:raise RuntimeError(r.stderr or 'xdotool returned '+str(r.returncode))
 return r.stdout.strip()
window=None;deadline=time.monotonic()+8
while time.monotonic()<deadline:
 r=subprocess.run(['xdotool','search','--onlyvisible','--name','^Warning: this site can see edits you make$'],env=env,text=True,capture_output=True)
 if r.returncode==0 and r.stdout.strip():window=r.stdout.strip().splitlines()[-1];break
 time.sleep(.2)
if window is None:raise RuntimeError('Observed native GTK save dialog is not visible')
receipt={'display':a.display,'window':window,'title':xdo('getwindowname',window),'geometry':xdo('getwindowgeometry','--shell',window),'destination':str(a.file),'actions':[]}
ImageGrab.grab(xdisplay=a.display).save(a.evidence/'dialog.png')
xdo('windowfocus','--sync',window);receipt['actions'].append('Focus native file dialog')
xdo('key','--clearmodifiers','ctrl+a');xdo('type','--clearmodifiers','--delay','1',str(a.file));receipt['actions'].append('Enter complete destination in native Name field')
ImageGrab.grab(xdisplay=a.display).save(a.evidence/'selected-path.png')
xdo('key','--clearmodifiers','Return');receipt['actions'].append('Press native Save default action')
(a.evidence/'keyboard-actions.json').write_text(json.dumps(receipt,indent=2))
print(json.dumps(receipt))
