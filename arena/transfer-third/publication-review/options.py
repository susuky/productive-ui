import re,json,subprocess
from html import unescape
from pathlib import Path
D=Path(__file__).resolve().parent
def get(ref):
 src=subprocess.check_output(['git','show',ref+':docs/arena/index.html']).decode() if ref else Path('docs/arena/index.html').read_text()
 return [unescape(x) for x in re.findall(r'<option value="\d+">([^<]+)</option>',src)]
prev=get('3c678503a')
before=get('9be5ed67e')
after=get('')
missing=sorted(set(prev)-set(before))
added=sorted(set(before)-set(prev))
menu=[s.rsplit(' · ',1)[1]+' · '+s.rsplit(' · ',1)[0] for s in before]
diff=[(a,b) for a,b in zip(menu,after) if a!=b]
out=dict(oldOptions=len(prev),atStart=len(before),newOptions=len(after),missing=missing,added=added,changedExceptOrder=diff)
(D/'options.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
print('original',len(prev),'first',len(before),'reordered',len(after),'missing',len(missing),'difference except order',len(diff),diff[:3])
assert len(before)==len(after)==411 and not missing and not diff and sum('transfer2-' in a for a in added)==sum('transfer3-' in a for a in added)==36
