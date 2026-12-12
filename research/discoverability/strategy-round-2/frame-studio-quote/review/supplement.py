from flow import *
folder=REV/sys.argv[1]
folder.mkdir(exist_ok=False,parents=True)
with browser_start() as b:
    for site in sites:
        with server(site) as url:
            info={}
            p=b.new_context(java_script_enabled=False,has_touch=True,is_mobile=True,viewport={'width':390,'height':844}).new_page()
            p.set_default_timeout(3000);p.goto(url);p.wait_for_timeout(200)
            snapshot(p,folder,site+'-nojs',True)
            info['body']=p.locator('body').inner_text()
            info['length']=len(info['body'])
            info['links']=p.locator('a').evaluate_all("els=>els.map(e=>[e.textContent.trim(),e.getAttribute('href')])")
            info['canonical']=p.locator('[rel=canonical]').evaluate_all("els=>els.map(e=>e.href)")
            info['jsonld']=p.locator('script[type="application/ld+json"]').evaluate_all('els=>els.map(e=>JSON.parse(e.textContent))')
            if site!='original':
                if site!='U04':tap(p.locator('a[href="quote/"]').first);p.wait_for_timeout(160)
                info['static-sample-links']=p.locator('a').evaluate_all("els=>els.map(e=>[e.textContent.trim(),e.getAttribute('href')])")
                for link in p.locator('a:visible').all():
                    href=link.evaluate('el=>el.href')
                    if href.startswith('http://127.0.0.1'):info.setdefault('responses',[]).append([href,p.request.get(href).status])
            p.context.close()
            print(site,'JS off',len(info['body']),flush=True)
            if site=='U04':
                for w,h in config['viewports']:
                    p=use(b,w,h);p.goto(url);p.wait_for_timeout(250);p.locator('#quick-glass').select_option('low')
                    info[str(w)]={'glass':p.get_by_role('group',name='Artwork size and materials').get_by_role('status').inner_text()}
                    p.goto(url+'examples/mountain-quote.html')
                    art,name=getfile(p,p.get_by_role('link',name='Download original'),folder,str(w)+'-sample-art')
                    info[str(w)].update({'link':name,'match':art.read_bytes()==(source.parent/'mountain.svg').read_bytes()})
                    p.context.close()
            if site=='U03':
                for key in ['print','a2','poster']:
                    p=use(b,320,568);p.goto(url+'quote/');tap(p.locator(f'a[href="../#try-{key}"]').first);p.wait_for_timeout(260)
                    info[key]={'fields':job_data(p),'options':p.locator('#material-options').inner_text()}
                    snapshot(p,folder,'U03-'+key);p.context.close()
            save(folder/(site+'.json'),info)
    for name in ['austin','imageq']:
        link=json.loads((REV/'sources'/(name+'.json')).read_text())['url']
        p=use(b,1440,900)
        info={'utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'url':link}
        try:
            info['http']=p.goto(link,wait_until='domcontentloaded',timeout=15000).status;p.wait_for_timeout(1100)
            if name=='austin':
                p.locator('#fcc-w').fill('11.811');p.locator('#fcc-h').fill('15.748')
                p.wait_for_timeout(450)
                info['before']=p.locator('body').inner_text().split('ONLINE FRAMER ESTIMATE')[-1][:450]
                tap(p.get_by_role('button',name='Museum glass').first)
                p.wait_for_timeout(420)
                info['after']=p.locator('body').inner_text().split('ONLINE FRAMER ESTIMATE')[-1][:450]
            else:
                p.locator('#widthCm').fill('30');p.locator('#heightCm').fill('40');p.wait_for_timeout(550)
                info['estimate']=p.locator('body').inner_text().split('您的無框畫報價')[-1][:350]
            p.screenshot(path=folder/(name+'-operated.png'))
        except:info['error']=traceback.format_exc()
        print(info,flush=True)
        save(folder/(name+'.json'),info);p.context.close()

