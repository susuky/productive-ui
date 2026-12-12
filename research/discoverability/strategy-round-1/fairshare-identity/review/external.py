from urllib.request import urlopen,Request
from urllib.error import HTTPError
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json, re, html
from datetime import datetime, timezone
URLs=[
('Public','https://susuky.github.io/productive-ui/apps/fairshare/','Fairshare'),
('Source','https://github.com/susuky/productive-ui/tree/main/docs/apps/fairshare','fairshare'),
('Productive UI','https://github.com/susuky/productive-ui','Productive UI'),
('License','https://github.com/susuky/productive-ui/blob/main/LICENSE','MIT License'),
('Site map','https://susuky.github.io/productive-ui/sitemap.xml','/apps/fairshare/'),
('P02','https://fairshareapp.app/','Tax and fees distributed proportionally'),
('P02','https://www.splitmyexpenses.com/split-bill-calculator','negative price'),
('P02','https://lazydevstd.online/apps/cost-splitter/','global costs'),
('P02','https://splitwithus.net/restaurant-bill','split them evenly'),
('P04','https://fairshareapp.co.in/','Scan receipts'),
('P04','https://apps.apple.com/us/app/fairshare-ai-bill-splitter/id6767465050','Debayan Samajpati'),
('P04','https://tryfairshare.app/','chores'),
('P04','https://www.buddypay.app/guides/split-restaurant-bill','discount only'),
('P04','https://tools.knittinghiyori.com/bill-split-calculator/','全桌共享'),
('P06','https://apps.apple.com/tw/app/fairshare-bill-splitter/id6757470477?platform=ipad','Manoj Ahirwar'),
('P06','https://www.shader7.com/fairshare/','each person paid'),
('P06','https://tuttokit.com/calculators/bill-splitter','delivery is shared equally'),
('P06','https://aiwitheveryone.com/tools/split-bill/index.html','服務費'),
('P06','https://www.splitmyexpenses.com/articles/receipt-discounts-launched','negative line items')
]
def get(args):
    alias,url,term=args
    data=dict(alias=alias,url=url,checked=datetime.now(timezone.utc).isoformat(),term=term)
    try:
        with urlopen(Request(url,headers={'User-Agent':'Fairshare-use-review/1.0'}),timeout=12) as r:
            s=r.read().decode('utf-8','replace')
            clean=html.unescape(re.sub('<[^>]*>',' ',re.sub(r'<(script|style)\b.*?</\1>','',s,flags=re.I|re.S)))
            body=' '.join(clean.split());pos=body.lower().find(term.lower())
            data.update(status=r.status,resolved=r.geturl(),term_in_document=term.lower() in s.lower(),term_in_text=pos>=0)
            if pos>=0:data.update(snippet=body[max(0,pos-16):pos+len(term)+30])
            if alias=='P04' and 'co.in' in url:
                data['app_links']=[x for x in re.findall(r'href=["\']([^"\']+)["\']',s) if 'apps.apple.com' in x]
    except HTTPError as e:data.update(status=e.code,reason=e.reason)
    except Exception as e:data.update(error=str(e))
    return data
if __name__=='__main__':
    with ThreadPoolExecutor(max_workers=5) as pool: records=list(pool.map(get,URLs))
    Path(__file__).resolve().with_name('external.json').write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n')
    for r in records:print(r['alias'],r.get('status'),r.get('url'),r.get('snippet'),r.get('error'))

