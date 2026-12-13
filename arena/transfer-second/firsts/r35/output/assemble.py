from pathlib import Path
original=Path("input/product/main.js").read_text()
def cut(a,b):
    return original[original.index(a):original.index(b,original.index(a)+len(a))]
prefix=cut("'use strict';","  const editorPaneElement")
png=cut("  function svgXmlToImage","  function copyShareURL")
hammer=cut("        customEventsHandler: {","\n      });")
gutter=cut("  (function initEditorStable","  formatEl.addEventListener")
app=Path("output/work.js").read_text()
Path("site/main.js").write_text(prefix+app.replace("// PNG",png).replace("// HAMMER",hammer).replace("// GUTTER",gutter)+"\n})(document);\n")
