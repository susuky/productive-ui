export function databasePagePreview(note) {
  const content=note.content || {}, lines=[];let image='';
  const text=value=>{
    if(typeof value==='string')return value;
    if(Array.isArray(value))return value.map(text).join('');
    if(!value || typeof value!=='object')return '';
    return typeof value.text==='string'?value.text:text(value.content);
  };
  function blocks(items){for(const block of items || []){
    if(!image && block.type==='image')image=String(block.props?.url || block.url || '');
    const line=text(block.content).trim();if(line && lines.join('\n').length<600)lines.push(line);
    blocks(block.children);
  }}
  blocks(content.blocks);
  if(typeof content.markdown==='string'){
    image ||= content.markdown.match(/!\[[^\]]*\]\(<?([^\s)>]+)>?(?:\s+["'][^"']*["'])?\)/)?.[1] || '';
    if(!lines.length)lines.push(content.markdown.replace(/!\[[^\]]*\]\([^)]+\)/g,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/^[#>*\s-]+/gm,'').slice(0,600));
  }
  return { image, text:lines.join('\n').slice(0,600), updated_at:note.updated_at };
}
