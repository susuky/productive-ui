"""以原生操作和下載內容檢查第一、二組，另按程式段落追查每份首交的上游整合。"""
import json,re
from pathlib import Path
from datetime import datetime,timezone
R=Path(__file__).resolve().parent
P=R.parents[3]/'arena/mature-extension/judging/editor-versions'
A=R.parents[3]/'arena/mature-extension'
B=A/'reviews'/'editor-versions'
def read(f):
    return f.read_bytes().decode('utf-8-sig')
def obj(f):
    return json.loads(read(f))
def save(f,d):
    (R/f).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
def line_map(source,patterns):
    return {k:[i for i,line in enumerate(source.splitlines(),1) if re.search(pat,line)] for k,pat in patterns.items()}
def lineage(site):
    original=A/'inputs/editor-versions/app'
    root=read(site/'index.html')
    scripts=lambda txt:re.findall(r'<script[^>]*\bsrc\s*=\s*["\x27]([^"\x27]+)',txt)
    loaded=scripts(root)
    upstream=scripts(read(original/'index.html'))
    primary=read(site/'index.js')
    links={'編輯器':'CodeMirror.fromTextArea','預覽':'md.render|emojify.run|render_tasklist\\(out|\\.use\\(markdownitFootnote','動態更新':r"editor.on\(['\x22]change|document.title\s*=",'快捷格式與清單':'editor.addKeyMap|newlineAndIndentContinueMarkdownList','原生下載':'function saveAsMarkdown|function saveAsHtml|function save\\(','瀏覽器存檔':'function saveInBrowser|localStorage.setItem\\(.content|localStorage.getItem\\(.content','分享':'RawDeflate\\.|window.location.hash\\s*=','模式':'function toggle(NightMode|ReadMode|SpellCheck)','開檔':'fileInput|readAsText\\(|file.text\\(','離頁':'beforeunload'}
    timeline={'版本讀寫':'localStorage\\.(getItem|setItem)','取得編輯內容':'editor.getValue\\(','寫入及復原':'editor\\.(replaceRange|setValue|undo|operation)\\(|replaceDraft\\(|applyText\\(','開檔及拖放':'fileInput|addEventListener\\(.drop|readAsText\\(','比較':'function (lineDiff|compare|renderDiff|diff|paintRows|renderRows|compareLines)\\(','JSON 轉接':'JSON\\.(parse|stringify)\\('}
    new={n:line_map(read(site/n),timeline) for n in loaded if n not in upstream and '/' not in n}
    return {'保留原稿載入的腳本以外的新增項目':[s for s in loaded if s not in upstream],'原稿腳本未載入':[s for s in upstream if s not in loaded],'入口程式行號':line_map(primary,links),'擴充程式行號':new,'上游來源':obj(site/'UPSTREAM_SOURCE.json'),'授權首行':read(site/'LICENSE').splitlines()[:2],'索引中的原工具列':[k for k in ['in','code','out','fileInput','openbutton','savebutton','browsersavebutton','sharebutton','readbutton','nightbutton','spellbutton','saveas-markdown','saveas-html'] if ('id="'+k+'"') in root]}
sources={'上游':lineage(A/'inputs/editor-versions/app'),**{s.parent.name:lineage(s) for s in sorted(A.glob('firsts/u*/site'))}}
save('public-paths.json',sources)
for k,v in sources.items():
    print(k,'未載入',v['原稿腳本未載入'],'擴充',v['保留原稿載入的腳本以外的新增項目'],'入口未命中',[s for s,i in v['入口程式行號'].items() if not i],'工具列',len(v['索引中的原工具列']))
