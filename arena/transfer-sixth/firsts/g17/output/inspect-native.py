import sys,json,xml.etree.ElementTree as ET,re,subprocess
from pathlib import Path
prefix=sys.argv[1]
def path(key):return Path('output',prefix+'-'+key)
for page,name in enumerate(['front','spare']):
    for width in [1440,390,320]:
        json_data=json.loads(path(str(width)+'-portable.json').read_text())
        expected=json_data['pages'][page]['stickers']
        svg=ET.parse(path(str(width)+'-'+name+'.svg')).getroot()
        assert svg.tag=='{http://www.w3.org/2000/svg}svg'
        assert [svg.attrib[x] for x in ['width','height','viewBox']]==['210mm','297mm','0 0 210 297']
        assert len(svg)==len(expected)
        assert all('data-id' not in node.attrib and not node.tag.endswith(('clipPath','defs','pattern','image')) for node in svg.iter())
        for g,s in zip(svg,expected):
            assert g.tag.endswith('}g')
            transform=list(map(float,re.findall(r'-?(?:[0-9]*\.)?[0-9]+',g.attrib['transform'])))
            assert transform==[s['x'],s['y'],s['rotation'],s['width']/2,s['height']/2]
            assert float(g[0].attrib['width'])==s['width'] and float(g[0].attrib['height'])==s['height']
            assert g[0].attrib['fill']==s['color']
            motif=[l.tag.split('}')[1] for l in g[1]]
            assert motif==dict(bloom=['ellipse']*8+['circle'],spark=['path'],arc=['circle']*4,prism=['path']*3)[s['motif']]
            assert [t.text for t in g[2:]]==[t for t in [s['text'],s['date']] if t]
        print('PASS',name,width,'standalone SVG with',len(svg),'exact transforms, dimensions, motifs, labels, dates and colours')
    pdf=path(name+'.pdf')
    meta=subprocess.check_output(['pdfinfo',str(pdf)],text=True)
    assert re.search(r'Pages:\s+1\b',meta)
    size=list(map(float,re.search(r'Page size:\s+([\d.]+) x ([\d.]+)',meta).groups()))
    print('PDF points:',size)
    assert abs(size[0]-210/25.4*72)<1 and abs(size[1]-297/25.4*72)<1
    raw=subprocess.check_output(['pdftotext','-raw',str(pdf),'-'],text=True)
    print(raw)
    content=''.join(raw.split())
    assert all(''.join(label.split()) in content for s in expected for label in [s['text'],s['date']] if label)
    assert all(token not in raw for token in ['Paperform','Nearest gap','Safe area','Outside','Overlap'])
    print('PASS',name,'printed page is one A4 with the expected text only')
    subprocess.run(['pdftoppm','-singlefile','-scale-to','520','-png',str(pdf),str(path(name+'-print'))],check=True)
