import json,xml.etree.ElementTree as ET,re,subprocess
from pathlib import Path
root=Path('output')
out=[]
for w in [1440,390,320]:
  for folder,source,data in [('native','sheet','portable'),('upgrade','conflict','conflict'),('upgrade','front','front')]:
    base=root/folder
    svg=base/f'{w}-{source}.svg'
    page=json.loads((base/f'{w}-{data}.json').read_text())
    current=next(p for p in page['pages'] if p['id']==page['selection']['page'])
    tree=ET.parse(svg).getroot()
    entries=current['stickers']
    groups=list(tree)
    checks={'A4':tree.attrib=={'viewBox':'0 0 210 297','width':'210mm','height':'297mm'},
      'groups':len(groups)==len(entries),
      'editor_free':all(tag.tag.split('}')[-1] in ['svg','g','rect','path','text','ellipse','circle'] and
        not any(k in tag.attrib for k in ('id','class','data-id','aria-label','stroke-dasharray')) for tag in tree.iter())}
    for node,s in zip(groups,entries):
      transform=[float(v) for v in re.findall(r'[-+]?\d+(?:\.\d+)?',node.attrib['transform'])]
      geometry=[s['x'],s['y'],s['rotation'],s['width']/2,s['height']/2]
      rect=node[0]
      text=[el.text for el in node if el.tag.endswith('}text')]
      motif=[child.tag.split('}')[-1] for child in node[1]]
      checks[s['id']]=transform==geometry and float(rect.attrib['width'])==s['width'] and float(rect.attrib['height'])==s['height'] and rect.attrib['fill']==s['color'] and text==[t for t in [s['text'],s['date']] if t] and motif=={'bloom':['ellipse']*8+['circle'],'spark':['path'],'arc':['circle']*4,'prism':['path']*3}[s['motif']]
    report={'file':str(svg),'page':current['id'],'artwork':len(groups),'checks':checks,'passed':all(checks.values())}
    out.append(report)
    print(svg,current['id'],len(groups),'PASS' if report['passed'] else checks)
for pdf in (root/'native/1440-print.pdf',root/'upgrade/1440-conflict.pdf'):
  info=subprocess.check_output(['pdfinfo',pdf],text=True)
  text=subprocess.check_output(['pdftotext','-layout',pdf,'-'],text=True)
  (pdf.with_suffix('.txt')).write_text(info+'\n'+text)
  checks={'page_count':bool(re.search('Pages:\\s+1\\s',info)),'A4':'(A4)' in info,
          'sheet':'Ticket' in text and 'Studio pass' not in text,
          'no_ui':not any(x in text for x in ['Paperform','Overlap','flagged','Undo','Stickers','Move clear','Ready to print'])}
  record={'file':str(pdf),'checks':checks,'passed':all(checks.values())}
  print(pdf,record)
  out.append(record)
  subprocess.run(['pdftoppm','-png','-singlefile','-r','72',pdf,pdf.with_suffix('')],check=True)
(root/'export-checks.json').write_text(json.dumps(out,indent=2))

