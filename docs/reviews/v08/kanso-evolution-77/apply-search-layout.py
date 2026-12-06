from pathlib import Path
P=Path('.artifacts/kanso-evolution-77/candidate/src')
p=P/'App.tsx';s=p.read_text()
pairs=[
('start = Math.max(0, Math.floor(scrollTop / rowHeight) - 4),\n    visible = sorted.slice(', 'start = query.trim() ? 0 : Math.max(0, Math.floor(scrollTop / rowHeight) - 4),\n    visible = query.trim() ? sorted : sorted.slice('),
('style={{ height: sorted.length * rowHeight, position: "relative" }}','style={query.trim() ? undefined : { height: sorted.length * rowHeight, position: "relative" }}'),
('style={{ top: (start + i) * rowHeight, height: rowHeight }}','style={query.trim() ? undefined : { top: (start + i) * rowHeight, height: rowHeight }}'),
('    const list = listRef.current;\n    if (!list) return;\n    const copies', '    const list = listRef.current;\n    if (!list || query.trim()) return;\n    const copies'),
('                      const top = position * rowHeight;', '''                      if (query.trim()) {
                        const button = list.querySelector<HTMLElement>('[data-note-id="' + CSS.escape(target.id) + '"]');
                        button?.scrollIntoView({ block: "nearest" });
                        button?.focus({ preventScroll: true });
                        return;
                      }
                      const top = position * rowHeight;'''),
]
for a,b in pairs:
 assert s.count(a)==1,(s.count(a),a)
 s=s.replace(a,b,1)
p.write_text(s)
p=P/'workspace-continuity.css'
p.write_text(p.read_text()+'''
/* Search excerpts need their natural height; ordinary lists keep virtualization. */
.notes-pane.search-results .note-row { position:relative; block-size:auto; min-block-size:0; padding-block:0; }
.notes-pane.search-results .note-open { block-size:auto; min-block-size:0; padding-block:16px; }
.notes-pane.search-results .note-row > .list-icon-edit { inset-block-start:14px; transform:none; }
.notes-pane.search-results .note-row { content-visibility:auto; contain-intrinsic-block-size:auto 240px; }
''')
print('search results now use native intrinsic row height and actual focus position')
