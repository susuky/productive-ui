import sys, json, xml.etree.ElementTree as ET, gi
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
svg=sys.argv[1]
doc=ET.parse(svg).getroot()
ids=[o.attrib['id'] for o in doc.iter() if 'id' in o.attrib]
handle=Rsvg.Handle.new_from_file(svg)
p=handle.get_pixbuf()
p.savev(svg+'.png','png',[],[])
print(json.dumps(dict(size=[doc.attrib.get('width'),doc.attrib.get('height'),doc.attrib.get('viewBox')],render=[p.get_width(),p.get_height()],unique=len(set(ids))==len(ids),nodes={e.attrib['id']:dict(e.attrib,text=''.join(e.itertext())) for e in doc.iter() if 'id' in e.attrib},layers=[t.text for t in doc.findall('{*}g/{*}title')])))
