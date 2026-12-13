import json,csv
from pathlib import Path
source=Path('site')
meet=json.loads((source/'meet.json').read_text())
rows=list(csv.DictReader((source/'entries.csv').open(newline='')))
(source/'source.js').write_text('// Read from the supplied meet.json and entries.csv with output/source.py.\nconst source = '+json.dumps(dict(meet=meet,entries=rows),indent=2)+';\n')
