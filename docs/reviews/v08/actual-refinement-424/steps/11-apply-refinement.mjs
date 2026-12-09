const src=path.join(own,'after/candidate/source');
const edits=[];
function change(file, edit) {
  const target=path.join(src,file), before=fs.readFileSync(target,'utf8'), after=edit(before);
  if(before===after) throw new Error('No change: '+file);
  edits.push({file,target,after});
}
change('src/daily-reading.css', text=>{
  const context='.knowledge-desk .desk-record-context { display:flex; flex-direction:column; gap:5px; min-inline-size:0;';
  const mobile='.knowledge-desk .desk-record-copy > span { -webkit-line-clamp:2; font-size:.9375rem; }';
  if(!text.includes(context)||!text.includes(mobile))throw new Error('Expected daily layout rules absent');
  return text.replace(context,context+' max-inline-size:none; justify-self:stretch;')
    .replace(mobile,'.knowledge-desk .desk-record-copy > span { display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden; font-size:.9375rem; }');
});
change('src/App.tsx',text=>{
 const section=text.indexOf('<div className="version-preview">');
 const start=text.indexOf('                    <button\n                      className="primary-button"',section);
 const close='                    </button>';
 const end=text.indexOf(close,start)+close.length;
 if(section<0||start<0||end<start)throw new Error('Restore button absent');
 const original=text.slice(start,end);
 if(!original.includes('version_id: version.id'))throw new Error('Wrong restore handler');
 const compact=original.replace('                    <button\n                      className="primary-button"',
   '                    <button type="button"\n                      className="primary-button version-restore-btn"\n                      aria-label={uiText("還原此版本")} title={uiText("還原此版本")}')
   .replace('{restoringVersion ? uiText("還原中…") : uiText("還原此版本")}','{restoringVersion ? uiText("還原中…") : uiText("還原")}')
   .replace(/^ {20}/gm,'              ');
 text=text.slice(0,start)+text.slice(end);
 const marker='              {["links","graph"].includes(panel) && <>';
 if(!text.includes(marker))throw new Error('History header boundary absent');
 return text.replace(marker,'              {panel === "history" && version && (\n'+compact+'\n              )}\n'+marker);
});
change('src/writer-controls.css',text=>{
 text=text.replace('.history-panel .version-preview > .primary-button { align-self:flex-start; flex:none; min-block-size:40px; }\n','');
 text=text.replace('.history-panel .version-preview > .primary-button { margin-block-start:10px; }\n','');
 return text+'\n/* Keep history actions on its existing header, leaving the page for reading. */\n'
 +'.history-panel > header .version-restore-btn { flex:none; min-block-size:40px; padding-inline:12px; }\n'
 +'.history-panel > .version-actions { margin-block-end:10px; padding-block-end:8px; }\n'
 +'.history-panel .version-reading > .version-mode-bar {\n position:sticky; inset-block-start:0; z-index:1; min-block-size:40px;\n margin-block:0 8px; padding-block:4px; background:var(--surface);\n}\n'
 +'@media(max-width:760px) {\n .workspace.with-mobile-dock:has(.history-panel) { --mobile-dock-space:0px; padding-block-end:0; }\n .workspace.with-mobile-dock:has(.history-panel) > .mobile-dock { display:none; }\n .history-panel > header .version-restore-btn { min-block-size:44px; }\n}\n';
});
change('src/components/VersionContent.tsx',text=>{
 const marker='    const reading = node.closest<HTMLElement>(".version-reading") || node;';
 if(!text.includes(marker)||!text.includes('+ reading.scrollTop - 32'))throw new Error('Expected difference scrolling absent: '+text.match(/const reading[\s\S]{0,350}/)?.[0]);
 return text.replace(marker,marker+'\n    const modeHeight = reading.querySelector<HTMLElement>(".version-mode-bar")?.getBoundingClientRect().height || 0;')
 .replace('+ reading.scrollTop - 32','+ reading.scrollTop - modeHeight - 12');
});
for(const edit of edits) fs.writeFileSync(edit.target,edit.after);
state.changedFiles=edits.map(x=>x.file);
fs.writeFileSync(path.join(evidence,'pre-dispatch-syntax-failure.txt'),'First tool-side script construction failed before execution: SyntaxError: Unexpected token {. Nested template literal was replaced with explicit string concatenation. No source writes occurred in that attempt.\n');
return {changed:state.changedFiles,scope:src};
