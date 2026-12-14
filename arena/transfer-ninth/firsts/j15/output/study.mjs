import {api,sizes,serve,paste,shot,ready} from './run.mjs';
await serve(async open=>{
 const p=await open(sizes[1]);
 await paste(p,api);await p.getByTestId('export-button').tap();await ready(p);
 console.log(await p.evaluate(()=>{
  const c=document.createElement('canvas').getContext('2d');
  c.font='20px "Source Code Pro"';
  return [window.__asciiflow__.getCellSize(),...['M','│','─','►','└','中'].map(k=>{const {width,actualBoundingBoxLeft:x,actualBoundingBoxRight:r,actualBoundingBoxAscent:a,actualBoundingBoxDescent:b}=c.measureText(k);return {k,width,x,r,a,b}})]
 }));
 await p.addStyleTag({content:`
  .bar{display:flex;align-items:center;justify-content:space-between;height:39px;color:#314a6c; font-size:14px;}
  .file{max-width:100%;background:#fff;white-space:pre;line-height:1.25;color:#2e3440;flex:0 0 auto;}
  .space{display:grid;place-items:center;height:238px;background:#d8dee9;overflow:hidden;}
  .go {background:#315d7d; color:white;padding:7px 9px;} 
  .config{color:#0d696b;border-bottom:1px solid #b0b8c8;}
 `});
 for (const [i,contents] of [
  '<div class="bar config">extended ▼ &nbsp; # hash ▼</div><div class="bar"><b>SVG preview</b> [text] [copy text]</div><div class="space"><div class="file" style="font-size:15px;padding:9px"></div></div><div class="bar">220×244 px <b class="go">↓ download SVG</b></div>',
  '<div class="bar config">extended ▼ &nbsp; # hash ▼</div><div class="bar">[copy to clipboard] [preview]</div><div class="bar"><b>SVG preview</b> [fit] [100%]</div><div class="space" style="display:block;overflow:auto;background:#fff;height:202px"><div class="file" style="font-size:18px;padding:10px"></div></div><div class="bar">220×244 px <b class="go">↓ download SVG</b></div>'
 ].entries()) {
  await p.getByTestId('export-dialog').evaluate((el,contents)=>{
    el.outerHTML='<div id="study" data-testid="export-dialog">'+contents+'</div>';
    document.querySelector('.file').textContent=window.__asciiflow__.getCommittedText().split('\n').map(l=>'# '+l).join('\n');
  },contents);
  await shot(p,'study-'+i);
 }
});