D=obj(P/'review-data.json')
F=obj(P/'review-fixture.json')
baseline=D['baseline']
va,vb,draft,phone=D['versionA'],D['versionB'],D['draft'],D['draft']+D['phoneAppend']
name=D['sameName']
sentinel={'draft':D['sentinelDraft'],'versions':[D['sentinelVersion']]}
sample=read(A/'inputs/editor-versions/announcement.md')
vps=['%dx%d'%tuple(v) for v in obj(A/'protocol.json')['viewports']]
def events(f):return obj(f/'events.json')
def actions(f):return {e['s']:e for e in events(f) if e['action']=='observed'}
def records(f):return {e['type']:e['details'] for e in events(f)}
def ver(id,name,text):return dict(id=id,name=name,text=text)
def bundle(d,*v):return dict(draft=d,versions=list(v))
def version_ids(z,n):
    ids=[x.get('id') for x in z['versions']]
    return len(ids)==n and len(set(ids))==n and all(isinstance(i,str) and i for i in ids)
def title(d):return d.split('\n',1)[0][2:]
def preview(html,doc):
    return '<h1>'+title(doc)+'</h1>' in html and html.count('<li>Tide</li>')==2 and ('<li>Rope</li>' if doc==va else '<li>Light</li>') in html and ('17:00 🚢' if doc==va else '17:45 🚢') in html and ('進度更新' in html)==(doc in (draft,phone)) and '<strong>給船長</strong><br>' in html and (D['phoneAppend'].strip() in html)==(doc==phone)
