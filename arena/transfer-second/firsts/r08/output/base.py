from pathlib import Path
s=Path('input/product/main.js').read_text()
def part(a,b):return s[s.index(a):s.index(b,s.index(a))]
Path('site/main.js').write_text(s[:s.index('  const editorPaneElement')] + """
const $=id=>document.getElementById(id), root=document.documentElement,editor=ace.edit('editor');
const engine=document.querySelector('#engine select'),format=document.querySelector('#format select'),raw=document.querySelector('#raw input');
const reviewElement=$('review'), download=$('download'),mobile=matchMedia('(max-width:750px)'),params=new URLSearchParams(location.search);
const compressed=s=>LZString.compressToEncodedURIComponent(s),decompress=s=>LZString.decompressFromEncodedURIComponent(s);
const svgNS='http://www.w3.org/2000/svg',scale=window.devicePixelRatio||1;
editor.setTheme('ace/theme/twilight');
editor.getSession().setMode('ace/mode/dot');
editor.setOptions({showPrintMargin:false});
editor.textInput.getElement().setAttribute('aria-label','DOT source');
editor.renderer.setPadding(12);editor.renderer.setScrollMargin(10,14);
""" + part('  (function initEditorStableWidthGutterRenderer()', '  formatEl.addEventListener')+part('  function svgXmlToImage','  function copyShareURL')+'function gestures(){return {\\n'.replace('\\n','\n') + part('          haltEventListeners:', '        },\n      });') + '\n};}\n')
