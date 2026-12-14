from readers import *
for d in sorted(Path(sys.argv[1]).iterdir()):
 if not (d/'trace.json').is_file():continue
 t=read(d/'trace.json')
 res={'engines':{},'oldShare':{},'localReview':{}}
 for k,v in t['engineRuns'].items():
  if not v.get('download'):continue
  f=Path(v['download']);doc=XML.parse(f).getroot()
  get=lambda c:[g.findtext('{*}title')for g in doc.findall('.//{*}g[@class="'+c+'"]')]
  res['engines'][k]={'nodes':get('node'),'edges':get('edge'),'file':str(f)}
 for key,src in [('oldShare',t.get('legacy')),('localReview',t.get('local',{}).get('file'))]:
  if not src:continue
  data=read(src)
  res[key]={'file':src,'dotMatches':data.get('dot')==dot,'engine':data.get('engine'),'selected':data.get('selected'),'notes':data.get('notes')}
 dump(d/'readback.json',res);print(d,res['oldShare'],res['localReview'],[(n,len(m['nodes']),len(m['edges']))for n,m in res['engines'].items()])
