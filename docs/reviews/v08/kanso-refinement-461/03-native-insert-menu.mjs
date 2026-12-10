export default async function(s){
 const p=s.candidatePage;s.page=p;
 await p.setViewportSize({width:1440,height:900});
 await p.getByRole('button',{name:'新增筆記',exact:true}).click();
 const title=p.getByRole('textbox',{name:'筆記標題',exact:true});await title.waitFor();
 await title.fill('山間放映｜雨備與交接 461');await title.press('Tab');
 s.noteUrl=p.url();
 const body=p.getByRole('textbox',{name:'筆記內容',exact:true});await body.click();
 s.intro='這份交接以十二月的山間放映為準。下午四點先確認山路與停車區的實際狀況，再決定入口是否移到室內；觀眾已經抵達時，入口位置就維持到這一輪報到完成。值班人員把現場觀察寫成完整句子，讓下一位能直接接手。';
 await p.keyboard.insertText(s.intro);
 await p.getByRole('button',{name:'插入',exact:true}).click();
 await s.shot('03-native-insert-menu',p);
 const menus=await p.getByRole('menu').allTextContents();
 const geometry=await p.evaluate(()=>({navigation:[...document.querySelectorAll('nav,[role=navigation]')].map(e=>({tag:e.tagName,cls:e.className,text:e.innerText,visible:!!e.getClientRects().length})),toolbar:[...document.querySelectorAll('.block-formatting button,.block-formatting select')].filter(e=>!!e.getClientRects().length).map(e=>({name:e.getAttribute('aria-label'),text:e.innerText,x:e.getBoundingClientRect().x,width:e.getBoundingClientRect().width})),blocks:[...document.querySelectorAll('.bn-block-content')].map(e=>({type:e.dataset.contentType,text:e.innerText}))}));
 await s.record('03-native-insert-menu.json',{noteUrl:s.noteUrl,intro:s.intro,menus,geometry});
 return{noteUrl:s.noteUrl,menus,geometry};
}