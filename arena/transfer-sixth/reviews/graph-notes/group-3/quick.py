from pathlib import Path
import json,glob
def read(f):return json.load(open(f))
for a in ['Y25','Y31','Y18','Y24']:
 for size in ['1440x900','390x640','320x480']:
  fmt=f'/{a}/{size}/observed.json'
  for pre in ['work-01','host-02','output-01','share-01','trace-01','cross-01']:
   if not Path(pre+fmt).exists(): continue
   d=read(pre+fmt);s=d['states']
   if d.get('failure') or d.get('errors') or d['firstFailures']:print(pre+fmt,d['firstFailures'],str(d.get('failure',''))[:150],str(d.get('errors'))[:150])
   if pre=='trace-01':print('TRACE',a,[(f['url'].split('/')[-1], [(x['name'],x['from'],x['to']) for x in f['functions']][:12]) for f in d['trace']])
   if pre!='work-01':continue
   if '12-ace-target' in s:
    print(a,size,'graph',[round(s[k]['graphBounds']['x'],1) for k in ['06-neato','06-zoom','06-pan','06-switch-returned','06-fit']],s['12-ace-target']['selection'],s['09-undo']['note'].splitlines()[-1],s['04-tab']['focus'] if '04-tab' in s else '',s['03-east']['incoming'].replace('\n','|'),s['03-east']['outgoing'].replace('\n','|'))
   else: print(a,size,'TARGET MISSING')
