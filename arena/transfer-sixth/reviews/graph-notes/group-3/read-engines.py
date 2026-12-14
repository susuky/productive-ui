import glob,json
for f in sorted(glob.glob('*engines-01/*/*/observed.json')):
 d=json.load(open(f)); print(f, str(d.get('failure',''))[:110],[(s['engine'],len(s['nodeIds']),len(s['edges']),s.get('selected')) for s in d['states'].values() if s['engine']=='patchwork' or len(s['edges'])!=9],str(d['errors'])[:180])
for f in sorted(glob.glob('share-01/*/144*/observed.json')):
 d=json.load(open(f));s=d['states'];print(f,[line for line in s['03-copy']['text'].splitlines() if 'cop' in line.lower()])
