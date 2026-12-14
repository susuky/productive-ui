from geometry import *
for app in ['Y05','Y09','Y10','Y01']:
 for width in [1440,390,320]:
  f=ROOT/'run'/app/str(width);c=f/'core'
  if not (c/'interaction.json').is_file():continue
  print(app,width)
  for x in f.rglob('interaction.json'):
   r=load(x)
   if r.get('failure') or r['errors'] or r['blocked']:print('FAIL',x,r.get('failure'),r['errors'],r['blocked'])
  if not (c/'L09-Back.json').is_file():continue
  print('previews',[(n, (lambda d:(d['page'],d['selected'],d['fields']['x'],d['fields']['y'],d['fields']['text'],d['focus'][:14]))(load(c/(n+'.ui.json')))) for n in ['L06-drag','L06-text','L07-y21','L07-y22','L08-Front-reopened','L08-Back-reopened']])
  print('time',[(n, (lambda d:(d[0],d[1]))(selection(load(c/(n+'.json'))))) for n in ['L06-drag','L06-text','L07-y21','L07-y22','L09-Front','L09-Back']])
  print('warn',[(n,load(c/(n+'.ui.json'))['warning']['text'].replace('\n',' ')[:45]) for n in ['L03-1','L03-5','L03-6','L05-y85','L05-x72']])
  for branch in ('Front','Back'):
   d=load(c/('L09-'+branch+'.json'))
   if diff(canonical(d),target):print('unexpected',branch,diff(canonical(d),target)[:8])
  events=load(c/'interaction.json')['events'];print('actions',len([e for e in events if e[0] in ('tap','click','key')]),[e for e in events if 'focus after' in e[0] or e[0].startswith('first') or e[0].startswith('Shift+Tab')])

