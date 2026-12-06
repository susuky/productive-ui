() => {
 const root=document.documentElement, rs=getComputedStyle(root);
 const rootBefore={font:rs.fontSize,line:rs.lineHeight,zoom:rs.zoom};
 if(window.__manri69Styles) for(const [e,f,fp,l,lp] of window.__manri69Styles) if(e.isConnected){
   f?e.style.setProperty('font-size',f,fp):e.style.removeProperty('font-size');
   l?e.style.setProperty('line-height',l,lp):e.style.removeProperty('line-height');
 }
 const els=[...document.querySelectorAll('body,body *')].filter(e=>e instanceof HTMLElement);
 window.__manri69Styles=els.map(e=>[e,e.style.getPropertyValue('font-size'),e.style.getPropertyPriority('font-size'),e.style.getPropertyValue('line-height'),e.style.getPropertyPriority('line-height')]);
 const values=els.map((e,i)=>{const s=getComputedStyle(e);return{e,index:i,selector:e.id?'#'+e.id:e.tagName,beforeFont:parseFloat(s.fontSize),beforeLine:s.lineHeight,beforeAppearance:s.appearance}});
 for(const v of values){v.e.style.setProperty('font-size',v.beforeFont*2+'px','important');if(v.beforeLine!=='normal')v.e.style.setProperty('line-height',parseFloat(v.beforeLine)*2+'px')}
 const elements=values.map(({e,...v})=>({...v,afterFont:parseFloat(getComputedStyle(e).fontSize),afterLine:getComputedStyle(e).lineHeight,afterAppearance:getComputedStyle(e).appearance}));
 const after=getComputedStyle(root);
 return {method:'Every computed body descendant font doubled in pixels; every numeric line height doubled; normal and native appearance retained; HTML root unchanged.',rootBefore,rootAfter:{font:after.fontSize,line:after.lineHeight,zoom:after.zoom},elements,fontFailures:elements.filter(v=>Math.abs(v.afterFont-v.beforeFont*2)>.05),lineFailures:elements.filter(v=>v.beforeLine!=='normal'&&Math.abs(parseFloat(v.afterLine)-parseFloat(v.beforeLine)*2)>.05),appearanceFailures:elements.filter(v=>v.beforeAppearance!==v.afterAppearance),pageWidth:root.scrollWidth,viewportWidth:innerWidth};
}