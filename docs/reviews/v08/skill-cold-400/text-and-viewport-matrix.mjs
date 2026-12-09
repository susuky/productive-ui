export async function matrix({page,fs,path,ev,shot,enlargeTools,directText}) {
  const summaries=[];
  for (const [mode,size] of ['normal','direct-fixed-root16','root-inclusive'].flatMap(mode=>[
    [mode,{width:1440,height:900}],[mode,{width:390,height:844}],[mode,{width:320,height:640}],[mode,{width:390,height:400}]
  ])) {
    await page.evaluate(directText.restoreDirectText);
    await page.evaluate(enlargeTools.restoreText);
    await page.setViewportSize(size);
    await page.getByRole('textbox',{name:'筆記標題',exact:true}).scrollIntoViewIfNeeded();
    await page.evaluate(async()=>{await document.fonts.ready;await new Promise(requestAnimationFrame);});
    let enlargement=null;
    if(mode==='direct-fixed-root16')enlargement=await page.evaluate(directText.enlargeDirectText);
    if(mode==='root-inclusive')enlargement=await page.evaluate(enlargeTools.enlargeText,2);
    await page.evaluate(()=>new Promise(requestAnimationFrame));
    const metrics=await page.evaluate(()=>{
      const p=document.querySelector('.tiptap p'),t=document.querySelector('[aria-label="筆記標題"]');
      const e=document.querySelector('[role="textbox"][aria-label="筆記內容"]');
      const scrolling=[];for(let n=e;n;n=n.parentElement){const s=getComputedStyle(n);if(/auto|scroll/.test(s.overflowY))scrolling.push({class:n.className,height:n.clientHeight,scrollHeight:n.scrollHeight});}
      return {root:getComputedStyle(document.documentElement).fontSize,body:getComputedStyle(document.body).fontSize,paragraph:p?getComputedStyle(p).fontSize:null,title:t?getComputedStyle(t).fontSize:null,docWidth:document.documentElement.scrollWidth,innerWidth,innerHeight,scrolling};
    });
    const name='matrix-'+mode+'-'+size.width+'x'+size.height;
    await shot(name);
    let continuation=null;
    if(size.height===400) {
      await page.mouse.move(210,280);
      await page.mouse.wheel(0,700);
      await page.evaluate(()=>new Promise(requestAnimationFrame));
      await shot(name+'-continued');
      continuation=await page.evaluate(()=>({textAtCenter:document.elementFromPoint(200,220)?.textContent?.slice(0,200),editorVisible:[...document.querySelectorAll('.tiptap p')].filter(e=>{const r=e.getBoundingClientRect();return r.top<innerHeight&&r.bottom>60;}).map(e=>e.textContent).slice(0,2)}));
    }
    fs.writeFileSync(path.join(ev,name+'.json'),JSON.stringify({mode,size,enlargement,metrics,continuation},null,2));
    summaries.push({mode,size,metrics,continuation});
  }
  await page.evaluate(directText.restoreDirectText);
  await page.evaluate(enlargeTools.restoreText);
  await page.setViewportSize({width:1440,height:900});
  fs.writeFileSync(path.join(ev,'text-and-viewport-matrix.json'),JSON.stringify(summaries,null,2));
  return summaries;
}
