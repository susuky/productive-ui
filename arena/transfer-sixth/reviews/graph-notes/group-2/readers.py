from pathlib import Path
from urllib.parse import urlparse,parse_qs
from PIL import Image,ImageOps
from xml.etree import ElementTree as XML
from ctypes import CDLL,c_void_p,c_char_p,c_int
import json,shlex,subprocess,re,sys
root=Path('../..')
ref=json.loads((root/'judging/expected.json').read_text())['graph']
dot=(root/'judging/graph-review.dot').read_text()
east,west=ref['eastNote'],ref['westNote']
rev=east.split('\n')[0]+'\n已核，保留原圖'
names='Y34 Y28 Y22 Y14'.split()
widths=(1440,390,320)
def dump(f,x):Path(f).write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
def read(f):return json.loads(Path(f).read_text())
def uri_lz(s):
 a='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-$'
 bits=(a.index(c)>>i&1 for c in s.replace(' ','+') for i in (5,4,3,2,1,0))
 def word(n):return sum(next(bits)<<j for j in range(n))
 head=word(2)
 if head==2:return ''
 prev=chr(word(8 if head==0 else 16));out=[prev];entries=[None,None,None,prev]
 while True:
  k=word(len(entries).bit_length())
  if k==2:break
  if k<2:
   entries.append(chr(word(8 if k==0 else 16)));k=len(entries)-1
  item=entries[k] if k<len(entries) else prev+prev[0]
  entries.append(prev+item[0]);out.append(item);prev=item
 return ''.join(out)
def decode(url):
 q=parse_qs(urlparse(url).query)
 if urlparse(url).fragment.startswith('review='):q['review']=[urlparse(url).fragment[7:]]
 d={'engine':q.get('engine',[None])[0],'hasCompressed':'compressed' in q}
 if 'compressed' in q:
  d['dot']=uri_lz(q['compressed'][0]);d['matchesOriginal']=d['dot']==dot
 if 'review' in q:
  try:d['review']=json.loads(uri_lz(q['review'][0]))
  except Exception as e:d['reviewError']=str(e)
 return d
def review(path):
 obj=read(path);data={'engine':obj.get('engine'),'selected':obj.get('selected'),'dot':obj.get('dot'),'noteRepresentation':type(obj.get('notes')).__name__}
 data['notes']=dict(obj.get('notes',{}));data['dotMatches']=data['dot']==dot
 isNew=path.name.startswith(('09-','10-','11-url-edited','11-url-final','12-'))
 data['notesMatch']=data['notes']=={'east':rev if isNew else east,'west':west}
 data['expectedStage']='revised' if isNew else 'first'
 data['matches']=data['dotMatches'] and data['notesMatch'] and data['engine']=='neato' and data['selected']==('west' if path.name.startswith('kbd') else 'east')
 return data
def topology(nodes,edges):
 ns=list(nodes);es=[list(e) for e in edges]
 return dict(nodes=ns,edges=es,nodeCount=len(ns),edgeCount=len(es),matches=sorted(ns)==sorted(ref['nodes']) and sorted(es)==sorted(ref['edges']))
def rasterize(file,out):
 lib=CDLL('librsvg-2.so.2'); pix=CDLL('libgdk_pixbuf-2.0.so.0');g=CDLL('libgobject-2.0.so.0')
 lib.rsvg_handle_new_from_file.argtypes=[c_char_p,c_void_p];lib.rsvg_handle_new_from_file.restype=c_void_p
 lib.rsvg_handle_get_pixbuf.argtypes=[c_void_p];lib.rsvg_handle_get_pixbuf.restype=c_void_p
 pix.gdk_pixbuf_savev.argtypes=[c_void_p,c_char_p,c_char_p,c_void_p,c_void_p,c_void_p];pix.gdk_pixbuf_savev.restype=c_int
 g.g_object_unref.argtypes=[c_void_p]
 h=lib.rsvg_handle_new_from_file(bytes(file),None)
 if not h:raise ValueError('librsvg open failed')
 p=lib.rsvg_handle_get_pixbuf(h)
 if not p:raise ValueError('librsvg render failed')
 if not pix.gdk_pixbuf_savev(p,bytes(out),b'png',None,None,None):raise ValueError('gdk-pixbuf write failed')
 g.g_object_unref(p);g.g_object_unref(h)
def parse_image(f):
 im=Image.open(f);im.load();gray=im.convert('L')
 return dict(kind=im.format,size=list(im.size),mode=im.mode,inkPixels=sum(gray.histogram()[:140]),extrema=gray.getextrema(),inkBounds=gray.point(lambda g:255 if g<140 else 0).getbbox())
