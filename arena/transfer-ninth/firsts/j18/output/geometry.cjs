require('./check.cjs')(async({page,paste,button,act})=>{
 await paste('┌───┬──────┐\n│ 字 │中文  α │\n│🚲  │     │\n└───┴──────┘');
 await act(button('export-button'));await act(button('svg-button'));
 await page.evaluate(()=>document.fonts.ready);
 const measurements=await page.evaluate(()=>{
  const all=[...document.querySelectorAll('svg text')];
  const measure=(label)=>[label,all.map(row=>[row.textContent,Array.from({length:row.getNumberOfChars()},(_,i)=>Math.round(row.getStartPositionOfChar(i).x*100)/100)])];
  const results=[measure('original')];
  all.forEach(row=>{
    row.removeAttribute('textLength');
    let offset=16;
    row.setAttribute('x',Array.from(row.textContent,ch=>{const x=offset;offset+=ch.length*9;return x}).join(' '));
  });
  results.push(measure('x'));
  all.forEach(row=>{
    row.setAttribute('x',16);const content=row.textContent;row.textContent='';let x=16;
    for(const segment of content.split(/([^\x20-\x7e\u2500-\u25ff]+)/u)){
     if(segment){
     const t=document.createElementNS('http://www.w3.org/2000/svg','tspan');t.textContent=segment;t.setAttribute('x',x);t.setAttribute('textLength',segment.length*9);t.setAttribute('lengthAdjust','spacingAndGlyphs');row.appendChild(t);x+=segment.length*9;
     }
    }
  });
  results.push(measure('tspan'));
  return results;
 });
 console.log(JSON.stringify(measurements));
},'geometry',[[1440,900]]);
