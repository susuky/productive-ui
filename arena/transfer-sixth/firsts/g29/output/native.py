from pathlib import Path
from xml.etree import ElementTree as E
import re,subprocess,json,sys
root=Path('output/verify-'+sys.argv[1])
for w in (320,390,1440):
    data=json.loads((root/f'handoff-{w}.json').read_text())
    for p in data['pages']:
        name=p['name'].lower()
        doc=E.parse(root/f'{name}-{w}.svg').getroot()
        assert doc.tag=='{http://www.w3.org/2000/svg}svg'
        assert doc.get('width')=='210mm' and doc.get('height')=='297mm' and doc.get('viewBox')=='0 0 210 297'
        assert len(doc)==len(p['stickers'])
        for group,s in zip(doc,p['stickers']):
            transform=list(map(float,re.findall(r'-?[\d.]+',group.get('transform'))))
            assert transform==[s['x'],s['y'],s['rotation'],s['width']/2,s['height']/2]
            assert group[0].get('fill')==s['color']
            assert float(group[0].get('width'))==s['width'] and float(group[0].get('height'))==s['height']
            assert [el.text for el in group[2:]]==[x for x in (s['text'],s['date']) if x]
            assert len(group[1])=={'arc':4,'spark':1,'bloom':9,'prism':3}[s['motif']]
        print(w,name,len(doc),'standalone sticker transforms, graphics, dimensions and text match')
    path=root/f'spare-{w}.pdf'
    pdf=subprocess.check_output(['pdfinfo',path],text=True)
    assert re.search('Pages:\\s+1\\n',pdf) and '(A4)' in pdf
    text=subprocess.check_output(['pdftotext',path,'-'],text=True)
    assert all(k in text for k in ['Ticket','Volunteer','Welcome','Thank you'])
    assert all(k not in text for k in ['Paperform','Host','Studio pass','Ready to print'])
    print(w,re.search(r'Page size:.*',pdf)[0])
