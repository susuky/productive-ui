import {run,shot} from './run.mjs';
import {readFile,writeFile} from 'node:fs/promises';
const md=(await readFile('input/announcement.md','utf8')).split('\n');
const rewrite=md.slice();rewrite[2]='Saturday, 18:00';rewrite[6]=rewrite[6].replace('west','north');
const side=(lines,sign)=>lines.map((line,i)=>'<div class="'+(md[i]===rewrite[i]?'':(sign==='+'?'add':'del'))+'">'+(md[i]===rewrite[i]?'':sign)+line+'</div>').join('');
const unified=md.map((line,i)=>md[i]===rewrite[i]?'<div><span>'+ (i+1)+'</span> '+line+'</div>':'<div class="del"><span>'+(i+1)+'</span>−'+line+'</div><div class="add"><span>'+(i+1)+'</span>+'+rewrite[i]+'</div>').join('');
const skin='<!DOCTYPE html><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"><style>body{font:13px/1.55 monospace;margin:0;color:#1e2024}main{display:flex;gap:1px}section{flex:1;min-width:0}header{padding:11px 13px;background:#1d1e20;color:white;font:bold 16px/1.7 sans-serif}aside{display:flex;align-items:center;gap:6px;padding:7px 10px;background:#f1f2f4;font:bold 13px/1.4 sans-serif;margin-bottom:10px}button{background:#1854b6;padding:8px 10px;border-radius:5px;border:none;color:white;margin-left:auto;font-weight:700}div{padding:1px 4px;min-height:20px;white-space:pre-wrap;overflow-wrap:anywhere}.unified div{padding-left:41px;text-indent:-1ch}span{display:inline-block;width:20px;text-align:right;margin-left:-34px;margin-right:14px;color:#56606c}.del{background:#ffdfdb;color:#91271d}.add{background:#d9f7e5;color:#046344}</style>';
await run(async open=>{
  for(const n of ['side','unified']){
    let html=skin+'<header>‹ Versions &nbsp;&nbsp; #1 Approved</header><aside>−2 removed &nbsp; +2 added <button>Restore</button></aside>';
    html+=n==='side'?'<main><section><b>Approved</b>'+side(md,'−')+'</section><section><b>Draft</b>'+side(rewrite,'+')+'</section></main>':'<main class="unified"><section>'+unified+'</section></main>';
    await writeFile('output/'+n+'.html',html);
    const p=await open('output/'+n+'.html',320,460,true);await shot(p,n);
  }
})
