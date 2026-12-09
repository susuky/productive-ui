export async function run() {
 const page=after.page;
 await page.getByRole('button',{name:'kanso 筆記總覽',exact:true}).click();
 await page.getByRole('textbox',{name:'搜尋全部知識',exact:true}).fill('現場值班｜入口觀察與回覆整理（403-A）');
 await page.getByRole('button',{name:/^現場值班｜入口觀察與回覆整理（403-A）/}).click();
 globalThis.original409EditorText=await page.getByRole('textbox',{name:'筆記內容',exact:true}).innerText();
 save('16-original-complete-editor-text.txt',original409EditorText);
 const text=await import(path.join(root,'docs/reviews/v08/skill-refinement-405/candidate/skills/productive-ui/scripts/text-enlargement.mjs'));
 const measure=async()=>page.locator('.kind-document .block-formatting').evaluateAll(xs=>xs.filter(x=>x.getBoundingClientRect().height>0).map(el=>({
  viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,documentWidth:document.documentElement.scrollWidth},
  rect:el.getBoundingClientRect().toJSON(),
  controls:[...el.querySelectorAll(':scope > button,.paragraph-style-control > select,.formatting-more-trigger')].filter(x=>x.getBoundingClientRect().height>0).map(x=>({name:x.getAttribute('aria-label'),rect:x.getBoundingClientRect().toJSON(),font:getComputedStyle(x).fontSize,disabled:x.disabled})),
  paragraphs:[...document.querySelectorAll('.paragraph-style-control option')].map(x=>({text:x.textContent,font:getComputedStyle(x).fontSize}))
 })));
 const records=[];
 for(const width of [320,390])for(const mode of ['normal','direct-text-200']) {
  await page.evaluate(text.restoreText);
  await page.setViewportSize({width,height:width===320?740:844});
  await page.getByRole('textbox',{name:'筆記內容',exact:true}).tap();
  const record={width,mode};
  if(mode==='direct-text-200')record.enlargement=await page.evaluate(text.enlargeText,{factor:2,directText:true});
  record.toolbar=await measure();
  await snap(page,'07-'+width+'-'+mode+'-toolbar');
  const select=page.getByRole('combobox',{name:'段落樣式',exact:true});
  record.selectBefore=await select.inputValue();
  await select.click();
  if(width===320) {
   const output=path.join(E,'screens','08-'+mode+'-native-paragraph-menu.jpg');
   sh('python3',['-c','from PIL import ImageGrab; ImageGrab.grab(xdisplay=":409").save('+JSON.stringify(output)+', quality=86)']);
  }
  await page.keyboard.press('Escape');
  record.selectAfter=await select.inputValue();
  const more=page.getByRole('button',{name:'更多格式',exact:true});
  await more.click();
  record.menu=await page.locator('.formatting-extra').evaluateAll(xs=>xs.filter(x=>x.getBoundingClientRect().height>0).map(x=>({
   rect:x.getBoundingClientRect().toJSON(),scrollHeight:x.scrollHeight,clientHeight:x.clientHeight,
   buttons:[...x.querySelectorAll('button')].map(b=>({name:b.getAttribute('aria-label'),text:b.textContent,rect:b.getBoundingClientRect().toJSON()}))
  })));
  await snap(page,'09-'+width+'-'+mode+'-format-menu');
  await page.keyboard.press('Escape');
  record.menuClosed=!(await page.getByRole('button',{name:'斜體',exact:true}).isVisible());
  record.focus=await page.evaluate(()=>({tag:document.activeElement?.tagName,label:document.activeElement?.getAttribute('aria-label')}));
  await select.focus(); await page.keyboard.press('Tab');
  record.tabAfterSelect=await page.evaluate(()=>document.activeElement?.getAttribute('aria-label'));
  record.fullTextEqual=(await page.getByRole('textbox',{name:'筆記內容',exact:true}).innerText())===original409EditorText;
  records.push(record);save('17-toolbar-normal-direct-text.json',records);
  if(!record.menuClosed || !record.fullTextEqual)throw new Error('Observed toolbar or unchanged text failure; record retained');
 }
 await page.evaluate(text.restoreText);
 return records.map(({enlargement,...record})=>({...record,enlargement:enlargement?{complete:enlargement.complete,fontMismatchCount:enlargement.fontMismatchCount,numericLineHeightMismatchCount:enlargement.numericLineHeightMismatchCount,rootFontSize:enlargement.rootFontSize,bodyFontSize:enlargement.bodyFontSize}:null}));
}
