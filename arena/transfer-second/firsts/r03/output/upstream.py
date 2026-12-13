from pathlib import Path
s=Path('input/product/main.js').read_text()
def segment(a,b):return s[s.index(a):s.index(b,s.index(a))]
start=s[:s.index('  toggleBtn.addEventListener')].replace("      resizeSVG();","      resizeSVG();").replace("      resizeSVG({ throttle: 100 });","      splitter.setAttribute('aria-valuenow',Math.round(percentage));")
pre=segment('  var el_stetus','  // if the editor')
png=segment('  function svgXmlToImage','  function copyShareURL')
hammer=segment('        customEventsHandler:','      });\n    } else if (formatEl.value == "png")')
Path('site/main.js').write_text(start+pre+png+'''
  function mountPanZoom(svg) {
    return svgPanZoom(svg, {
      minZoom: .08, maxZoom: 100, zoomScaleSensitivity:.25, fit:true, center:true,
      onPan:updateView, onZoom:updateView,
'''+hammer+'''
    });
  }
''')
