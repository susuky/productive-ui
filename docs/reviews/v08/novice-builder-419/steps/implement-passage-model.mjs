S.ownWrite=(rel,content)=>{const parts=S.path.dirname(rel).split('/').filter(x=>x&&x!=='.');let dir=S.source;for(const part of parts){dir=S.path.join(dir,part);if(S.fs.existsSync(dir)&&S.fs.lstatSync(dir).isSymbolicLink()){const target=S.fs.realpathSync(dir);S.fs.unlinkSync(dir);S.fs.mkdirSync(dir);for(const item of S.fs.readdirSync(target))S.fs.symlinkSync(S.path.join(target,item),S.path.join(dir,item));}else S.fs.mkdirSync(dir,{recursive:true});}const file=S.path.join(S.source,rel);if(S.fs.existsSync(file)&&S.fs.lstatSync(file).isSymbolicLink())S.fs.unlinkSync(file);S.fs.writeFileSync(file,content);};S.lifecycle({event:'tool-input-limit',operation:'implement-passage-navigation',outcome:'write_stdin rejected long input before execution; split into bounded steps'});S.fs.mkdirSync(S.path.join(S.evidence,'source-preimages'),{recursive:true});for(const rel of ['src/App.tsx','src/lib/documentOutline.ts','src/components/OutlineNavigation.tsx','src/main.tsx','src/lib/i18n-catalog.json'])S.fs.writeFileSync(S.path.join(S.evidence,'source-preimages',rel.replaceAll('/','__')),S.fs.readFileSync(S.path.join(S.source,rel)));let lib=S.fs.readFileSync(S.path.join(S.source,'src/lib/documentOutline.ts'),'utf8').replace('id: string; title: string; level: number','id: string; title: string; level: number; kind?: "passage"');lib=lib.replace('export const markdownHeadingEvent',`/** Plain work notes remain navigable without changing their native structure. */
export function blockNavigation(blocks: Block[]): OutlineHeading[] {
  const headings = blockHeadings(blocks);
  if (headings.length) return headings;
  const passages: OutlineHeading[] = [];
  for (const block of documentBlocks(blocks)) {
    const title = blockText(block.content).trim();
    if (block.id && title) passages.push({ id: block.id, title, level: 1, kind: "passage" });
  }
  return passages;
}

export const markdownHeadingEvent`);S.ownWrite('src/lib/documentOutline.ts',lib);return {written:'src/lib/documentOutline.ts'};
