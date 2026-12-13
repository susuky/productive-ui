from pathlib import Path
p=Path('site/app.js')
s=p.read_text()
s=s.replace("  editor.setSelection({path:selected})", """  editor.setSelection({path:selected})
  if (currentNode) editor._updateTreePath(currentNode.getNodePath())""")
s=s.replace("  if (selected.length) editor.expand", """  // Reveal a previously bookmarked item beyond the Tree's first page.
  const target = nodeFor(selected)
  for (const node of target?.getNodePath() || []) {
    if (node.parent && node.getIndex() >= node.parent.visibleChilds) {
      node.parent.visibleChilds = node.getIndex() + 1
    }
  }
  if (selected.length) editor.expand""")
s=s.replace("    target.append(typeof part", """    if (typeof part === 'string') target.append(make('wbr'))
    target.append(typeof part""")
s=s.replace("    row.classList.toggle('marked-now',id === selectedKey)", """    row.classList.toggle('marked-now',id === selectedKey)""")
p.write_text(s)
p=Path('site/index.html')
s=p.read_text().replace('<h2>欄位書籤</h2>','<h2 class="sectionTitle">欄位書籤</h2>').replace('<h3>','<h2 class="listTitle">').replace('</h3>','</h2>')
p.write_text(s)
p=Path('site/workspace.css')
s=p.read_text().replace('h3','.listTitle').replace('h2{display:none}', '.sectionTitle{display:none}').replace('h2{font-size:1.0625rem', '.sectionTitle{font-size:1.0625rem')
s=s.replace('.jsoneditor-tree>tbody>tr{height:', '.jsoneditor-tree>tbody>tr:not(:empty){height:')
s=s.replace('#context .crumb{color:#72829a', '#context .crumb{color:#52647c').replace('.colon{color:#6a7f9b}', '.colon,#editor .jsoneditor-values td.jsoneditor-separator{color:#50627a}')
s=s.replace('.entry .preview:empty+.path{margin-bottom:-5px}', '.entry:not(:has(.preview)) .path,.entry .path:has(+.preview:empty){margin-bottom:-5px}')
s=s.replace('  #path{font-size:.78125rem}', '''  #path{font-size:.78125rem}
  .entry .path{font-size:.75rem;grid-column:1/-1}
  .entry .preview{grid-column:1/-1}
  .entry{gap:4px 6px}
  #collection .listTitle{font-size:.875rem}''')
p.write_text(s)
