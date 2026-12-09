export function enlargeDirectText() {
  const previous=window.__kansoDirectText;
  if(previous) document.adoptedStyleSheets=document.adoptedStyleSheets.filter(x=>x!==previous);
  const selector=el=>{
    if(el.id)return '#'+CSS.escape(el.id);
    if(el===document.body)return 'body';
    const parent=el.parentElement;
    const n=[...parent.children].filter(x=>x.tagName===el.tagName).indexOf(el)+1;
    return selector(parent)+'>'+el.tagName.toLowerCase()+':nth-of-type('+n+')';
  };
  const measured=[...document.querySelectorAll('body *')].filter(el=>
    !el.matches('script,style,svg,svg *') &&
    ([...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())||el.matches('button,input,textarea,select,summary'))
  ).map(el=>({selector:selector(el),font:parseFloat(getComputedStyle(el).fontSize),line:getComputedStyle(el).lineHeight,text:el.textContent?.trim().slice(0,100)}));
  const sheet=new CSSStyleSheet();
  sheet.replaceSync(measured.map(x=>x.selector+'{font-size:'+(x.font*2)+'px!important;}').join('\n'));
  window.__kansoDirectText=sheet;
  document.adoptedStyleSheets=[...document.adoptedStyleSheets,sheet];
  return {method:'Double premeasured font sizes for direct text-bearing elements and controls; root/body/container font sizes remain unchanged; external stylesheet only.',measured};
}
export function restoreDirectText() {
  document.adoptedStyleSheets=document.adoptedStyleSheets.filter(x=>x!==window.__kansoDirectText);
  delete window.__kansoDirectText;
}
