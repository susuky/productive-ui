import {tour,sample} from './browser.mjs';
await tour(async ({page,test,click,paste,shot})=>{
  await paste(sample); await click(test('export-button'));
  const dims=await page.evaluate(()=>{
    const ctx=document.createElement('canvas').getContext('2d');ctx.font='1000px "Source Code Pro",monospace';
    return Array.from('M┌─│└►→←').map(ch=>{let m=ctx.measureText(ch);return [ch,m.width,m.actualBoundingBoxAscent,m.actualBoundingBoxDescent,m.actualBoundingBoxLeft,m.actualBoundingBoxRight]})
  });
  console.log(dims);
  const chart=sample.split('\n').map((row,i)=>'<tspan x="12" y="'+(28+25*i)+'">'+row+'</tspan>').join('\n');
  const svg='<svg width="264" height="294" viewBox="0 0 264 294" xmlns="http://www.w3.org/2000/svg" style="background:white;border:1px solid #b0b8c8"><text font-size="20" xml:space="preserve" fill="#2e3440" style="white-space:pre">'+chart+'</text></svg>';
  const top='<div style="display:flex;align-items:center;gap:8px;justify-content:space-between;height:35px"><span>chars: <b style="color:#1d696c">extended ▾</b></span><span>wrap: <b style="color:#814475">none ▾</b></span></div>';
  const stage='<section style="height:254px;display:grid;place-items:center;background-color:#dfe4ed;background-image:radial-gradient(#b0b8c8 0.75px,transparent 0.9px);background-size:10px 10px">'+svg.replace('background:white','height:93%;width:auto;max-width:95%;background:white')+'</section>';
  const download='<b style="background:#37658d;color:white;padding:8px">↓ download SVG</b>';
  const draw=async(html)=>page.getByTestId('export-dialog').evaluate((e,html)=>{e.innerHTML=html},html);
  await draw('<div style="display:flex;align-items:center;gap:9px"><span style="background:#d8dee9;padding:7px">text</span><b style="color:#255581;border-bottom:2px solid;padding:6px">SVG</b><span style="margin-left:auto">'+download+'</span></div>'+top+stage+'<div style="display:flex;justify-content:space-between;padding-top:7px"><b>default.svg</b> 264 × 294 px</div>');
  await shot('frame-a');
  await draw(top+'<div style="display:flex;gap:12px;height:36px;align-items:center;justify-content:space-between"><span style="color:#456f1c">[copy text]</span><span style="color:#435c87">[preview]</span><b style="color:#305a8e">[SVG ▴]</b></div>'+stage.replace('height:254px','height:228px')+'<div style="display:flex;align-items:center;justify-content:space-between;padding-top:8px"><span>264 × 294 px</span>'+download+'</div>');
  await shot('frame-b');
},[[320,480]],'input/inputs/asciiflow-original-site');
