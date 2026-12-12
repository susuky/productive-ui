import json,subprocess,pathlib,datetime,sys,re
out=pathlib.Path('review/public')
out.mkdir(exist_ok=True)
def probe(key,url):
    started=datetime.datetime.now(datetime.timezone.utc).isoformat()
    result=subprocess.run(['curl','--max-time','24','-LsS','--compressed',url,'-D',str(out/(key+'.headers')),'-o',str(out/(key+'.body')),'-w','%{http_code} %{url_effective} %{content_type}'],text=True,capture_output=True)
    doc=dict(url=url,started=started,ended=datetime.datetime.now(datetime.timezone.utc).isoformat(),exit=result.returncode,response=result.stdout,stderr=result.stderr)
    print(key,doc,flush=True);(out/(key+'.json')).write_text(json.dumps(doc,ensure_ascii=False,indent=2))
if __name__=='__main__':
    src=json.load(open('CONTEXT.json'))
    if len(sys.argv)==3:probe(*sys.argv[1:])
    else:
        for k in ['public_url','source_url']:probe(k,src[k])
