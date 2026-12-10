export default async function(s){
 const mods=await s.fs.realpath(s.path.join(s.source,'node_modules'));
 const rg=s.spawnSync('rg',['--no-ignore','-n','insertOrUpdateBlockForSlashMenu',s.path.join(mods,'@blocknote/core/src')],{encoding:'utf8',maxBuffer:1024*1024});
 await s.fs.writeFile(s.path.join(s.evidence,'07-upstream-insertion-locations.txt'),rg.stdout||rg.stderr||'');
 let sourceText='';
 const location=(rg.stdout||'').split('\n').find(x=>/export (const|function) insertOrUpdateBlockForSlashMenu/.test(x));
 if(location){const match=location.match(/^(.*?):(\d+):/);const lines=(await s.fs.readFile(match[1],'utf8')).split('\n');sourceText=lines.slice(Math.max(0,Number(match[2])-8),Number(match[2])+100).join('\n');}
 const file=s.path.join(s.source,'src/components/BlockEditor.tsx');let code=await s.fs.readFile(file,'utf8');
 const bold='<button type="button" title={uiText("粗體")} aria-label={uiText("粗體")} aria-pressed={Boolean(currentStyles.bold)} disabled={!inline} onMouseDown={e => e.preventDefault()} onClick={() => { editor.focus(); editor.toggleStyles({ bold: true }); }}><Bold size={17}/></button>';
 if(code.split(bold).length!==2)throw Error('Bold action not unique');
 code=code.replace(bold,bold.replace('<button ','<button className="writing-bold" '));
 code=code.replace('        <FormattingMore>','        <FormattingMore>\n'+bold.replace('<button ','<button className="mobile-inline-bold" '));
 await s.fs.writeFile(file,code);
 await s.fs.appendFile(s.path.join(s.source,'src/visual-direction-444.css'),'\n.block-formatting .mobile-inline-bold { display:none; }\n@media(max-width:760px) {\n .note-primary .note-workspace.kind-document .block-formatting > .writing-bold { display:none; }\n .note-primary .note-workspace.kind-document .block-formatting .mobile-inline-bold { display:flex; }\n}\n');
 return{sourceLocations:rg.stdout,sourceError:rg.stderr,sourceText};
}