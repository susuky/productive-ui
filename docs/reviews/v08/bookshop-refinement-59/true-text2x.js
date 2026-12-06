(() => {
  let saved=[];
  const pathOf=el=>{
    if(el.id)return '#'+el.id;
    const parts=[];
    for(let n=el;n&&n!==document.documentElement;n=n.parentElement){
      const siblings=n.parentElement?[...n.parentElement.children].filter(x=>x.tagName===n.tagName):[n];
      parts.unshift(n.tagName.toLowerCase()+':nth-of-type('+(siblings.indexOf(n)+1)+')');
    }
    return 'html > '+parts.join(' > ');
  };
  window.restoreActualText=()=>{
    for(const x of saved){
      if(x.font)x.el.style.setProperty('font-size',x.font,x.fontPriority);else x.el.style.removeProperty('font-size');
      if(x.line)x.el.style.setProperty('line-height',x.line,x.linePriority);else x.el.style.removeProperty('line-height');
    }
    saved=[];
  };
  window.enlargeActualText=(factor=2)=>{
    window.restoreActualText();
    const rootBefore=getComputedStyle(document.documentElement).fontSize;
    const nodes=[...document.querySelectorAll('*')].filter(el=>el instanceof HTMLElement&&el!==document.documentElement);
    const snapshot=nodes.map(el=>{
      const cs=getComputedStyle(el);
      return {el,selector:pathOf(el),fontPx:parseFloat(cs.fontSize),linePx:parseFloat(cs.lineHeight),lineComputed:cs.lineHeight,
        font:el.style.getPropertyValue('font-size'),fontPriority:el.style.getPropertyPriority('font-size'),
        line:el.style.getPropertyValue('line-height'),linePriority:el.style.getPropertyPriority('line-height')};
    });
    saved=snapshot;
    for(const x of snapshot){
      if(Number.isFinite(x.fontPx))x.el.style.setProperty('font-size',(x.fontPx*factor)+'px','important');
      if(Number.isFinite(x.linePx))x.el.style.setProperty('line-height',(x.linePx*factor)+'px','important');
    }
    return {factor,method:'Snapshot each non-root HTMLElement font size and line height, set both to twice their original pixels; leave HTML unchanged.',
      rootBefore,rootAfter:getComputedStyle(document.documentElement).fontSize,
      viewport:{width:innerWidth,height:innerHeight},
      elements:snapshot.map(x=>({selector:x.selector,text:x.el.children.length?'':(x.el.textContent||'').trim(),
        originalFontPx:x.fontPx,requestedFontPx:x.fontPx*factor,actualFontPx:parseFloat(getComputedStyle(x.el).fontSize),
        originalLineHeight:x.lineComputed,requestedLineHeight:Number.isFinite(x.linePx)?x.linePx*factor:null,
        actualLineHeight:getComputedStyle(x.el).lineHeight}))};
  };
})();
