from flow import *
def test(b,site,url,w,h,run):
    target=REV/run/site/str(w)
    target.mkdir(parents=True,exist_ok=False)
    info={'site':site,'viewport':[w,h],'started':datetime.datetime.now(datetime.timezone.utc).isoformat(),'screens':{}}
    def shot(p,name,full=False):info['screens'][name]=snapshot(p,target,name,full)
    p=use(b,w,h);p.goto(url);p.wait_for_timeout(250)
    try:
        if site!='U04':tap(p.locator('a[href="quote/"]').first)
        p.wait_for_timeout(240)
        shot(p,'example-page',True)
        info["overflow"]=p.evaluate('''()=>[...document.querySelectorAll("main *")].filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+3).map(e=>[e.tagName,e.className,e.clientWidth,e.scrollWidth])''')
        info['links']=p.locator("a:visible").evaluate_all('a=>a.map(el=>[el.textContent.trim(),el.getAttribute("href")])')
        sample,info['sample-name']=getfile(p,p.locator('a[download][href$=".json"]').first,target,'sample')
        data=json.loads(sample.read_text())
        info['sample-fields']=[{k:v if k!='photo' else v['name'] for k,v in row.items()} for row in data['records']]
        html=p.locator("a[href$='.html']").filter(has_text=re.compile('quote',re.I)).first
        href=html.evaluate('el=>el.href')
        (target/'sample.html').write_bytes(p.request.get(href).body())
        samplepage=p.context.new_page();samplepage.set_default_timeout(1600);samplepage.goto(href)
        shot(samplepage,'sample-quote',True)
        info['sample-text']=samplepage.locator('body').inner_text()
        try:
            img,info['sample-image']=getfile(samplepage,samplepage.get_by_role('link',name='Download original'),target,'sample-art')
            info['mountain-match']=img.read_bytes()==(source.parent/'mountain.svg').read_bytes()
        except:info['image-error']=traceback.format_exc()
        samplepage.close()
        if site!='U04':
            tap(p.locator('a[href*="#try"]').first)
            p.wait_for_timeout(290)
            shot(p,'try')
            info['try-job']=job_data(p);info['try-total']=readtotal(p)
            tap(p.locator('[data-material="wood:low"]'))
            info['try-low']=readtotal(p)
            shot(p,'try-low')
        else:
            p.locator('#quick-glass').select_option('low')
            shot(p,'try-low');info['try-low']=p.get_by_role('group',name='Artwork size and materials').get_by_role('status').inner_text()
    except Exception:
        info['sample-error']=traceback.format_exc()
        shot(p,'sample-fail')
    p.context.close()
    for what,file in [('sample',target/'sample.json'),('single',REV/'trial'/site/str(w)/'07-single.json')]:
        p=use(b,w,h)
        try:
            p.goto(url);p.wait_for_timeout(275)
            tap(p.locator('#data-open'))
            with p.expect_file_chooser() as c:tap(p.get_by_role("dialog").get_by_role("button",name=re.compile('Import ',re.I)).first)
            c.value.set_files(file);shot(p,what+'-confirm')
            tap(p.locator('#confirm-action'));p.wait_for_timeout(340)
            shot(p,what+'-after-import')
            row=json.loads(file.read_text())['records'][0]
            if not p.locator('#title').is_visible() or p.locator('#title').input_value()!=row['title']:
                if btn(p,'Jobs').is_visible():tap(btn(p,'Jobs'))
                if p.locator('#back-list').is_visible():tap(p.locator('#back-list'))
                tap(p.get_by_role('button',name=re.compile(re.escape(row['title']))).first)
            info[what+'-imported']=job_data(p);info[what+'-amount']=readtotal(p)
            info[what+'-matching']=all(str(info[what+'-imported'].get(k))==str(row[k]) for k in terms)
            if what=='sample':p.locator('#height').fill('50')
            else:p.locator('#width').fill('25')
            info[what+'-edited-amount']=readtotal(p)
            shot(p,what+'-edited')
        except:
            info[what+'-import-failure']=traceback.format_exc()
            shot(p,what+'-import-fail')
        p.context.close()
    print(site,w,{k:v if not isinstance(v,str) or len(v)<80 else v[-150:] for k,v in info.items() if k.endswith(('failure','error','matching','amount','match','low','overflow'))},flush=True)
    save(target/'result.json',info)
with browser_start() as b:
    for site in list(sites)[1:]:
        with server(site) as url:
            for w,h in config["viewports"]:test(b,site,url,w,h,sys.argv[1])

