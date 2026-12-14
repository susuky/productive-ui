const {run,viewports}=require('./browser.cjs');
run('selection',async p=>{
  const {page,log}=p;
  log("selection in SVG",await page.evaluate(async ()=>{
    const ns='http://www.w3.org/2000/svg', host=document.createElementNS(ns,'svg');
    document.body.append(host);
    const a="AA   ",b="BB  CC";
    const chunks=[
      '<text x="20" y="20">'+a+'</text><text x="20" y="40">'+b+'</text>',
      '<text x="20" y="20">'+a+'</text>\n<text x="20" y="40">'+b+'</text>',
      '<text x="20" y="20">'+a+'\n</text><text x="20" y="40">'+b+'</text>',
      '<text x="20" y="20" style="display:block">'+a+'</text><text x="20" y="40" style="display:block">'+b+'</text>',
      '<text><tspan x="20" y="20">'+a+'</tspan>\n<tspan x="20" y="40">'+b+'</tspan></text>',
      '<text><tspan x="20" y="20">'+a+'</tspan>\u2028<tspan x="20" y="40">'+b+'</tspan></text>',
      '<text><tspan x="20" y="20">'+a+'</tspan>\u2029<tspan x="20" y="40">'+b+'</tspan></text>',
      '<text><tspan x="20" y="20">'+a+'</tspan>\r<tspan x="20" y="40">'+b+'</tspan></text>',
      '<text x="20" y="20">'+a+'\n'+b+'</text>',
      '<text x="20" y="20">'+a+'<tspan style="display:block">\n</tspan><tspan x="20" y="40">'+b+'</tspan></text>',
    ];
    const out={};
    for(const css of ['pre','pre-wrap','break-spaces','normal']) {
      host.style.whiteSpace=css; out[css]=[];
      for(const chunk of chunks) {
        host.innerHTML=chunk;
        const range=document.createRange();range.selectNodeContents(host);
        const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
        out[css].push(sel.toString());
        sel.removeAllRanges();
      }
    }
    return out;
  }));
},[viewports[0]]);
