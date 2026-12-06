() => {
 const visible=e=>{let s=getComputedStyle(e),r=e.getBoundingClientRect();return s.visibility!=='hidden'&&s.display!=='none'&&r.width>0&&r.height>0};
 const controls=[...document.querySelectorAll('button,input,textarea,select,summary,[role=combobox],[role=option]')].filter(visible).map(e=>{let r=e.getBoundingClientRect(),s=getComputedStyle(e);return {name:e.getAttribute('aria-label')||e.innerText||e.getAttribute('placeholder')||e.title,tag:e.tagName,rect:{x:r.x,y:r.y,w:r.width,h:r.height},font:s.fontSize,line:s.lineHeight,offscreen:r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight};});
 const text=document.querySelector('[aria-label="筆記內容"]');
 return {viewport:[innerWidth,innerHeight],rootWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,editor:text?{chars:text.innerText.length,rect:text.getBoundingClientRect().toJSON()}:null,controls};
}