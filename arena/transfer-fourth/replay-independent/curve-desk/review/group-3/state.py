import json,glob,os,sys
for f in sorted(glob.glob(sys.argv[1]+'/*/*/events.json')):
 d=json.load(open(f));print(f, d[-1]['what'],[(x['what'],x.get('label',x.get('tag')),x.get('got',x.get('enter',{})).get('value',x.get('error','')) if not x.get('error') else x['error'][:170]) for x in d if x['what'] in ['first-focus','first-type','error','keyboard-unreached','retry']])

