import {tour} from './browser.mjs';
await tour(async({page})=>{
  const v=await page.evaluate(()=>{
    return ['<text x="5" y="24">  hi  </text>\n<text x="5" y="48">   bye!</text>',
      '<text><tspan x="5" y="24">  hi  </tspan>\n<tspan x="5" y="48">   bye!</tspan></text>',
      '<text><tspan x="5" y="24">  hi  \n</tspan><tspan x="5" y="48">   bye!</tspan></text>',
      '<text><tspan x="5" y="24">  hi  </tspan>\u2028<tspan x="5" y="48">   bye!</tspan></text>',
      '<text><tspan x="5" y="24">  hi  </tspan><tspan x="5" y="48">   bye!</tspan></text>',
      '<text style="display:block" x="5" y="24">  hi  </text>\n<text style="display:block" x="5" y="48">   bye!</text>',
      '<g><text x="5" y="24">  hi  </text></g>\n<g><text x="5" y="48">   bye!</text></g>',
      '<text><tspan x="5" y="24">  hi  </tspan><tspan style="font-size:0">\n</tspan><tspan x="5" y="48">   bye!</tspan></text>'
    ].map((m,i)=>{
      const e=document.createElement('div');
      e.style.cssText='position:fixed;z-index:999;background:white;top:'+(i*90)+'px;left:0';
      e.innerHTML='<svg style="white-space:pre" width="300" height="70" xml:space="preserve" xmlns="http://www.w3.org/2000/svg">'+m+'</svg>';
      document.body.appendChild(e);
      let sel=document.getSelection();sel.selectAllChildren(e.firstChild);
      let out=[i,sel.toString(),e.innerText,e.innerHTML.length,e.firstChild.getBBox().width];
      sel.removeAllRanges();return out;
    })
  });
  console.log(v);
  for(let i=0;i<8;i++){
    await page.mouse.move(3,i*90+17);await page.mouse.down();await page.mouse.move(120,i*90+47,{steps:5});await page.mouse.up();
    console.log(i,JSON.stringify(await page.evaluate(()=>getSelection().toString())))
  }
},[[1440,900]])
