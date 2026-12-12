from pathlib import Path
import json,datetime,urllib.request,urllib.error,ssl
from html.parser import HTMLParser
from concurrent.futures import ThreadPoolExecutor
REV=Path(__file__).resolve().parent
class Text(HTMLParser):
    def __init__(self):
        super().__init__();self.text=[];self.skip=False;self.links=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag in ['style','script','svg']:self.skip=True
        if tag=='a' and a.get('href'):self.links.append(a['href'])
        if tag=='meta' and a.get('name')=='description':self.text.append(a.get('content',''))
    def handle_data(self,data):
        if not self.skip and data.strip():self.text.append(' '.join(data.split()))
    def handle_endtag(self,tag):
        if tag in ['style','script','svg']:self.skip=False
def fetch(pair):
    name,url=pair; path=REV/'sources';path.mkdir(exist_ok=True); data={'url':url,'utc':datetime.datetime.now(datetime.timezone.utc).isoformat()}
    try:
        req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/145.0.0.0 Safari/537.36'})
        try:r=urllib.request.urlopen(req,timeout=18)
        except urllib.error.HTTPError as e:r=e
        data.update({'status':r.status,'final':r.geturl(),'type':r.headers.get('Content-Type'),'httpDate':r.headers.get('Date')})
        body=r.read().decode('utf-8',errors='replace')
        html=Text();html.feed(body);data.update({'text':'\n'.join(html.text)[:55000],'links':html.links[:250]})
    except Exception as e:data['error']=repr(e)
    (path/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2))
    print(name,data.get('status'),data.get('error',''),data.get('text','')[:140],flush=True)
if __name__=='__main__':
    con=json.loads((REV.parent.parent/'CONTEXT.json').read_text())
    with ThreadPoolExecutor(3) as pool:list(pool.map(fetch,[('public',con['public_url']),('repository',con['source_url'])]))
