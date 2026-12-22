/* Fixed physical dimensions are in millimetres. Preview and print share this layout. */
(function () {
  'use strict';
  const types = {
    a4: {name:'A4', w:210, h:297, cols:3, rows:8, lw:64, lh:33, gx:2, gy:2},
    letter: {name:'US Letter', w:215.9, h:279.4, cols:2, rows:5, lw:94, lh:46, gx:4, gy:4}
  };
  const aliases = new Map([['name','name'],['item','name'],['item name','name'],['品名','name'],['名稱','name'],['code','code'],['sku','code'],['item code','code'],['代碼','code'],['編號','code'],['qty','qty'],['quantity','qty'],['copies','qty'],['數量','qty']]);
  const esc = s => String(s).replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[x]);
  const segmenter = typeof Intl!=='undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined,{granularity:'grapheme'}) : null;
  const glyphs = s => segmenter ? Array.from(segmenter.segment(s), x=>x.segment) : Array.from(s);
  function delimiter(lines) {
    for (const line of lines) {
      let quoted=false;
      for (let i=0;i<line.length;i++) {
        if (line[i]==='"') { if (quoted && line[i+1]==='"') i++; else quoted=!quoted; }
        else if (line[i]==='\t' && !quoted) return '\t';
      }
    }
    return ',';
  }
  function split(line, delim) {
    const out=[]; let val='',mode='start';
    for (let i=0;i<line.length;i++) {
      const c=line[i];
      if (mode==='quote') {
        if (c!=='"') val+=c;
        else if (line[i+1]==='"') {val+='"';i++;}
        else mode='end';
      } else if (c===delim) {out.push(val.trim());val='';mode='start';}
      else if (c==='"' && mode==='start' && !val.trim()) {val='';mode='quote';}
      else if (mode==='end' && !c.trim()) continue;
      else if (c==='"' || mode==='end') throw Error('Check the quotes. Put fields containing commas in double quotes.');
      else {val+=c;if(c.trim()) mode='bare';}
    }
    if(mode==='quote') throw Error('Close the double quote on this line.');
    out.push(val.trim()); return out;
  }
  function parse(text) {
    const rows=[], labels=[], issues=[];
    const lines=String(text).replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split('\n');
    const sep=delimiter(lines);let layout=['name','code','qty'],first=true;
    lines.forEach((line,i)=>{
      if(!line.trim())return;
      let fields;
      try {fields=split(line,sep);} catch(e) {issues.push({row:i+1,reason:e.message});first=false;return;}
      const heads=fields.map(v=>aliases.get(v.toLowerCase()));
      if(first && fields.length>1 && heads.includes('name') && heads.every(Boolean)){
        first=false;
        if(new Set(heads).size!==heads.length) issues.push({row:i+1,reason:'Each header may appear only once.'});
        else layout=heads;
        return;
      }
      first=false;
      const values=Object.fromEntries(layout.map((k,n)=>[k,fields[n]||'']));
      const name=values.name||'',code=values.code||'',q=values.qty||'1';
      let message;
      if(fields.length>layout.length)message='Too many columns. Use Name, Code, Qty; quote names that contain a comma.';
      else if(!name)message='Add an item name.';
      else if(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(name+code))message='Remove non-printing characters.';
      else if(glyphs(name).length>72 || glyphs(code).length>32)message='Use up to 72 characters for a name and 32 for a code.';
      else if(!/^[0-9]+$/.test(q)||!(Number(q)>=1&&Number(q)<=1000))message='Quantity must be a whole number from 1 to 1000.';
      else if(labels.length+Number(q)>1000)message='This batch exceeds 1000 labels. Split the inventory into two files.';
      if(message){issues.push({row:i+1,reason:message});return;}
      const item={name,code,qty:Number(q),row:i+1};rows.push(item);
      for(let n=0;n<item.qty;n++) labels.push(item);
    });
    return {rows,labels,issues};
  }
  function paginate(labels,t,start) {
    const capacity=t.cols*t.rows, slots=Array(start-1).fill(null).concat(labels), pages=[];
    if(!labels.length)return pages;
    for(let i=0;i<slots.length;i+=capacity)pages.push(slots.slice(i,i+capacity));
    return pages;
  }
  function wrap(s,max,measure) {
    const lines=[];let line='';
    for(const word of s.split(/\s+/)){
      if(line && measure(line+' '+word)<=max){line+=' '+word;continue;}
      if(line){lines.push(line);line='';}
      for(const g of glyphs(word)){
        if(line && measure(line+g)>max){lines.push(line);line='';}
        line+=g;
      }
    }
    if(line)lines.push(line);
    return lines;
  }
  const num=v=>Number(v.toFixed(3));
  function svg(t,slots,page,pages,preview,measure) {
    const left=(t.w-t.cols*t.lw-(t.cols-1)*t.gx)/2,top=(t.h-t.rows*t.lh-(t.rows-1)*t.gy)/2;
    const out=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+t.w+' '+t.h+'" width="'+t.w+'mm" height="'+t.h+'mm" role="img" aria-label="Sheet '+(page+1)+' of '+pages+'"><title>Sheet '+(page+1)+' of '+pages+'</title>'];
    out.push('<rect width="'+t.w+'" height="'+t.h+'" fill="#fff"/>');
    for(let i=0;i<t.cols*t.rows;i++){
      const item=slots[i],x=num(left+(i%t.cols)*(t.lw+t.gx)),y=num(top+Math.floor(i/t.cols)*(t.lh+t.gy));
      if(!item&&!preview)continue;
      out.push('<g transform="translate('+x+' '+y+')"'+(item?' data-slot="'+(i+1)+'"':'')+'>');
      out.push('<rect x=".12" y=".12" width="'+(t.lw-.24)+'" height="'+(t.lh-.24)+'" rx=".35" fill="none" stroke="'+(item?'#89918b':'#d4d7d0')+'" stroke-width=".22" stroke-dasharray=".7 .7"/>');
      if(item){
        const inset=4.1,usable=t.lw-2*inset;let size=5.7,lines=[];
        const nameWidth=(str)=>measure(str,size,'bold','Arial,sans-serif');
        do {
          lines=wrap(item.name,usable,nameWidth);
          if(lines.length*size*1.12 <= t.lh-(item.code?14:7) || size<=2.5)break;
          size=num(size-.2);
        } while(true);
        if(item.code){
          const codeSize=3.1,codeWidth=usable-3;
          const measured=measure(item.code,codeSize,'normal','monospace');
          out.push('<path d="M'+inset+' 5.7h1.5" stroke="#273e33" stroke-width=".8"/>');
          out.push('<text x="'+(inset+2.7)+'" y="6.9" font-family="monospace" font-size="'+codeSize+'" fill="#374b41"'+(measured>codeWidth?' textLength="'+codeWidth+'" lengthAdjust="spacingAndGlyphs"':'')+'>'+esc(item.code)+'</text>');
          out.push('<path d="M'+inset+' 9.3h'+usable+'" stroke="#aeb8ae" stroke-width=".22"/>');
        }
        const height=lines.length*size*1.12,availTop=item.code?10.5:1.2;
        let base=availTop+(t.lh-availTop-2-height)/2+size*.94;
        lines.forEach(line=>{
          const width=nameWidth(line);
          out.push('<text x="'+inset+'" y="'+num(base)+'" font-family="Arial,sans-serif" font-size="'+size+'" font-weight="bold" fill="#182923"'+(width>usable?' textLength="'+usable+'" lengthAdjust="spacingAndGlyphs"':'')+'>'+esc(line)+'</text>');
          base+=size*1.12;
        });
      }
      out.push('</g>');
    }
    out.push('</svg>');return out.join('');
  }
  function article(svgText,t) {return '<section class="print-sheet" style="width:'+t.w+'mm;height:'+t.h+'mm">'+svgText+'</section>';}
  function printable(t,markup) {
    return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Label Sheet · Printable inventory labels</title><style>@page{size:'+t.w+'mm '+t.h+'mm;margin:0}*{box-sizing:border-box}body{margin:0;background:#e8ebe5;font:16px/1.5 system-ui,sans-serif}.print-sheet{background:white;margin:12px auto;overflow:hidden;break-inside:avoid;break-after:page;page-break-after:always}.print-sheet:last-child{break-after:auto;page-break-after:auto}svg{width:100%;height:100%;display:block}header{padding:12px 16px;text-align:center}button{font:inherit;padding:5px 13px;margin-right:8px}@media print{html,body{padding:0;margin:0;background:white}header{display:none}.print-sheet{margin:0}}</style><header><button type="button" onclick="window.print()">Print sheets</button>'+esc(t.name)+' · Actual size (100%) · No margins, headers or footers</header>'+markup+'</html>';
  }
  function csv(rows) {
    const q=x=>'"'+String(x).replace(/"/g,'""')+'"';
    return 'Name,Code,Qty\r\n'+rows.map(r=>[q(r.name),q(r.code),r.qty].join(',')).join('\r\n')+'\r\n';
  }
  globalThis.LabelSheets={types,parse,paginate,svg,article,printable,csv};
})();
