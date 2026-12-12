from start import *
import traceback,re
fields={'title':'海風試件','customer':'測試客陳心','phone':'LINE test-307','due':'2027-01-18','width':'20','height':'30','notes':'米白卡紙四周 3 cm，請保留原稿。'}
terms={**fields,'frame':'aluminum','glass':'low','status':'waiting'}
source=ROOT/'original/productive-ui/studies/frame-studio/assets/abstract.svg'
def btn(p,name):return p.get_by_role('button',name=name,exact=True)
def tap(loc):
    if loc.page.viewport_size['width']<1000:loc.tap()
    else:loc.click()
def back(p):
    if btn(p,'回案件清單').is_visible():tap(btn(p,'回案件清單'))
    else:tap(p.get_by_role('link',name=re.compile('返回案件')).first)
def snapshot(p,folder,name,full=False):
    p.wait_for_timeout(140)
    (folder/(name+'.txt')).write_text(p.locator('body').aria_snapshot())
    p.screenshot(path=folder/(name+'.png'),full_page=full)
    return p.evaluate('''()=>({route:location.pathname+location.hash,inner:innerWidth,scroll:document.documentElement.scrollWidth,visible:document.body.innerText.slice(0,350)})''')
def getfile(p,button,folder,label):
    with p.expect_download() as d:tap(button)
    target=folder/(label+Path(d.value.suggested_filename).suffix)
    d.value.save_as(target)
    return target,d.value.suggested_filename
def settings(p):tap(btn(p,'資料與設定'))
def export(p,folder,name):
    settings(p)
    target,filename=getfile(p,p.get_by_role('button',name=re.compile('匯出全部案件')),folder,name)
    tap(btn(p,'關閉資料與設定'))
    return json.loads(target.read_text()),filename
def job_data(p):
    return p.locator('[name]').evaluate_all("els=>Object.fromEntries(els.filter(el=>el.closest('form')&&['INPUT','TEXTAREA','SELECT'].includes(el.tagName)).map(el=>[el.name,el.value]))")
def compare(data):
    return {k:v for k,v in data.items() if k not in ['createdAt','updatedAt']}
