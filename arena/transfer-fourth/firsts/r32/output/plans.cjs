const fs=require('node:fs')
for (const file of ['floor','zones']){
 let svg=fs.readFileSync('input/app/'+file+'.svg','utf8')
 const zone=file==='zones'
 svg=svg.replace(/<rect width="900" height="600" fill="#[a-f0-9]+"\/>/,'')
 .replaceAll('#fffdf7','#fffefa').replaceAll('#fdfbf7','#fffefa')
 .replace('#596264','#38555b').replaceAll('#eeece5','#eaf0ef')
 .replace('#d7e4de','#d4ebe4').replace('#6e8e81','#70a398')
 .replace('#34434a','#284c4e').replace('#a5b9cc','#c6d8ef').replace('#b8d5db','#c3e6e7')
 .replace(/font-family="sans-serif"/g,'font-family="Noto Sans CJK TC, sans-serif" font-weight="600"')
 .replace('font-size="24"','font-size="25"')
 const extras='<g stroke="#6b9998" stroke-width="3.5" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="M16 297h36m-11-11 11 11-11 11M884 297h-36m11 11-11-11 11-11"/></g>'
 if(zone){
 svg=svg.replace('<rect x="80"', '<path d="M60 260V340M840 260V340" stroke="#eaf0ef" stroke-width="12"/><rect x="80"')
 .replace('</svg>','<g fill="#264748" font-family="Noto Sans CJK TC,sans-serif" font-weight="600" font-size="24" text-anchor="middle"><text x="116" y="305">西入口</text><text x="784" y="305">東入口</text></g>'+extras+'</svg>')
 }else{
 svg=svg.replace('<g font-family','<path d="M340 35H560" stroke="#48668e" stroke-width="7"/><path d="M620 515H760" stroke="#589d9f" stroke-width="6"/><path d="M174 297H726" stroke="#b1c8c2" stroke-width="2" stroke-dasharray="7 10"/><path stroke-width="5" stroke="#73a397" d="M170 125h120m40 0h120m40 0h120m40 0h110M170 415h120m40 0h120m40 0h120m40 0h110"/>'+extras+'<g font-family')
 }
 fs.writeFileSync('site/'+file+'.svg',svg)
}
