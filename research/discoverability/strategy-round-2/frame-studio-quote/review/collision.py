from flow import *
def do_import(p,file,folder,prefix):
    settings(p)
    with p.expect_file_chooser() as c:tap(p.get_by_role('button',name=re.compile('匯入案件檔案')))
    c.value.set_files(file)
    snapshot(p,folder,prefix+'-confirm')
    tap(btn(p,'匯入並合併'));p.wait_for_timeout(275)
    snapshot(p,folder,prefix+'-after')
def run(b,site,url,base):
    folder=REV/base/site
    folder.mkdir(parents=True,exist_ok=False)
    info={}
    p=use(b,390,844)
    try:
        p.goto(url);p.wait_for_timeout(270);tap(p.get_by_text('繁中',exact=True).first);p.wait_for_timeout(260)
        if btn(p,'案件').is_visible():tap(btn(p,'案件'))
        tap(p.get_by_role('button',name=re.compile('山霧之間')).first)
        p.locator('#customer').fill('接手工作室舊客');p.locator('#width').fill('39');tap(btn(p,'儲存案件'))
        p.wait_for_timeout(280);back(p);export(p,folder,'01-before')
        do_import(p,REV/'examples'/site/'390'/'sample.json',folder,'02-sample')
        if btn(p,'回案件清單').is_visible():back(p)
        after,_=export(p,folder,'03-sample-restored')
        info['after-example']=[(r['code'],r['title'],r['customer'],r['width']) for r in after['records']]
        info['saved-user-edit']=any(r['customer']=='接手工作室舊客' and r['width']=='39' for r in after['records'])
        do_import(p,REV/'trial'/site/'390'/'07-single.json',folder,'04-first')
        if not p.locator('#customer').is_visible():
            if btn(p,'案件').is_visible():tap(btn(p,'案件'))
            tap(p.get_by_role('button',name=re.compile(fields['title'])).first)
        p.locator('#customer').fill('接手方草稿');p.locator('#width').fill('35');p.wait_for_timeout(470)
        back(p);export(p,folder,'05-draft')
        do_import(p,REV/'trial'/site/'390'/'07-single.json',folder,'06-conflict')
        info['after-conflict-visible']=job_data(p)
        if btn(p,'回案件清單').is_visible():back(p)
        snapshot(p,folder,'07-list')
        after,_=export(p,folder,'08-after')
        info['record-list']=[(r['code'],r['title'],r['customer'],r['width']) for r in after['records']]
        info['draft-list']=[(r['code'],r['title'],r['customer'],r['width']) for r in after['drafts']]
        info['codes-unique']=len(set(r['code'] for r in after['records']))==len(after['records'])
    except:
        info['error']=traceback.format_exc()
        snapshot(p,folder,'failure')
    save(folder/'result.json',info)
    print(site,info,flush=True);p.context.close()
with browser_start() as b:
    for site in list(sites)[1:]:
        with server(site) as url:run(b,site,url,sys.argv[1])

