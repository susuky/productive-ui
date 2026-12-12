from pathlib import Path
s=Path('checks/index.js').read_text()
def part(a,b): return s[s.index(a):s.index(b)]
code=part('var URL','var hashto') + part('/*\nThis function','function setOutput') + part('CodeMirrorSpellChecker({',"editor.on('change', update);").replace('mode: "spell-checker"','mode: "gfm"').replace('matchBrackets: true','matchBrackets: true,\n    dragDrop: false,\n    viewportMargin: 16') + part('function selectionChanger','document.addEventListener(\'drop\'').replace('selection.slice(0, 2)','selection.slice(0, operator.length)').replace('selection.slice(-2)','selection.slice(-endoperator.length)').replace('selection.slice(2, -2)','selection.slice(operator.length, -endoperator.length)') + part('function updateHash()', 'function processQueryParams()')
Path('app/index.js').write_text(code)
