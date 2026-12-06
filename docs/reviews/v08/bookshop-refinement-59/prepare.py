from pathlib import Path
import shutil,datetime,json,subprocess
R=Path('/home/nvidia/ping/productive-ui')
O=R/'.artifacts/bookshop-refinement-59'
B=R/'.artifacts/ordinary-bookshop-53/first-handoff'
S=O/'source'
D=R/'docs/studies/plain-brief-bookshop/refinement-1'
E=R/'evidence/v08/bookshop-refinement-59'
V=R/'docs/reviews/v08/bookshop-refinement-59'
for p in [O,S,D,E,V,O/'inputs']:p.mkdir(parents=True,exist_ok=True)
for p in B.iterdir():
 if p.is_file():shutil.copy2(p,S/p.name)
shutil.copy2(R/'.artifacts/ordinary-cold-54/authored-originals.json',O/'inputs/authored-originals.json')
shutil.copy2(R/'evidence/v08/ordinary-cold-54/yebian-native-offline-source.json',O/'inputs/native-offline-source.json')
shutil.copy2(R/'evidence/v08/ordinary-cold-54/yebian-34-narrow-text2x.jpg',E/'reported-failure-narrow-text2x.jpg')
shutil.copy2(R/'evidence/v08/ordinary-cold-54/yebian-28-short-book-detail.jpg',E/'reported-failure-short-book-detail.jpg')
shutil.copy2(R/'.artifacts/ordinary-bookshop-53/TASK.md',O/'inputs/original-TASK.md')
app=(S/'app.js').read_text()
old='modal.className=[opts.sheet?"sheet":"",opts.wide?"wide":""].join(" ");'
new='modal.className=[opts.sheet?"sheet":"",opts.wide?"wide":"",type==="book"?"book-dialog":""].join(" ");'
assert app.count(old)==1
app=app.replace(old,new)
start=app.index('function openBook(id,reset=true){')
end=app.index('function cartTotal()',start)
app=app[:start]+r'''function openBook(id,reset=true){
 const b=db.books.find(b=>b.id===id);if(!b)return;
 const count=draft.items.find(i=>i.bookId===id)?.qty||0;
 showDialog("book","頁邊選書",'<div class="dialog-body" role="region" aria-label="書籍介紹" tabindex="0"><div class="detail-layout">'+cover(b)+'<div class="detail-copy"><p class="book-category">'+esc(b.category)+'</p><h3>'+esc(b.title)+'</h3><p class="book-author">'+esc(b.author)+'</p><span class="detail-price">'+money(b.price)+'</span></div></div><div class="detail-description">'+esc(b.description)+'</div></div>',footer(b.available?'<button class="button secondary" data-action="cart" aria-label="查看預留清單">清單</button><button class="button primary" data-action="add" data-id="'+esc(id)+'">'+(count?"再加一本":"＋ 預留")+'</button>':'<span class="muted">這本書暫停預留</span><button class="button secondary" data-action="close">繼續逛書</button>'),{keepScroll:!reset});
 if(count)feedback("已加入預留清單 · "+count+" 本");
}
''' + app[end:]
assert app.count('好書，等你來帶走。')==1
app=app.replace('好書，等你來帶走。','已存入店內工作站')
(S/'app.js').write_text(app)
index=(S/'index.html').read_text()
assert index.count('</head>')==1
(S/'index.html').write_text(index.replace('</head>','<link rel="stylesheet" href="refinement.css">\n</head>'))
shutil.copy2(O/'refinement.css',S/'refinement.css')
sw=(S/'sw.js').read_text().replace('yebian-offline-v5','yebian-refinement-1-v2').replace('"./styles.css",','"./styles.css","./refinement.css",')
sw=sw.replace('caches.match(event.request,{ignoreSearch:true})','caches.open(CACHE).then(cache=>cache.match(event.request,{ignoreSearch:true}))')
(S/'sw.js').write_text(sw)
for name in ['app.js','sw.js']:
 subprocess.run(['node','--check',str(S/name)],check=True)

# Refinement usage notes.
english=(S/'README.md').read_text()
english=english.replace('2. Open a book to read its description, or select **＋ 預留** to add it directly.','2. Open a book to read its description, or select **＋ 預留** to add it directly. Inside a book, the description scrolls while the existing **清單 / ＋ 預留** actions stay in view.')
english=english.replace('- ' + chr(96) + 'styles.css' + chr(96) + ': the shared visual system, responsive layouts and embedded display font.','- ' + chr(96) + 'styles.css' + chr(96) + ': the shared visual system, responsive layouts and embedded display font.\n- ' + chr(96) + 'refinement.css' + chr(96) + ': text-sized card wrapping and the book panel reading/action layout.')
(S/'README.md').write_text(english)
chinese=(S/'README.zh-TW.md').read_text()
chinese=chinese.replace('1. 用分類或搜尋逛書；點書封可讀介紹。','1. 用分類或搜尋逛書；點書封可讀介紹。介紹在面板內捲動，下方的 **清單／＋ 預留** 持續可用。')
chinese=chinese.replace('尚未送出的清單與填寫內容會保留為草稿','文字放大時，書封與書籍資訊會依可用空間改成上下排列。\n\n尚未送出的清單與填寫內容會保留為草稿')
chinese=chinese.replace(chr(96)+'styles.css'+chr(96)+'、',chr(96)+'styles.css'+chr(96)+'、'+chr(96)+'refinement.css'+chr(96)+'、')
(S/'README.zh-TW.md').write_text(chinese)

for p in S.iterdir():
 if p.is_file():shutil.copy2(p,D/p.name)
stamp=datetime.datetime.now(datetime.timezone.utc).isoformat()
(O/'preparation.json').write_text(json.dumps({'preparedAt':stamp,'baseline':str(B),'source':str(S),'served':str(D),'changes':['Intrinsic em-based card wrapping follows actual text size without changing HTML root font size.','Book description scrolls inside the existing modal; existing action footer stays reachable.','Receipt existing heading states that the reservation is saved at the shop workstation.'],'referenceInputs':['inputs/authored-originals.json','inputs/native-offline-source.json'],'syntaxChecks':['app.js','sw.js']},ensure_ascii=False,indent=2))
print('bookshop59 prepared '+stamp,flush=True)
