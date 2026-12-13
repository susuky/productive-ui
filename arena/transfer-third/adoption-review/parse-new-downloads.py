"""Compare the new V10 downloads to the supplied recipes. Run from arena/transfer-third."""
from pathlib import Path
import json,sys
o=Path(__file__).resolve().parent
sys.argv=[sys.argv[0]]
from audit import kitchen
report={str(f.relative_to(o)):kitchen(f) for f in sorted(o.glob('replay-v10/downloads/*/*/*/*')) if f.suffix in ['.json','.csv']}
(o/'kitchen-replay-parsed.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print('Fresh outputs',len(report),'matching',sum(r[1] for r in report.values()))
