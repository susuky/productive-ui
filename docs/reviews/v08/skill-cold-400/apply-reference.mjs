export default async function () {
  const {fs,path,base,source,writeOwned,ev}=globalThis;
  const changed=[];
  function edit(file, changes) {
    let text=fs.readFileSync(path.join(base,"source",file),"utf8");
    for(const [before,after] of changes) {
      if(!text.includes(before))throw new Error("Expected source text absent: "+file+" / "+before.slice(0,70));
      text=text.replace(before,after);
    }
    writeOwned(file,text);changed.push(file);
  }
  edit("src/components/NoteConnections.tsx",[
    ["  compact = false, onMore, onOpenSplit, onExplore }: {","  onPreview, compact = false, onMore, onOpenSplit, onExplore }: {"],
    ["  onOpenNote: (id: string, block?: string) => void; onChange: () => void;","  onOpenNote: (id: string, block?: string) => void; onChange: () => void;\n  onPreview?: (id: string, block?: string) => void;"],
    ["async function open(id: string, block?: string, split = false) {","async function open(id: string, block?: string, split = false, preview = false) {"],
    ["(split && onOpenSplit ? onOpenSplit : onOpenNote)(resolved, block || undefined);","(split && onOpenSplit ? onOpenSplit : preview && onPreview ? onPreview : onOpenNote)(resolved, block || undefined);"],
    ["function section(title: string, edges: Connection[], incoming: boolean) {","function section(title: string, edges: Connection[], incoming: boolean) {\n    if (!edges.length) return null;"],
    ['className="connection-note" onClick={() => void open(target.id, target.block)}','className="connection-note" aria-haspopup={onPreview ? "dialog" : undefined} title={onPreview ? uiText("筆記預覽") : undefined} onClick={() => void open(target.id, target.block, false, true)}'],
    ['className="connection-note" type="button" onClick={() => void open(mention.id, mention.match_block)}','className="connection-note" type="button" aria-haspopup={onPreview ? "dialog" : undefined} title={onPreview ? uiText("筆記預覽") : undefined} onClick={() => void open(mention.id, mention.match_block, false, true)}'],
    ['onMore={onMore} onConnect={connect} onOpen={node => { void open(node.id); }}','onMore={onMore} onConnect={connect} preview={Boolean(onPreview)} onOpen={node => { void open(node.id, undefined, false, true); }}']
  ]);
  edit("src/components/GraphRecommendations.tsx",[
    ["onConnect, onOpen, compact = false, onMore }: {","onConnect, onOpen, preview = false, compact = false, onMore }: {"],
    ["  onOpen: (note: Candidate) => void;","  onOpen: (note: Candidate) => void;\n  preview?: boolean;"],
    ['className="ks-neighbor-note" onClick={() => onOpen(node)}','className="ks-neighbor-note" aria-haspopup={preview ? "dialog" : undefined} title={preview ? uiText("筆記預覽") : undefined} onClick={() => onOpen(node)}']
  ]);
  edit("src/App.tsx",[
    ['onOpenNote={openEditorNote} onChange={() => setPanelRetry(value => value + 1)}','onOpenNote={openEditorNote} onChange={() => setPanelRetry(value => value + 1)}\n                onPreview={(id,block) => void openSecondary({id,block,mode:"side"})}']
  ]);
  fs.writeFileSync(path.join(ev,"initial-implementation-files.json"),JSON.stringify({changed,source,base,description:"Relationship targets reuse the existing reference editor; explicit full/split actions retain their owners. Empty zero-item sections no longer repeat."},null,2));
  return changed;
}
