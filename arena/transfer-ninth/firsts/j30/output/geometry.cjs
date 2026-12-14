const fs=require('node:fs');
require('./browser.cjs')(async({p,width,log,context})=>{
  if(width!==1440)return;
  const url=new URL('saved.svg',p.url()).href;
  await p.route(url,r=>r.fulfill({contentType:'image/svg+xml',body:fs.readFileSync('output/current-1440.svg')}));
  await p.goto(url);
  for(const mode of ['before','pre','no-length','xml']) {
    const metrics=await p.evaluate(async mode=>{
      await document.fonts.ready;
      const rows=Array.from(document.querySelectorAll('text'));
      for(const t of rows) {
        if(mode==='pre') t.style.whiteSpace='pre';
        if(mode==='no-length'){t.removeAttribute('textLength'); t.removeAttribute('lengthAdjust')}
        if(mode==='xml')t.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');
      }
      return [rows[0],rows[1],rows[2],rows[8]].map(t=>{
        const n=t.getNumberOfChars();
        return [getComputedStyle(t).whiteSpace,n,t.textContent.length,t.getComputedTextLength(),t.getStartPositionOfChar(0).x,t.getStartPositionOfChar(n-1).x];
      });
    },mode);
    log(mode,metrics);
  }
})
