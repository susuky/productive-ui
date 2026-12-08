/* Formatted editing keeps unchanged Markdown blocks byte-for-byte. */
(()=>{
 const originals=new WeakMap();
 function mount(editor,source,html){
  editor.innerHTML=html||'<p><br></p>';
  const blocks=[...editor.children];
  for(let i=0;i<blocks.length;i++){
   const node=blocks[i],start=Number(node.dataset.previewOffset||0),end=i+1<blocks.length?Number(blocks[i+1].dataset.previewOffset):source.length;
   originals.set(node,{raw:source.slice(start,end),html:node.innerHTML,tag:node.tagName,hadNext:i+1<blocks.length});
  }
 }
 function inline(node){
  if(node.nodeType===Node.TEXT_NODE)return node.nodeValue;
  if(node.nodeType!==Node.ELEMENT_NODE)return '';
  const text=[...node.childNodes].map(inline).join('');
  switch(node.tagName){
   case 'BR':return '\n';
   case 'STRONG':case 'B':return '**'+text+'**';
   case 'EM':case 'I':return '*'+text+'*';
   case 'CODE':return '`'+text+'`';
   case 'A':return '['+text+']('+node.getAttribute('href')+')';
   default:return text;
  }
 }
 function block(node){
  if(node.nodeType===Node.TEXT_NODE)return node.nodeValue;
  const tag=node.tagName;let text=inline(node);
  if(node.lastChild?.nodeName==='BR')text=text.replace(/\n$/,'');
  if(/^H[1-6]$/.test(tag))return '#'.repeat(Number(tag[1]))+' '+text;
  if(tag==='UL'||tag==='OL')return [...node.children].map((li,i)=>(tag==='UL'?'- ':i+1+'. ')+inline(li).replace(/\n$/,'')).join('\n');
  if(tag==='BLOCKQUOTE')return text.split('\n').map(x=>'> '+x).join('\n');
  if(tag==='PRE')return '```\n'+node.textContent.replace(/\n$/,'')+'\n```';
  return text;
 }
 function read(editor){
  const nodes=[...editor.childNodes].filter(n=>n.nodeType===Node.ELEMENT_NODE||n.nodeValue);
  const parts=nodes.map((node,i)=>{
   const old=originals.get(node),last=i===nodes.length-1;
   if(old&&old.tag===node.tagName&&old.html===node.innerHTML){
    return old.raw+(!last&&!old.hadNext&&!/\n\n$/.test(old.raw)?(old.raw.endsWith('\n')?'\n':'\n\n'):'');
   }
   const tail=old?.raw.match(/\n*$/)?.[0]||'';
   return block(node)+(last?tail:(tail.length>=2?tail:'\n\n'));
  });
  let offset=0;nodes.forEach((node,i)=>{if(node.nodeType===1)node.dataset.previewOffset=String(offset);offset+=parts[i].length;});
  return parts.join('');
 }
 window.StillworkMarkdown={mount,read};
})();