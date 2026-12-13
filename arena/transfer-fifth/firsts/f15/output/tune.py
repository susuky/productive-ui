from pathlib import Path
base=Path('app/src/editor')
f=base/'templates/palettes.html'
css,html=f.read_text().split('</style>')
css=css.replace('<style>','').strip('\n')
css='\n'.join(line[2:] for line in css.splitlines())+'\n'
css=css.replace('grid-template-columns: repeat(6, 1fr); gap: 5px;','gap: 4px;').replace('width: 38px; height: 38px;', 'width: 36px; height: 38px;')
css=css.replace('  #palette_popup.editing { inset: 0; }','  #palette_popup.editing { inset: 0; }\n  #editor { max-height: calc(100dvh - 68px); }')
css=css.replace('  #palette_popup { padding: 10px; }','  #palette_popup { padding: 10px; }\n  #js-se-palette .square { width: 34px; }')
css=css.replace('  .icon svg', '  .icon svg')
css=css.replace('  button:not(.square):not(:disabled):hover { background-color: #dce4e6; color: var(--ink); }\n  .primary:not(:disabled):hover, .palette_expand_btn:not(:disabled):hover {\n    color: white !important;\n    background: #17272f !important;\n  }','  button:not(.square,.primary,.palette_expand_btn):not(:disabled):hover { background-color: #dce4e6; color: var(--ink); }\n  .primary:hover, .palette_expand_btn:hover { background: #17272f; }')
(base/'components/palettes.css').write_text(css)
f.write_text(html.lstrip().replace('+ New','+&nbsp;New').replace('+ Add color','+&nbsp;Add color'))
f=base/'components/sePalette.js'
s=f.read_text().replace("import paletteHTML", "import paletteCSS from './palettes.css?raw'\nimport paletteHTML").replace("template.innerHTML = paletteHTML","template.innerHTML = '<style>' + paletteCSS + '</style>' + paletteHTML")
s=s.replace("    this.nameField.value = palette.name","    this.nameField.value = palette === standard ? 'SVG-Edit copy' : palette.name")
f.write_text(s)
f=base/'svgedit.css'
s=f.read_text().replace('  flex: 0 1 426px;', '  flex: 0 1 426px;\n  max-height: 100%;')
s=s.replace('max-width: 22vw;', 'max-width: 21vw;')
f.write_text(s)
f=base/'panels/TopPanel.html'
f.write_text(f.read_text().replace('>+ Select</button>', '><span aria-hidden="true">+&nbsp;</span>Select</button>').replace('id="tool_multitouch" type="button"', 'id="tool_multitouch" type="button" aria-label="Add to selection"'))
f=base/'index.html'
f.write_text(f.read_text().replace('user-scalable=no','user-scalable=no, interactive-widget=resizes-content'))
f=Path('output/flow.cjs')
s=f.read_text().replace('await p.evaluate(()=>localStorage.clear())','await p.context().clearCookies()\n  await p.evaluate(()=>localStorage.clear())')
f.write_text(s)
