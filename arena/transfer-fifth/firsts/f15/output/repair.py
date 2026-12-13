from pathlib import Path
base=Path('app/src/editor')
p=base/'components/seFlyingButton.js'
s=p.read_text().replace('        .handle {\n          height: 8px;', '''        /* On touch, Chromium redirects even a center tap to the tiny handle.
           The second tap on the active tool already opens the same flyout. */
        @media (pointer: coarse) {
          .handle { pointer-events: none; }
        }
        .handle {
          height: 8px;''').replace('    svgEditor.$click(this, onClickHandler)',"    this.addEventListener('click', onClickHandler)").replace('    svgEditor.$click(this.$handle, onClickHandler)',"    this.$handle.addEventListener('click', onClickHandler)")
p.write_text(s)
p=base/'panels/LeftPanel.js'
s=p.read_text()
for tool in ['rect','square','fhrect','ellipse','circle','fhellipse']:
 s=s.replace(f"$click($id('tool_{tool}'), this.",f"$id('tool_{tool}').addEventListener('click', this.")
p.write_text(s)
p=base/'Editor.js'
s=p.read_text().replace("""      {
        key: [modKey + 'arrowup', true],""","""      {
        key: [modKey + 'z', true],
        fn: () => this.topPanel.clickUndo()
      },
      {
        key: [modKey + 'y/shift+' + modKey + 'z', true],
        fn: () => this.topPanel.clickRedo()
      },
      {
        key: [modKey + 'arrowup', true],""")
p.write_text(s)
p=base/'svgedit.css'
s=p.read_text().replace('#title_panel>p {\n  color: white;', '''#title_panel>p {
  font-size: 12px;
  color: white;''').replace('  --main-bg-color: #72797A;', '  --main-bg-color: #707778;').replace('  --icon-bg-color: #72797A;', '  --icon-bg-color: #707778;').replace('  #svgroot {\n    touch-action: none;', '  #text {\n    font-size: 16px;\n  }\n  #svgroot {\n    touch-action: none;')
p.write_text(s)
