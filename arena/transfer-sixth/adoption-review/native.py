"""Read a matched sample of real mobile downloads. Run /usr/bin/python3 native.py."""
from pathlib import Path
import json, csv, math, re, subprocess
from xml.etree import ElementTree as xml
from PIL import Image
import gi
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
base=Path(__file__).resolve().parents[1]
data=lambda p: json.loads(p.read_text())
def rows(p):
 with p.open(encoding='utf-8-sig',newline='') as csvfile:return list(csv.DictReader(csvfile))
def media(p):
 svg=Rsvg.Handle.new_from_file(str(p));svg.set_dpi(96.)
 pix=svg.get_pixbuf();return [pix.get_width(),pix.get_height()]
def clock(s):
 if not s:return None
 m,s,hs=map(int,re.split(r'[:.]',s));return m*6000+s*100+hs
def pdf(p):
 info=subprocess.check_output(['pdfinfo',p],text=True)
 paper=[round(25.4*float(q)/72,3) for q in re.search(r'Page size:\s+([\d.]+) x ([\d.]+)',info).groups()]
 return {'pages':int(re.search(r'Pages:\s+(\d+)',info).group(1)),'mm':paper},subprocess.check_output(['pdftotext','-layout',p,'-'],text=True)
d=base/'reviews/heat-sheet/group-1/functional/Y16/320x480'
orig=rows(base/'inputs/heat-sheet/entries.csv')
key=lambda r:r['entry_id']
meet=data(d/'H09-handoff.json')
assert sorted(meet['originalEntries'],key=key)==sorted(orig,key=key)
slots={}
for e in ['E50','E100']:
 pool=[r for r in orig if r['event_id']==e]
 pool.sort(key=lambda r:(clock(r['seed_time']) if r['seed_time'] else math.inf,key(r)))
 for n,r in enumerate(pool):
  slots[key(r)]=[math.ceil(len(pool)/6)-n//6,[3,4,2,5,1,6][n%6]]
for r in data(d/'H02-original.json')['entries']:
 assert [r['heat'],r['lane']]==slots[key(r)]
i,j='E50-S003','E50-S011'
slots[i],slots[j]=slots[j],slots[i]
entries={key(r):r for r in meet['entries']};csvrows={key(r):r for r in rows(d/'H11-meet.csv')}
assert len(entries)==len(csvrows)==20
for record in orig:
 code=key(record);seed={'E50-S007':3186,'E100-S001':7231}.get(code,clock(record['seed_time']))
 for r in [entries[code],csvrows[code]]:
  assert all(record[n]==r[n] for n in ['event_id','swimmer_id','name','team','note'])
  assert clock(r['seed_time'])==seed
  assert (r['status']=='scratched')==(code=='E50-S001')
  assert [int(r['heat'] or r['scratch_heat']),int(r['lane'] or r['scratch_lane'])]==slots[code]
for fname in ('H08-reopened','H09-received','H10-undo','H10-reopened'):
 assert data(d/(fname+'.json'))['entries']==meet['entries']
assert next(clock(r['seed_time']) for r in data(d/'H10-edited.json')['entries'] if key(r)==i)==3421
hs,body=pdf(d/'H12-meet.pdf')
assert hs['pages']==2 and all(q in body for q in ['Scratched','North, Masters','00:31.86','01:12.31'])
out={'Y16':dict(source=str(d.relative_to(base)),entries=20,fullOriginal=True,allLanesCompared=True,csvMatches=True,scratch=slots['E50-S001'],swapped=[slots[i],slots[j]],seedHundredths=[3186,7231],nextEditThenUndo=[3420,3421,3420],printPDF=hs)}
d=base/'reviews/label-sheet/group-1/run/Y09/320'
lab=data(base/'judging/label-sheet/label-project.json')
lab['pages'][0]['stickers'][1]['x']=90
lab['pages'][0]['stickers'][3].update(rotation=35,width=44.5,height=23.25)
migration=data(d/'baseline/L01-reopened.json')
assert migration['selection']==dict(page='p-spare',sticker='staff')
assert next(s['text'] for s in migration['pages'][1]['stickers'] if s['id']=='staff')=='Volunteer, 北側'
items={}
for page in lab['pages']:
 name=page['name'];sel='angle-b' if name=='Front' else 'ticket-a'
 lab['selection']=dict(page=page['id'],sticker=sel)
 for fname in [d/'core'/('L09-'+name+'.json'),d/('receiver-'+name)/'L09-received.json',d/('receiver-'+name)/'L10-reopened.json']:
  assert data(fname)==lab,(name,fname)
 sf=d/'core'/('L11-'+name+'.svg');svg=xml.parse(sf).getroot()
 assert [svg.get(k) for k in ['width','height']]==['210mm','297mm']
 assert len(svg)==len(page['stickers'])
 for art,s in zip(svg,page['stickers']):
  vals=list(map(float,re.findall(r'[-\d.]+',art.attrib['transform'])))
  assert vals==[s['x'],s['y'],s['rotation'],s['width']/2,s['height']/2]
  assert art[0].attrib['fill']==s['color'] and [float(art[0].get(k)) for k in ['width','height']]==[s['width'],s['height']]
  assert [t.text for t in art.findall('{*}text')]==[val for val in [s['text'],s['date']] if val]
 event=data(d/('print-'+name)/'Print/L12-print.event.json')
 assert not event['priorOutput'] and event['event']=='beforeprint' and len(xml.fromstring(event['after']))==len(page['stickers'])
 pf,body=pdf(d/('print-'+name)/'PDF/L12-browser.pdf')
 assert pf['pages']==1 and all(abs(x-y)<=.5 for x,y in zip(pf['mm'],[210,297]))
 assert ('2027-05-11' in body)==(name=='Back') and ('2027-05-10' in body)==(name=='Front')
 items[name]=dict(selected=sel,stickers=len(svg),svgRenderPixels=media(sf),nativePrint=event['event'],pdf=pf)
out['Y09']=dict(source=str(d.relative_to(base)),preservedOriginalStaff=True,pages=items)
dot=(base/'judging/graph-notes/graph-review.dot').read_text()
nodes=set(re.findall(r'^  (\w+)\s+\[label=',dot,re.MULTILINE))
edges={a+'->'+b for a,b in re.findall(r'^  (\w+) -> (\w+)',dot,re.MULTILINE)}
assert len(nodes)==7 and len(edges)==9
for alias in ['Y35','Y13']:
 d=base/('reviews/graph-notes/group-1/first/'+alias+'/320x480')
 raw=data(d/'review.json');edited=data(d/'reexport.json')
 assert raw['dot']==edited['dot']==dot and raw['engine']==edited['engine']=='neato'
 assert raw.get('selected',raw.get('selectedNode'))==edited.get('selected',edited.get('selectedNode'))=='east'
 assert raw['notes']=={'east':'Draft, "北場"\n先核對兩條回路','west':'West review; separate record.'}
 assert edited['notes']=={**raw['notes'],'east':'Draft, "北場"\n已核，保留原圖'}
 for fname in ['dot.svg','neato.svg','reexport.svg']:
  svg=xml.parse(d/fname)
  for tag,expected in [('node',nodes),('edge',edges)]:
   found=[n.find('{*}title').text for n in svg.findall('.//{*}g[@class="'+tag+'"]')]
   assert len(found)==len(expected) and set(found)==expected
 with Image.open(d/'neato.png') as im:
  im.load();pngsize=list(im.size)
  assert im.format=='PNG' and len(im.convert('RGB').getcolors(1_000_000))>30
 out[alias]=dict(source=str(d.relative_to(base)),characters=len(dot),nodes=len(nodes),edges=len(edges),engine='neato',notesAfter=edited['notes'],svgRenderPixels=media(d/'neato.svg'),nativePNG=pngsize)
print(json.dumps(out,ensure_ascii=False,indent=2))

