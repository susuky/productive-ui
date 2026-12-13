from pathlib import Path
upstream=Path('site/upstream/main.js').read_text()
source=Path('output/main.js.in').read_text()
def part(a,b):
    start=upstream.index(a)
    return upstream[start:upstream.index(b,start)]
for name,value in (
    ('GITHUB',part('(function adjustGithubRepositoryUrl','(function (document)')),
    ('PNG',part('  function svgXmlToImage','  function copyShareURL')),
    ('GUTTER',part('  (function initEditorStableWidthGutterRenderer','  formatEl.addEventListener')),
    ('TOUCH',part('        customEventsHandler:','\n      });\n    } else if (formatEl.value == "png")'))
):
    value=value.replace("gutterPad + row", "gutterPad + (row+1)")
    source=source.replace('__'+name+'__',value)
Path('site/main.js').write_text(source)
