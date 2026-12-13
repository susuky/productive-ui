import pathlib,json,re
root=pathlib.Path(__file__).resolve().parent
def sources():
 for a in ['Z18','Z33','Z22','Z21']:
  for spec in ['1440-build','1440-limits','1440-validation','1440-handoff','390-handoff','320-handoff']:
   files=[f for case in ('first','retry*') for f in sorted(root.glob(case+'/'+a+'/'+spec+'/trace.json'))]
   for f in files:
    t=json.loads(f.read_text())
    if t.get('outcome')=='ran':
     yield a,spec,f.parent.relative_to(root),t
     break
   else:print(a,spec,'no complete record')
if __name__=='__main__':
 for a,spec,folder,t in sources():
  print('\n',a,spec,folder)
  for k,v in t['states'].items():
   if '-import-preview' in k or k=='fresh':continue
   if not spec.startswith('1440') and not k in ['C06-comparison','C06-second-edit','C06-undo','C11-restored']:continue
   print(k,' '.join(v['reading'].split())[:130],v['issues'] if v['issues'] else '')
   if k in ['C04-before','C04-narrowed']:print(' '.join(v['ranking'].split()))
   if k in ['C05-mm','C05-micro','C07-undo']:
    for row in v['rows'][2:4]:print(' '.join(row['text'].split()),[x['value'] for x in row['fields']])
   if k in ['C06-comparison','C09-saved-names','extra-project-compare','C08-rejected-file','C08-invalid-manual']:print(' '.join(v['comparison'].split())[:440])
   if k=='C06-second-edit':print('focus',v['focus'])
