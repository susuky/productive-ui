from datetime import datetime,timezone
from urllib.request import urlopen
from urllib.error import HTTPError
import re, html
from concurrent.futures import ThreadPoolExecutor
urls = [
'https://susuky.github.io/productive-ui/apps/area-studio/',
'https://susuky.github.io/productive-ui/apps/area-studio/question.pdf',
'https://susuky.github.io/productive-ui/apps/area-studio/solution.pdf',
'https://github.com/susuky/productive-ui/tree/main/docs/apps/area-studio',
'https://access.openupresources.org/curricula/our6-8math/en/grade-6/unit-1/lesson-2/index.html',
'https://class.interactivelessons.nl/worksheets/cut-and-move',
'https://www.geogebra.org/m/fMApUVFs',
'https://www.geogebra.org/m/gnnnh5hp',
'https://teach.peabody.kids/area-shapes'
]
def check(url):
 try:
  try:r=urlopen(url,timeout=12)
  except HTTPError as e:r=e
  out=[datetime.now(timezone.utc).isoformat(), url,r.status,r.url,r.headers.get('Content-Type')]
  if r.status==200 and 'susuky' not in url:
   page=r.read().decode('utf-8','replace')
   out.append(' '.join(html.unescape(re.sub('<[^>]*>','',h)).strip() for h in re.findall(r'<h[12][^>]*>(.*?)</h[12]>',page,re.S)[:6])[:200])
   out.append([re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]*>','',h))).strip()[:38] for h in re.findall(r'<a [^>]*>(.*?)</a>',page,re.S) if re.search('download the free|open the related|presentation mode|student link',h.lower())][:4])
  return out
 except Exception as e: return [url,str(e)]
for row in ThreadPoolExecutor(4).map(check,urls):print(*row)
