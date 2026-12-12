from external import get
import json
from pathlib import Path
rows=[get(x) for x in [
 ('P02','https://github.com/google/fonts/blob/main/ofl/manrope/OFL.txt','SIL OPEN FONT LICENSE'),
 ('P04','https://github.com/susuky/productive-ui/blob/main/docs/assets/fonts/Manrope-OFL.txt','SIL OPEN FONT LICENSE'),
 ('P06 public equivalent','https://susuky.github.io/productive-ui/assets/fonts/Manrope-OFL.txt','SIL OPEN FONT LICENSE')
]]
Path(__file__).resolve().with_name('font-links.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
print(rows)
