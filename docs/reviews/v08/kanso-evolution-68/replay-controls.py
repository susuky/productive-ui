#!/usr/bin/env python3
"""Target only the expanded controls from a new empty native import."""
from pathlib import Path
source=(Path(__file__).parent/'replay.py').read_text()
exec(compile(source.split('try:run()')[0],str(Path(__file__).parent/'replay.py'),'exec'))
try:
 with sync_playwright() as pw:
  base=runtime('controls',args.port,ART/'dist-final');ctx,page=browser(pw,'controls')
  try:
   import_ui(page,base,ARCHIVE,'controls')
   enlarged_controls(page,base)
   native_path,native_data=export_ui(page,'controls-cancelled-native')
   result['untouchedAfterControls']=native_compare(ARCHIVE,ORIGINAL,native_path,native_data,'controls-cancelled-every-field')
   result['passed']=True;result['stage']='controls-complete'
  finally:
   for context in list(contexts):
    try:close_browser(context)
    except Exception:pass
except Exception as error:
 result['error']=repr(error);event('failure',error=repr(error));traceback.print_exc()
 raise
finally:
 for proc,log in owned:
  try:os.killpg(proc.pid,signal.SIGTERM)
  except ProcessLookupError:pass
  try:proc.wait(timeout=12)
  except subprocess.TimeoutExpired:
   os.killpg(proc.pid,signal.SIGKILL);proc.wait(timeout=5)
  log.close()
 save('verification',result);event('complete',passed=result['passed'],stage=result.get('stage'))
