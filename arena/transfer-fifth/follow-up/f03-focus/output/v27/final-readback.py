from pathlib import Path
from datetime import datetime, timezone
import json
import xml.etree.ElementTree as ET
import cairo
import gi
gi.require_version('Rsvg', '2.0')
from gi.repository import Rsvg

base = Path(__file__).resolve().parent
renders = base / 'final-renders'
renders.mkdir(exist_ok=False)
rows = []
files = [base / 'old-orchard.svg']
for group in ['final-text', 'final-gestures', 'final-shapes', 'menu-fixed', 'menu-explicit', 'final-burst']:
    files.extend(sorted((base / group).glob('*/*.svg')))
for file in files:
    name = str(file.relative_to(base))
    case = file.parent.name
    root = ET.parse(file).getroot()
    nodes = {n.get('id'): n for n in root.iter() if n.get('id')}
    assert root.get('width') == '218' and root.get('height') == '178', name
    assert root.find('.//{http://www.w3.org/2000/svg}title').text == 'Orchard'
    lines = ['plump citrus', 'silver quince', 'winter gala', 'fresh persimmon']
    painted = 'final-shapes/' in name and ('-multi/' in name or '-shift/' in name)
    if name.startswith('final-text/'):
        if '-almond' in case:
            lines[1] = 'silver V' + ('' if file.name == 'first.svg' else 'oa')
        if '-apple' in case:
            lines[2] = 'winter T' + ('' if file.name == 'first.svg' else 'oa')
        if '-fresh-' in case:
            lines[0] = 'plump B'
    if name.startswith('final-gestures/'):
        if case.endswith('-drag'):
            lines[:2] = ['plump ciG', 'er quince']
        elif case.endswith('-ime'):
            lines[1] = '梨 quince'
        elif case.endswith('-plain'):
            lines[3] = 'freKsh persimmon'
    if name.startswith('final-burst/'):
        lines[1] = 'silver ABCDEF' if file.name == 'continued.svg' else 'silver ' + 'ABCDE'[:int(file.stem[-1])+1]
    actual = [nodes[k].text for k in ['lemon', 'almond', 'apple', 'plain']]
    assert actual == lines, (name, actual, lines)
    assert [s.get('id') for s in nodes['orchard']] == ['lemon', 'almond', 'apple']
    assert [(s.get('x'), s.get('y'), s.get('dy')) for s in nodes['orchard']] == [
        ('20', '64', None), ('27', None, '1.6em'), ('16', '121', None)]
    expected_fills = ['#337a60', '#7532ad', '#364280', '#942005', None, '#006552']
    if painted:
        expected_fills = ['#FF7F00'] * 6
    assert [nodes[k].get('fill') for k in ['crate', 'plum', 'orchard', 'lemon', 'almond', 'apple']] == expected_fills
    assert nodes['orchard'].get('stroke') == '#102423' and nodes['crate'].get('stroke') == '#182043'
    assert nodes['seedpod'].get('fill') == '#b7691b' and nodes['kernel'].get('fill') == '#cd2255'
    assert nodes['crate'].get('x') == ('19' if name.startswith('final-shapes/fresh-') else '18')
    if name.startswith('final-shapes/') and '-draw' in case:
        new_rect = [float(nodes['svg_1'].get(k)) for k in ['x', 'y', 'width', 'height']]
        new_line = [float(nodes['svg_2'].get(k)) for k in ['x1', 'y1', 'x2', 'y2']]
        assert all(abs(a-b) <= .5 for a, b in zip(new_rect + new_line, [158, 71, 40, 35, 162, 127, 195, 157])), name

    handle = Rsvg.Handle.new_from_file(str(file))
    handle.set_dpi(96)
    ok, width, height = handle.get_intrinsic_size_in_pixels()
    assert ok and width == 218 and height == 178
    surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, 218, 178)
    rect = Rsvg.Rectangle()
    rect.x, rect.y, rect.width, rect.height = 0, 0, width, height
    assert handle.render_document(cairo.Context(surface), rect)
    render = renders / (name.replace('/', '-') + '.png')
    surface.write_to_png(str(render))
    data = bytes(surface.get_data())
    def rgba(x, y):
        k = (y * 218 + x) * 4
        return [data[k+2], data[k+1], data[k], data[k+3]]
    assert rgba(29, 22) == ([255, 127, 0, 255] if painted else [51, 122, 96, 255])
    ink = [sum(rgba(x, y)[3] > 70 for x in range(10, 134) for y in range(b-17, b+3)) for b in [64, 91, 121, 154]]
    assert min(ink) > 35, (name, ink)
    rows.append({'file': name, 'xml': True, 'expected': lines, 'actual': actual, 'textGeometry': True,
                 'fillsAndStroke': True, 'dimensions': [width, height], 'inkPerRow': ink,
                 'crateRGBA': rgba(29, 22), 'render': str(render.relative_to(base))})
assert len(rows) == 111, len(rows)
result = {'time': datetime.now(timezone.utc).isoformat(), 'renderer': 'Rsvg %s.%s / Cairo, 96 DPI' % (Rsvg.MAJOR_VERSION, Rsvg.MINOR_VERSION),
          'candidateDownloads': 110, 'upstreamDownloads': 1, 'passed': len(rows), 'rows': rows}
(base / 'final-readback.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
print('XML 與 Rsvg/Cairo 讀回通過', len(rows), '份，其中上游 1 份，候選 110 份。')
