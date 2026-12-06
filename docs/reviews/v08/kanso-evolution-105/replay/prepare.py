from pathlib import Path
import shutil,json,datetime,difflib
root=Path('/home/nvidia/ping/productive-ui')
source=Path('/home/nvidia/ping/kanso')
work=root/'.artifacts/kanso-evolution-105'
docs=root/'docs/reviews/v08/kanso-evolution-105'
evidence=root/'evidence/v08/kanso-evolution-105'
for p in [docs,evidence,work/'before',work/'candidate']:p.mkdir(parents=True,exist_ok=True)
paths=['src/App.tsx','src/components/NoteRowMenu.tsx','src/lib/workspaceNotes.ts','src/components/KnowledgeDesk.tsx','src/components/knowledge-desk.css']
for name in paths:
 p=work/'before'/name;p.parent.mkdir(parents=True,exist_ok=True)
 if p.exists():raise RuntimeError('Before-image already exists: '+name)
 shutil.copyfile(source/name,p)
 q=work/'candidate'/name;q.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(p,q)
def change(name,before,after):
 p=work/'candidate'/name;s=p.read_text()
 if s.count(before)!=1:raise RuntimeError(name+' expected one region, found '+str(s.count(before)))
 p.write_text(s.replace(before,after))
app='src/App.tsx'
copy='''                    <button
                      onClick={() =>
                        void copyNoteLink(active.id, showingList ? undefined : location.href)
                      }
                    >
                      <Link2 size={15} />
                      {copiedNote === active.id ? "已複製連結" : "複製連結"}
                    </button>
'''
change(app,copy,'')
anchor='''                    <button
                      aria-pressed={panel === "links"}
'''
change(app,anchor,copy+anchor)
anchor='''          move={() => setMoveNotes({ ids: rowMenuIds(), current: rowMenu.note.parentPageId ? "page-folder-" + rowMenu.note.parentPageId : rowMenu.note.notebook_id })}
'''
replacement='''          backlinks={async () => {
            const { note, trigger } = rowMenu;
            await openNote(note.id, undefined, "current", note);
            if (activeId.current !== note.id) return;
            setPinnedContext(null);
            setAgent(false); setFocusMode(false); setPanel("links");
            requestAnimationFrame(() => {
              panelTrigger.current = trigger?.isConnected && trigger.getClientRects().length
                ? trigger : document.querySelector<HTMLElement>(".document-menu > summary");
              panelClose.current?.focus({ preventScroll: true });
            });
          }}
'''+anchor
change(app,anchor,replacement)
menu='src/components/NoteRowMenu.tsx'
change(menu,'patch, select, copy, move, rename','patch, select, copy, backlinks, move, rename')
change(menu,'  copy: () => void;','  copy: () => void;\n  backlinks?: () => void | Promise<void>;')
anchor='''    { id: "copy", label: "複製連結", icon: <Link2 size={16}/>, onSelect: copy },
'''
change(menu,anchor,anchor+'''    ...(!plural && backlinks ? [{ id: "backlinks", label: "雙向連結", icon: <Link2 size={16}/>, onSelect: backlinks }] : []),
''')
lib='src/lib/workspaceNotes.ts'
change(lib,'import { attachmentExcerptText } from "../../shared/attachment-labels.mjs";','import { attachmentExcerptText } from "../../shared/attachment-labels.mjs";\nimport { blockText } from "./documentOutline";')
anchor='''export function shortcutLabel(shortcut: string) {
'''
helper=r'''// Overview summaries are presentation only; search matches keep their full context.
export function overviewExcerpt(note: Note, match?: string) {
  if (match) return listExcerpt(note, match);
  const blocks = note.kind === "document" && Array.isArray(note.content?.blocks)
    ? note.content.blocks : null;
  function readableBlocks(items: any[]): string[] {
    return items.flatMap(block => [
      block.props?.url ? String(block.props.caption || "") : blockText(block.content),
      ...readableBlocks(Array.isArray(block.children) ? block.children : []),
    ]);
  }
  // A cold catalog can contain only an excerpt. Omit its attachment address/name
  // pair; a loaded native block supplies its caption without changing the record.
  const source = blocks ? readableBlocks(blocks).join(" ") : (note.excerpt || "")
    .replace(/(?:https?:\/\/[^\s/]+)?\/attachments\/[\da-f-]+\/(\S+)(?:\s+\1(?=\s|$))?/gi, " ");
  const excerpt = listExcerpt({ ...note, excerpt: source });
  const characters = Array.from(excerpt);
  return characters.length > 96 ? characters.slice(0, 95).join("").trimEnd() + "…" : excerpt;
}

'''
change(lib,anchor,helper+anchor)
desk='src/components/KnowledgeDesk.tsx'
change(desk,'kindIcons, kindLabels, listExcerpt, noteDate','kindIcons, kindLabels, overviewExcerpt, noteDate')
change(desk,'<span>{listExcerpt(note,note.match_excerpt) || kindLabels[note.kind]}</span>','<span className={note.match_excerpt ? "desk-match-excerpt" : undefined}>{overviewExcerpt(note,note.match_excerpt) || kindLabels[note.kind]}</span>')
css='src/components/knowledge-desk.css'
before='.desk-record-copy>span { white-space:normal; overflow:visible; text-overflow:clip; font-size:.875rem; line-height:1.55; color:color-mix(in srgb,var(--muted) 85%,var(--text)); max-width:72ch; }'
after='.desk-record-copy>span { display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; white-space:normal; overflow:hidden; overflow-wrap:anywhere; text-overflow:clip; font-size:.875rem; line-height:1.55; color:color-mix(in srgb,var(--muted) 85%,var(--text)); max-width:72ch; }\n.desk-record-copy>.desk-match-excerpt { display:block; overflow:visible; }'
change(css,before,after)
stage=work/'build-stage'
stage.mkdir()
shutil.copytree(source/'src',stage/'src')
shutil.copytree(source/'shared',stage/'shared')
for name in ['package.json','tsconfig.json','vite.config.ts','index.html']:
 shutil.copyfile(source/name,stage/name)
for name in ['node_modules','public','scripts']:
 (stage/name).symlink_to(source/name,target_is_directory=True)
for name in paths:shutil.copyfile(work/'candidate'/name,stage/name)
patch=''
for name in paths:
 a=(work/'before'/name).read_text().splitlines(keepends=True)
 b=(work/'candidate'/name).read_text().splitlines(keepends=True)
 patch+=''.join(difflib.unified_diff(a,b,fromfile='a/'+name,tofile='b/'+name))
(docs/'source.patch').write_text(patch)
manifest={'created_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'source_root':str(source),'baseline_dist':str(root/'.artifacts/kanso-evolution-98/dist-frozen'),'candidate_dist':str(work/'dist-candidate'),'changed_files':[{'path':n,'before':str(work/'before'/n),'candidate':str(work/'candidate'/n),'before_bytes':(work/'before'/n).stat().st_size,'candidate_bytes':(work/'candidate'/n).stat().st_size} for n in paths],'actual_source_written':False,'backend_changes':False,'config_changes':False,'git_operations':False,'stage':'src and shared copied; existing dependencies/public/scripts symlinked; build config copied unchanged'}
(docs/'changed-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
print(json.dumps({'changed':paths,'patch_bytes':len(patch.encode()),'stage_source_bytes':sum(p.stat().st_size for p in (stage/'src').rglob('*') if p.is_file()),'root_used_percent':100*shutil.disk_usage('/').used/shutil.disk_usage('/').total},indent=2))
