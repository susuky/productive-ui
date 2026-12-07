(() => {
 document.getElementById('review-double-text')?.remove();
 document.querySelectorAll('[data-review-text]').forEach(e => e.removeAttribute('data-review-text'));
 const rows = [...document.querySelectorAll('body,body *')].map((e,i) => {
  const s=getComputedStyle(e); e.setAttribute('data-review-text',String(i));
  return {i,tag:e.tagName,id:e.id,font:s.fontSize,line:s.lineHeight};
 });
 const style=document.createElement('style'); style.id='review-double-text';
 style.textContent=rows.map(r => `html [data-review-text="${r.i}"]:not(#review-text-a):not(#review-text-b){font-size:${parseFloat(r.font)*2}px!important;${Number.isFinite(parseFloat(r.line))?`line-height:${parseFloat(r.line)*2}px!important;`:''}}`).join('\n');
 document.head.append(style);
 const actual=[...document.querySelectorAll('[data-review-text]')].map(e => ({i:Number(e.dataset.reviewText),font:getComputedStyle(e).fontSize,line:getComputedStyle(e).lineHeight}));
 return {rootFont:getComputedStyle(document.documentElement).fontSize,deviceScale:devicePixelRatio,rows,actual};
})()
