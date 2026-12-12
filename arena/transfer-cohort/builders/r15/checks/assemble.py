from pathlib import Path
import html
base=Path('checks/original/index.html').read_text()
top=base[:base.index('<body')].replace('<html>', '<html lang="en">').replace('<meta charset="UTF-8">','<meta charset="UTF-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1">')
page=Path('checks/layout.html').read_text().replace('# New Document', html.escape(Path('app/handout.md').read_text(), quote=False))
end=base[base.index('<script'):]
Path('app/index.html').write_text(top+page+end)
source=Path('checks/original/index.js').read_text()
prefix=source[:source.index('var hashto;')]+source[source.index('/*\nThis function'):source.index('function setOutput')]
editor=source[source.index('var editor ='):source.index('document.addEventListener(\'drop\'')].replace('"spell-checker"','"gfm"').replace('lineNumbers: false','lineNumbers: true,\n    dragDrop: false').replace("editor.on('change', update);","")
share=source[source.index('function updateHash'):source.index('function processQueryParams')]
save=source[source.index('function save(code'):source.index('var menuVisible')].replace('url = URL','var url = URL').replace('link.dispatchEvent(event);','link.dispatchEvent(event);\n        setTimeout(() => URL.revokeObjectURL(url), 60000);')
Path('app/index.js').write_text(prefix+editor+save+share+Path('checks/navigation.js').read_text())
