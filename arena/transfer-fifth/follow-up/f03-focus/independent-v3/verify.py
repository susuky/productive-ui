#!/usr/bin/python3
"""從原生下載的 XML 作檔案判讀，librsvg 與原始圖形套用應有變更後的畫面交叉比較。"""
from pathlib import Path
import json,sys
import xml.etree.ElementTree as ET
from PIL import Image
import gi
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
ns='{http://www.w3.org/2000/svg}'
ET.register_namespace('',ns[1:-1])
def write(p, obj):
    Path(p).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
def render(data):
    p=Rsvg.Handle.new_from_data(data).get_pixbuf()
    return Image.frombytes('RGBA',(p.get_width(),p.get_height()),p.get_pixels(),'raw','RGBA',p.get_rowstride())
def tag(e):
    return e.tag.split('}')[-1]
def shapes(root):
    return [el for el in root.iter() if tag(el) in ('text','rect','circle','path','ellipse','polygon','polyline','line','use','image')]
def normalize(el):
    a=dict(el.attrib)
    for k in ('fill-opacity','stroke-opacity','opacity'):
        a[k]=float(a.get(k,'1'))
    for k in ('x','y','cx','cy','rx','ry','width','height','r','stroke-width','font-size'):
        if k in a: a[k]=float(a[k])
    if tag(el)=='path': a.pop('d',None) # 路徑格式會改寫，整張圖由獨立 renderer 每像素比對
    return [tag(el),a,el.text if tag(el)=='text' else None]
def object_info(el):
    return [tag(el),dict(el.attrib),el.text if tag(el)=='text' else None]
def ref(folder,mode,w,f):
    if mode in ['palette','history','tint']:
        src=Path('tint.svg' if mode=='tint' else '../../../private/svg/fixtures/tags.svg')
        original=ET.parse(src).getroot()
        for e in shapes(original):
            if e.get('id') in ('tag','seal') and mode!='history':e.set('fill','#3F3F3F')
            if mode=='history' and e.get('id')=='tag':e.set('x','17')
        return original
    original=ET.parse('../native-text.svg').getroot()
    pair={'lime':['Lime','LimXe'],'ime':['繁中Q','繁中續編Q'],'custom':['Or臺灣b!its','Or臺灣b!it7s']}
    val=pair.get(mode,pair['lime'])[int(f.name.startswith('06-'))]
    for e in shapes(original):
        if e.get('id')=='caption' and mode in ('caption','double'):
            e.text='Har潮汐bor' if mode=='caption' else 'HarZbor'
    item=ET.SubElement(original,ns+'text',{'fill':'#000000','stroke':'#000000','stroke-width':'0','x':'120','y':'127' if w==320 else '127.5','id':'svg_1','font-size':'24','font-family':'Serif','text-anchor':'middle','{http://www.w3.org/XML/1998/namespace}space':'preserve'})
    item.text=val
    return original
def verify_file(folder,mode,w,f):
    base=ref(folder,mode,w,f)
    data=f.read_bytes();root=ET.fromstring(data)
    actual=shapes(root);want=shapes(base)
    same_objects=list(map(normalize,actual))==list(map(normalize,want))
    same_size=all(root.get(k)==base.get(k) for k in ['width','height'])
    img=render(data);img.save(f.with_suffix('.rsvg.png'))
    target=render(ET.tostring(base,encoding='utf-8'))
    changed=sum(a!=b for a,b in zip(img.getdata(),target.getdata())) if img.size==target.size else -1
    samples={'%s,%s'%(x,y):list(img.getpixel((x,y))) for x,y in [(55,48),(150,49),(77,121),(37,122),(16,49),(117,49)]} if mode in ['palette','history','tint'] else {}
    return dict(name=f.name,ok=same_size and same_objects and changed==0,dimensions=img.size,same_size=same_size,same_objects=same_objects,renderer_pixel_differences=changed,samples=samples,objects=list(map(object_info,actual)),expected=list(map(object_info,want)))
def analyze(path):
    d=json.loads(path.read_text());folder=path.parent;mode=d['test'];w=d['size'][0]
    events=d['contexts'][0].get('events',[])
    focus=next((x[0] for x in events if x[1]=='focusin' and x[2]=='text'),0)
    ins=[x for x in events if x[1]=='input' and x[2]=='text']
    ce=next((x[0] for x in events if x[1]=='compositionend' and x[2]=='text'),None)
    coords=[round(x[0]-focus,1) for x in ins]
    ime_pause=round(ins[-1][0]-ce,1) if ce and mode=='ime' else None
    files=[verify_file(folder,mode,w,f) for f in sorted(folder.glob('*.svg'))]
    ok_count=len(files)==(2 if mode in ['lime','ime','custom'] else 1)
    summary=dict(name=folder.name,target=d['target'],offsets=coords,ime_pause=ime_pause,inputs=[x[6] for x in ins],input_trusted=all(x[3] for x in ins),contexts=len(d['contexts']),checks=len(d['checks']),failed_checks=[x for x in d['checks'] if not x['ok']],errors=d['errors'],exception=d.get('exception'),expected_file_count=ok_count,files=files)
    summary['ok']=all(f['ok'] for f in files) and ok_count and not (summary['failed_checks'] or summary['errors'] or summary['exception'])
    write(folder/'audit.json',summary)
    return summary
for run in sys.argv[1:]:
    results=[analyze(p) for p in sorted(Path(run).glob('*/report.json'))]
    write(Path(run)/'audit.json',results)
    msg=[]
    for r in results:
        files=[[f['name'],f['same_objects'],f['renderer_pixel_differences'],[e[2] for e in f['objects'] if e[0]=='text']] for f in r['files']]
        msg.append(f"{r['name']} {'PASS' if r['ok'] else 'DIFF'} 時間 {r['offsets']} 組字間隔 {r['ime_pause']} 操作檢查 {r['checks']} 錯誤 {len(r['failed_checks'])} 檔案 {files}")
    msg.append(f"{run} {sum(r['ok'] for r in results)}/{len(results)} 下載 {sum(len(r['files']) for r in results)} 筆")
    s='\n'.join(msg)
    print(s);(Path(run)/'audit.txt').write_text(s+'\n')