def svg(f):
 doc=XML.parse(f).getroot();g=lambda c:doc.findall('.//{*}g[@class="'+c+'"]')
 n=[i.findtext('{*}title') for i in g('node')];e=[i.findtext('{*}title').split('->') for i in g('edge')]
 out=f.with_name('render-'+f.stem+'.png');rasterize(f,out)
 return dict(topology(n,e),labels={i.findtext('{*}title'):[t.text for t in i.findall('.//{*}text')] for i in g('node')},viewBox=doc.get('viewBox'),render=str(out),raster=parse_image(out))
def graph_json(data):
 lookup={obj['_gvid']:obj['name'] for obj in data['objects']}
 return dict(topology(lookup.values(),[(lookup[edge['tail']],lookup[edge['head']])for edge in data['edges']]),name=data['name'],labels=[obj.get('label') for obj in data['objects']])
def graphfmt(f):
 if f.suffix=='.svg':return svg(f)
 if f.suffix=='.png':return parse_image(f)
 if f.suffix=='.json':return graph_json(read(f))
 if f.suffix=='.xdot':
  raw=subprocess.run(['dot','-Tjson',str(f)],check=True,capture_output=True)
  return dict(graph_json(json.loads(raw.stdout)),xdotVersion=re.findall(r'xdotversion=([^,\s]+)',f.read_text())[:1])
 if f.suffix=='.plain':
  rows=[shlex.split(s) for s in f.read_text().splitlines() if s.strip()]
  return dict(topology([n[1] for n in rows if n[0]=='node'],[i[1:3] for i in rows if i[0]=='edge']),header=rows[0],last=rows[-1])
 if f.suffix=='.ps':
  raw=f.read_text(); tags=re.findall(r'^% ([A-Za-z]+(?:->[A-Za-z]+)?)$',raw.split('%%Page:',1)[-1],re.M)
  out=f.with_name('render-'+f.stem+'.png')
  ps=subprocess.run(['gs','-q','-dSAFER','-dBATCH','-dNOPAUSE','-sDEVICE=pngalpha','-r96','-dEPSCrop','-sOutputFile='+str(out),str(f)],capture_output=True,check=True)
  return dict(topology([t for t in tags if '->' not in t],[t.split('->') for t in tags if '->' in t]),labels=re.findall(r'\(([^()]*)\) alignedtext',raw),render=str(out),raster=parse_image(out))
 raise ValueError('unrecognized '+str(f))
def nativeSource(a):
 original=root/'original/product'
 rel=sorted(str(n.relative_to(original))for n in original.rglob('*')if n.is_file())
 product=root/a
 return {'sourceCount':len(rel),'present':len([n for n in rel if (product/n).is_file()]),'missing':[n for n in rel if not (product/n).is_file()],'aceModules':len([n for n in rel if n.startswith('ace/') and (product/n).is_file()]),'notices':[n for n in rel if ('LICENSE' in n or n.startswith('third-party/')) and (product/n).is_file()],'originalEntry':{'Y34':'upstream/index.html','Y28':'original/index.html','Y22':'upstream/index.html','Y14':'original.html'}[a],'originalAssets':rel}
def readFolder(d):
 res={'files':{},'errors':[]}
 for f in sorted(d.glob('*-graphviz.*'))+sorted(d.glob('*-graphviz-review.json')):
  if f.name.startswith('render-'):continue
  try:res['files'][f.name]=review(f) if f.name.endswith('-review.json') else graphfmt(f)
  except Exception as e:res['errors'].append([str(f),str(e)])
 for file in ['trace.json','archived-share.json']:
  if (d/file).is_file():
   t=read(d/file)
   if t.get('shareURL'):
    try:res['share']=decode(t['shareURL'])
    except Exception as e:res['errors'].append(['compressed',repr(e)])
    res['blocked']=t.get('shareRequests',t.get('blocked'))
    res['clipboardMatches']=t.get('copiedURL')==t['shareURL'] if 'copiedURL' in t else None
    if 'receiverDOT' in t:res['receiverMatches']=t['receiverDOT']==dot
 if 'host-key' in str(d):
  t=read(d/'trace.json'); stages={s[0]:s[1] for s in t['steps'] if len(s)>1}
  res['ace']={'find':t.get('search'),'mode':t.get('selected'),'edit':'note-34' in stages['edit'],'undo':stages['before']==stages['undo'],'redo':stages['edit']==stages['redo'],'vimEdit':'vim test' in stages.get('vim-edit',''),'vimUndo':stages.get('vim-undo')==stages['before']}
 if d.name in names and 'host-key' in str(d):res['source']=nativeSource(d.name)
 dump(d/'readback.json',res)
 print(d, 'read',len(res['files']),'discrepancies',[n for n,x in res['files'].items() if x.get('matches')==False],res['errors'],'share',res.get('share',{}).get('matchesOriginal'),res.get('share',{}).get('reviewError',''),res.get('ace',''))
if __name__=='__main__':
 for arg in sys.argv[1:]:readFolder(Path(arg))
