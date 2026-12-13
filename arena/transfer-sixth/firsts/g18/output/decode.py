from pathlib import Path
import json, re, sys, struct, xml.etree.ElementTree as ET
root = Path('output/native-'+sys.argv[1])
for ext in ['svg','png','json','plain','xdot','ps']:
    path=root / ('graphviz.'+ext)
    raw = path.read_bytes()
    assert b'INTERNAL NOTE' not in raw
    assert b'aria-pressed' not in raw
    if ext=='svg':
        doc=ET.fromstring(raw)
        shapes=[g for g in doc.iter() if g.attrib.get('class')=='node']
        nodes=[g.find('{*}title').text for g in shapes]
        assert {'intake','publish','check_east','check_west','records'}==set(nodes)
        assert len([g for g in doc.iter() if g.attrib.get('class')=='edge'])==5
        print('XML nodes:',nodes)
    elif ext=='png':
        assert raw.startswith(b'\x89PNG\r\n\x1a\n')
        width,height=struct.unpack('>II',raw[16:24])
        assert width>40 and height>40
        print('PNG dimensions:',width,height)
    elif ext=='json':
        g=json.loads(raw)
        assert len(g['objects'])==5 and len(g['edges'])==5
        print('Native JSON nodes:',[o['name'] for o in g['objects']])
    elif ext=='plain':
        lines=raw.decode().splitlines()
        assert lines[0].startswith('graph ') and lines[-1]=='stop'
        assert sum(l.startswith('node ') for l in lines)==5 and sum(l.startswith('edge ') for l in lines)==5
    elif ext=='xdot':
        assert raw.startswith(b'digraph') and b'_draw_' in raw and b'check_west -> records' in raw
    elif ext=='ps':
        assert raw.startswith(b'%!PS-Adobe-') and b'%%Page:' in raw and b'%%EOF' in raw
    print(ext,len(raw),'bytes OK')
from PIL import Image
for png in [root/'graphviz.png',root/'phone-320.png',root/'phone-390.png']:
    image=Image.open(png).convert('RGB')
    assert min(image.size)>40 and len(image.getcolors(1000000))>12
    print('Decoded',png.name, image.size)