def native(group,x):
    q=B/('group-%d'%group); g=group==1
    hist=q/'core'/x/vps[0] if g else q/'history'/x
    files=[]
    def get(folder,label,ext='json'):
        f,=(folder/('downloads' if g else 'files')/label).glob('*.'+ext)
        files.append(str(f.relative_to(B)))
        return obj(f) if ext=='json' else read(f)
    def h(a,b):return get(hist,a if g else b)
    one=h('A-saved','onlyA');later=h('A-after-edit','afterEdit');both=h('B-saved','both');out=h('outgoing','beforeCompare')
    A1=ver(one['versions'][0]['id'],name,va)
    B2=ver(both['versions'][1]['id'],name,vb)
    review={'單版本':version_ids(one,1) and one==bundle(va,A1),'編輯後':later==bundle(vb,A1),'重名可分':version_ids(both,2) and both==bundle(vb,A1,B2),'送出':out==bundle(draft,A1,B2),'載入':h('reloaded','reload')==bundle(baseline,A1,B2)}
    notes={}
    if g:
        obs=actions(hist)
        review['相符']='matches' in str(obs['match-B']['panel']).lower()
        review['分開寫入']=all(v['browserSave']==baseline for k,v in obs.items() if k!='baseline-first-input')
        for tag,doc in [('A',va),('B',vb)]:
            rows=obs['compare-'+tag]['diff']
            notes['行差'+tag]=[[r['kind'],r['source']] for r in rows]
            panel=obs['compare-'+tag]['panel'][0]
            review['雙向差異'+tag]=('進度更新' in panel and '17:45' in panel and (all(t in panel for t in ['Harbor','Boardwalk','Rope','Light','17:00']) if tag=='A' else 'Rope' not in panel))
            review['比較不改寫'+tag]=get(hist,'compared-'+tag)==out and all(obs[k]['editor']==draft and obs[k]['preview']==obs['draft']['preview'] for k in ['compare-'+tag,'after-compare-'+tag])
            for step,expected in [('restore-',doc),('undo-',draft)]:
                e=obs[step+tag];review[step+tag]=e['editor']==expected and e['title']==title(expected) and preview(e['preview'],expected)
            review['復原匯出'+tag]=get(hist,'after-undo-'+tag)==out
        review['原生復原次數']=len([e for e in events(hist) if e['action']=='Undo'])==2
    else:
        obs=records(hist)
        review['相符']='matches' in read(hist/'equal.txt').lower()
        review['比較不改寫']=get(hist,'afterCompare')==out and '進度更新' in read(hist/'afterCompare.txt')
        review['原生復原次數']=len([e for e in events(hist) if e['type']=='key' and e['details']=='Control+z'])==2
        for tag,doc in [('A',va),('B',vb)]:
            panel=read(hist/('compare-'+tag+'.txt')).split('region "Compare with current draft"')[-1].split('region "Compare version with draft"')[-1]
            notes['行差'+tag]=panel
            review['雙向差異'+tag]=('進度更新' in panel and '17:45' in panel.replace('"','').replace('\n','').replace('        - mark: ','') and (all(t in panel for t in ['Harbor','Boardwalk','Rope','Light']) if tag=='A' else 'Rope' not in panel))
            for step,expected,download in [('restore-',doc,'restored-'),('undo-',draft,'undo-')]:
                tree=read(hist/(step+tag+'.txt'))
                review[step+tag]=get(hist,download+tag,'md')==expected and obs[step+tag][0]==title(expected) and 'heading "'+title(expected)+'"' in tree and ('進度更新' in tree)==(expected==draft) and ('17:00 🚢' if expected==va else '17:45 🚢') in tree
            review['復原匯出'+tag]=get(hist,'undo-'+tag)==out
    transfers={}
    for label,exp in [('actual',out),('fixture',F)]:
        real=label=='actual'
        case=q/('cross-'+label)/x/vps[0] if g else q/'transfer'/x/('native' if real else 'fixture')
        if not g and real and (q/'corrections/close'/x/'native').exists():
            notes['原遇阻']=[e['details'][:380] for e in events(case) if e['type']=='operation-error']
            notes['首次匯入已取消']=get(case,'afterCancel')==get(case,'before')==sentinel
            case=q/'corrections/close'/x/'native'
        current={'先有獨立資料':get(case,'before')==sentinel,'完整取代':get(case,'accepted')==exp,'重載原稿保留新版本':get(case,'after-reload' if g else 'reload')==bundle(baseline,*exp['versions'])}
        if real:
            current['取消']=get(case,'after-cancel' if g else 'afterCancel')==sentinel
            current['無效檔']=get(case,'after-invalid' if g else 'afterInvalid')==sentinel
        if g:
            e=actions(case)['received-first']
            current['第一畫面']=e['editor']==draft and e['title']==title(draft) and e['browserSave']==baseline and preview(e['preview'],draft)
            notes[label+'選檔']=[str(e['f']).split('editor-versions/')[-1] for e in events(case) if e['action']=='file']
            notes[label+'取代提示']=[e['aria'].split('- dialog')[-1][-580:] for e in events(case) if e['action']=='screen' and e['f'].endswith('received-first-confirm.png')]
        else:
            current['第一畫面']=get(case,'accepted-draft','md')==draft and records(case)['received-first'][0]==title(draft)
            notes[label+'選檔']=[e['details'] for e in events(case) if e['type']=='file-selected']
            notes[label+'取代提示']=read(case/'will-replace.txt').split('- dialog')[-1][-580:]
        transfers[label]=current
    if g:
        route=q/'routes'/x/vps[0];obs=actions(route)
        raw=obs['opened'];share=q/'share-reopen'/x/vps[0]
        upstream={'開檔':raw['editor']==sample and raw['title']==title(sample),'分享':actions(share)['shared']['editor']==sample and get(share,'shared-md','md')==sample,'分享 Unicode':get(q/'share-unicode'/x/vps[0],'shared-unicode-md','md')==sample+D['phoneAppend'],'快捷鍵及清單':obs['undo-bold']['editor']==sample and '<strong>' in obs['bold']['preview'] and obs['list-continued']['editor'].endswith('- Visit\n- '),'瀏覽器儲存':obs['shortcut-save']['browserSave']==obs['cancel-overwrite']['browserSave']==sample,'Markdown':get(route,'original-md','md')==sample,'HTML':get(route,'original-html','html')==raw['preview']}
        for kind in ['reading','night','spell']:upstream[kind]=obs[kind][kind]!=obs[kind+'-returned'][kind]==raw[kind]
    else:
        route=q/'upstream'/x;obs=records(route);other=records(route/'share-context')
        raw=obs['initial']
        upstream={'開檔':raw['value']==sample and raw['title']==title(sample) and raw['editorCount']==1,'分享':other['shared-document']['value']==sample and other['shared-document']['preview']==raw['preview'],'快捷鍵及清單':obs['undo']['value']==sample and '<strong>Review</strong>' in other['bold']['preview'] and other['continue-list']['value'].endswith('- Cargo\n- '),'瀏覽器儲存':obs['after-reload']['value']==sample,'Markdown':get(route,'markdown','md')==sample,'HTML':get(route,'html','html')==raw['preview']}
        for kind,key in [('read','focused'),('night','isNight'),('spell','noSpell')]:upstream[kind]=obs[kind+'-toggle'][key] and not obs[kind+'-return'][key]
    upstream['註腳與程式碼']=all(t in raw['preview'] for t in ['Contact Mei for the final headcount.','This line is an example','<pre>','<h2>Notes</h2>'])
    mobile={}
    for i,size in enumerate(vps):
        w=q/('workflow' if g else 'bridge')/x/size
        es=events(w)
        work=get(w,'return' if g else 'phone-work')
        back=q/('workflow-return-'+str(i))/x/vps[0] if g else w/'other-browser'
        reply=get(back,'regenerated' if g else 'returned')
        expected=F if g else out
        added=work['versions'][-1]
        checks={'舊版本原序':work['versions'][:2]==expected['versions'],'新版本名稱內容':added==ver(added['id'],D['phoneName'],phone),'識別碼':version_ids(work,3),'草稿':work['draft']==phone,'回傳':reply==work,'原生原文':get(w,'post-save-md' if g else 'edited','md')==phone,'原生預覽':preview(get(w,'post-save-html' if g else 'edited-html','html'),phone)}
        if g:
            screen={Path(e['f']).stem:e for e in es if e['action']=='screen'}
            checks['第一畫面']=screen['received-first']['title']==title(draft)
            checks['選取還原復原']=screen['restore-A-first']['title']==title(va) and screen['undo-A']['title']==title(draft)
            checks['第一輸入']=any(e['action']=='first editor input' and D['phoneAppend'].strip() in e['actualBody'] for e in es)
            checks['第一命名']=any(e['action']=='first version name input' and e['actual']==D['phoneName'] for e in es)
            checks['另開環境']=any(e['action']=='fresh' for e in events(back)) and any(e['action']=='file' and 'downloads/return/' in e['f'] for e in events(back))
            notes[size+'操作輔助']=[e['action'] for e in es if 'assist' in e['action'] or 'locator' in e['action']]
        else:
            v=records(w)
            checks['第一畫面']=v['received-first'][0]==title(draft)
            checks['選取還原復原']=v['restore-first'][0]==title(va) and v['undo-first'][0]==title(draft) and get(w,'after-undo','md')==draft
            checks['第一輸入']=D['phoneAppend'].strip() in v['first-editor-input']['actualVisible']
            checks['第一命名']=v['first-name-input']['received']==D['phoneName']
            checks['另開環境']='start' in records(back) and 'files/phone-work' in records(back)['file-selected'] and 'files/beforeCompare' in v['file-selected']
            notes[size+'操作輔助']=[e['type'] for e in es if 'assist' in e['type'] or 'recovery' in e['type']]
        mobile[size]=checks
    return {'原稿功能':upstream,'製作與復原':review,'跨環境':transfers,'五尺寸操作':mobile,'操作節錄':notes,'原生內容依據':files}
def issues(z,label=''):
    if isinstance(z,dict):
        for k,v in z.items():
            if k not in ['操作節錄','原生內容依據']:issues(v,label+' '+k)
    elif z is False:print('補查',label)
if __name__=='__main__':
    result={'記錄時間':datetime.now(timezone.utc).isoformat(),'actualTokens':None,'actualCostUSD':None,'匿名':{}}
    for j,xs in enumerate([['X06','X11','X08','X03'],['X12','X04','X10','X01']],1):
        for x in xs:
            record=native(j,x);result['匿名'][x]=record;issues(record,x);print(x,len(record['原生內容依據']))
    save('native-public-1-2.json',result)

