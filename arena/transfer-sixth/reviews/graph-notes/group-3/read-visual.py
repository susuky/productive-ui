import glob,json,sys
for f in sorted(glob.glob(sys.argv[1]+'/*/*/observed.json')):
 d=json.load(open(f));print(f,len(d['errors']),str(d['errors'])[:180])
 print([(k, s['selected'], str(s['note'])[:6],s['engine'],len(s['nodeIds']),s['viewport']['visualViewport']['scale']) for k,s in d['states'].items()])
 if 'failure' in d:print(d['failure'][:420])
