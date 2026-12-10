export async function inspectStudies(){
 globalThis.siteBrowser434=await chromium.launch({channel:'chrome',headless:true});
 const report={observedAt:new Date().toISOString(),browser:siteBrowser434.version(),pages:[]};
 for(const [width,height] of [[1440,1000],[390,844],[320,640]]){
  for(const slug of ['training-atlas','kanso']){
   const context=await siteBrowser434.newContext({javaScriptEnabled:false,viewport:{width,height}});
   const page=await context.newPage();const failed=[];page.on('response',response=>{if(response.status()>=400)failed.push({url:response.url(),status:response.status()});});
   const response=await page.goto('http://127.0.0.1:29600/cases/'+slug+'/',{waitUntil:'networkidle'});
   await page.locator('.study-hero img').evaluate(image=>image.decode());await page.evaluate(()=>document.fonts.ready);
   const data=await page.evaluate(()=>{
    const schema=JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);
    const anchors=[...document.querySelectorAll('a[href]')].map(a=>a.href);
    const image=document.querySelector('.study-hero img'),header=document.querySelector('header');
    const headerLinks=[...header.querySelectorAll('a')].map(a=>({text:a.innerText,rect:{x:a.getBoundingClientRect().x,y:a.getBoundingClientRect().y,width:a.getBoundingClientRect().width,height:a.getBoundingClientRect().height}}));
    return {title:document.title,canonical:document.querySelector('link[rel="canonical"]').href,description:document.querySelector('meta[name="description"]').content,robots:document.querySelector('meta[name="robots"]').content,mainText:document.querySelector('main').innerText,documentWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth,headerLinks,hero:{currentSrc:image.currentSrc,naturalWidth:image.naturalWidth,naturalHeight:image.naturalHeight,renderedWidth:image.getBoundingClientRect().width,renderedHeight:image.getBoundingClientRect().height},schema,allCitationsVisible:schema.citation.every(url=>anchors.includes(url)),comparison:[...document.querySelectorAll('.study-action')].find(a=>getComputedStyle(a).display!=='none').href};
   });
   const screenshot=path.join(E,'study-'+slug+'-'+width+'-final.png');await page.screenshot({path:screenshot,fullPage:width===1440});
   await page.keyboard.press('Tab');const firstFocus=await page.evaluate(()=>({tag:document.activeElement.tagName,text:document.activeElement.innerText,outline:getComputedStyle(document.activeElement).outlineStyle}));
   const record={slug,width,height,status:response.status(),...data,firstFocus,failed,screenshot:path.relative(root,screenshot)};report.pages.push(record);
   await context.close();
  }
 }
 save('11-final-static-studies-browser.json',report);
 return report.pages.map(({mainText,schema,headerLinks,...record})=>({...record,textCharacters:mainText.length,citations:schema.citation.length,headerLinks}));
}
