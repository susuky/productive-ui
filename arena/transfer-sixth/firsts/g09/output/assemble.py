from pathlib import Path
import json
f=Path("site/review.js")
s=f.read_text()
native=Path("input/product/main.js").read_text()
example=Path("input/product/index.html").read_text().split('<pre id="editor">')[1].split('</pre>')[0]
touch=native.split("customEventsHandler: ")[1].split("\n      });")[0].strip().rstrip(',')
touch=touch.replace('Hammer.SUPPORT_POINTER_EVENTS ? Hammer.PointerEventInput : Hammer.TouchInput','Hammer.TouchInput')
s=s.replace("GRAPH_GESTURES",touch).replace("EXAMPLE_DEPENDENCIES",json.dumps(Path("input/dependencies.dot").read_text())).replace("EXAMPLE_ORIGINAL",json.dumps(example))
s=s.replace("$('#'+id+'going'.replace(/^going$/,id==='in'?'coming':'going'))","$(id==='in'?'#incoming':'#outgoing')")
s=s.replace('  let initialGraph = true, isValid = false, fileURL = \'\';','  let fileURL = \'\';')
f.write_text(s)