def readtotal(p):return p.locator('#total').inner_text()
def trace(b,site,url,w,h,run):
    folder=REV/run/site/str(w)
    folder.mkdir(exist_ok=False,parents=True)
    out={'site':site,'viewport':[w,h],'started':datetime.datetime.now(datetime.timezone.utc).isoformat(),'errors':[],'tests':{},'screens':{},'files':{}}
    def shot(p,name,full=False):out['screens'][name]=snapshot(p,folder,name,full)
    def new():
        p=use(b,w,h)
        p.on("pageerror",lambda error:out["errors"].append(str(error)))
        p.goto(url)
        p.wait_for_timeout(350)
        if site!='original':
            tap(p.get_by_text('繁中',exact=True).first)
            p.wait_for_timeout(300)
        return p
    def test(name,value):out['tests'][name]=bool(value)
    p=new()
    try:
        shot(p,'01-entry')
        initial,out['files']['initial']=export(p,folder,'02-initial')
        initial_records=initial['records']
        test('initial-six',len(initial_records)==6)
        original=initial if site=='original' else json.loads((REV/'base'/'original'/str(w)/'02-initial.json').read_text())
        test('initial-six-match-original',[compare(x) for x in initial_records]==[compare(x) for x in original['records']])
        if site=='U04':
            p.locator('#quick-w').fill('20');p.locator('#quick-h').fill('30')
            p.locator('#quick-frame').select_option('aluminum');p.locator('#quick-glass').select_option('low')
            shot(p,'02-quick')
            tap(btn(p,'帶入新案件並報價'))
            p.wait_for_timeout(200)
            out['carried']=job_data(p)
            test('quick-to-job',all(out['carried'].get(k)==v for k,v in {'width':'20','height':'30','frame':'aluminum','glass':'low'}.items()))
        else:tap(btn(p,'新接一件'))
        shot(p,'03-new')
        for key,val in fields.items():
            if key=='notes' and not p.locator('[name="notes"]').is_visible():tap(p.locator('summary').filter(has_text="客戶備註").first)
            p.locator(f'[name="{key}"]').fill(val)
        mat=p.get_by_role('button',name=re.compile(r'鋁框.*低反光')).first
        out['options']=p.get_by_role('group',name='框材與玻璃').inner_text()
        test('prices',[int(i) for i in re.findall(r'NT\$\s*([0-9]+)',out['options'])]==[918,966,858,906])
        tap(mat)
        with p.expect_file_chooser() as c:tap(btn(p,'選擇照片'))
        c.value.set_files(source)
        p.wait_for_timeout(180)
        if not p.locator('#estimate-lines').is_visible():tap(p.locator('summary').filter(has_text='計價明細').first)
        p.locator('#estimate-lines').scroll_into_view_if_needed()
        out["lineitems"]=p.locator('#estimate-lines').inner_text(); out["total"]=readtotal(p)
        shot(p,'04-estimate')
        tap(btn(p,'儲存案件'))
        p.wait_for_timeout(350)
        shot(p,'05-saved')
        back(p)
        p.reload();p.wait_for_timeout(330)
        if site=='U04' and p.get_by_text('繁中',exact=True).first.is_visible():tap(p.get_by_text('繁中',exact=True).first)
        if site=='U04' and btn(p,'案件').is_visible():tap(btn(p,'案件'))
        shot(p,'06-list')
        tap(p.get_by_role('button',name=re.compile(fields['title'])).first)
        out['reopened']=job_data(p)
        test('reopened',all(out['reopened'].get(k)==v for k,v in terms.items()) and readtotal(p)=='906')
        shot(p,'07-reopened')
        single=p.get_by_role('button',name=re.compile('交接.*JSON|匯出單件')).first
        if single.is_visible():
            try:
                file,out['files']['single']=getfile(p,single,folder,'07-single')
                data=json.loads(file.read_text())
                test('single-only',len(data['records'])==1 and not data.get('drafts'))
            except Exception:out['single-error']=traceback.format_exc();shot(p,'07-single-failed')
        quote,out['files']['quote']=getfile(p,btn(p,'下載報價'),folder,'08-quote')
        q=p.context.new_page()
        q.set_default_timeout(2400)
        q.goto(quote.as_uri())
        shot(q,'09-quote',True)
        out['quote']=q.locator('body').inner_text()
        test('quote-terms',all(v in out['quote'] for v in [fields['title'],fields['customer'],fields['phone'],fields['notes'],fields['due'],'20 × 30 cm','鋁框','低反光玻璃','NT$ 906','1 m × 360','0.06 m² × 1,600' if '1,600' in out['quote'] else '0.06 m² × 1600','96','450','含稅','abstract.svg']))
        link=q.get_by_role('link',name=re.compile('下載原圖|Download original',re.I)).first
        q.set_default_timeout(1600)
        link.scroll_into_view_if_needed()
        out['hit']=link.evaluate("""el=>{let r=el.getBoundingClientRect(); let hits=[];for(let y=1;y<r.height;y+=2){let el2=document.elementFromPoint(r.x+r.width/2,r.y+y);hits.push([y,el2?.tagName,el2?.innerText.slice(0,18)])} return {bbox:r.toJSON(),hits}}""")
        try:
            photo,out['files']['photo']=getfile(q,link,folder,'10-downloaded-original')
            test('direct-photo-tap',True)
        except Exception:
            test('direct-photo-tap',False)
            out['tapFailure']=traceback.format_exc()
            shot(q,'10-tap-failed')
            with q.expect_download() as d:link.press("Enter")
            photo=folder/'10-keyboard-original.svg'
            d.value.save_as(photo)
            out['files']['keyboard']=d.value.suggested_filename
        test('quote-photo',photo.read_bytes()==source.read_bytes())
        q.close();back(p)
        saved,out['files']['saved']=export(p,folder,'11-export')
        test('preserves-six',saved['records'][:6]==initial_records)
        test('seven-saved',len(saved['records'])==7 and not saved['drafts'])
        p.context.close();p=new()
        settings(p)
        with p.expect_file_chooser() as c:tap(p.get_by_role('button',name=re.compile('匯入案件檔案')))
        c.value.set_files(folder/'11-export.json')
        shot(p,'12-confirm')
        tap(btn(p,'匯入並合併'))
        p.wait_for_timeout(320)
        shot(p,'13-import')
        if site=='U04' and btn(p,'案件').is_visible():tap(btn(p,'案件'))
        if not p.locator('[name="title"]').is_visible() or p.locator('[name="title"]').input_value()!=fields['title']:
            if btn(p,'回案件清單').is_visible():back(p)
            tap(p.get_by_role('button',name=re.compile(fields['title'])).first)
        out['imported']=job_data(p)
        test('reopened-after-import',all(out['imported'].get(k)==v for k,v in terms.items()) and readtotal(p)=='906')
        shot(p,'14-imported-job')
        back(p);after,out['files']['reexport']=export(p,folder,'15-reexport')
        test('all-records-retained',after['records']==saved['records'] and not after['drafts'])
        tap(p.get_by_role('button',name=re.compile(fields['title'])).first)
        p.locator('[name="width"]').fill('25')
        test('still-editable',readtotal(p)=='966')
        tap(btn(p,'儲存案件'));p.wait_for_timeout(220)
        p.reload();p.wait_for_timeout(330)
        if not p.locator('[name="title"]').is_visible():tap(p.get_by_role('button',name=re.compile(fields['title'])).first)
        out['edited']=[job_data(p),readtotal(p)]
        test('edit-persists',out['edited'][0]['width']=='25' and readtotal(p)=='966')
        shot(p,'16-edited')
        test('no-overflow',all(v['scroll']<=v['inner'] for v in out['screens'].values()))
    except Exception as e:
        out['failure']=traceback.format_exc()
        print(out['failure'][:1150])
        try:shot(p,'failure')
        except:pass
    finally:
        save(folder/'result.json',out)
        print(site,w,'failures:',[k for k,v in out['tests'].items() if not v],len(out['tests']),out['errors'],flush=True)
        p.context.close()
if __name__=='__main__':
    with browser_start() as b:
        for site in sys.argv[2:]:
            with server(site) as url:
                for w,h in config['viewports']:trace(b,site,url,w,h,sys.argv[1])

