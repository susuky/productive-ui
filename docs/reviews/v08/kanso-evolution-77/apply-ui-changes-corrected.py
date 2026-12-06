from pathlib import Path
import json
BASE=Path('/home/nvidia/ping/productive-ui')
P=BASE/'.artifacts/kanso-evolution-77/candidate/src'
changed=[]
def edit(name,pairs):
 p=P/name;s=p.read_text()
 for old,new in pairs:
  count=s.count(old)
  if count!=1:raise AssertionError((name,count,old[:100]))
  s=s.replace(old,new,1)
 p.write_text(s);changed.append(name)
edit('App.tsx',[
 ('    if (!id) return;\n    const expenseTarget', '    if (!id) return;\n    const keepList = !compact && !wideWorkspace && !effectiveListHidden;\n    const expenseTarget'),
 ('const restoringList = (mode === "initial" || mode === "history" || retry) && previousAddress.get("view") === "list";','const restoringList = (mode === "initial" || mode === "history" || retry) && previousAddress.get("view") === "list";\n    if (keepList) setDeskReading(false);'),
 ('&& !restoringList) setDeskReading(true);\n    tabs.address', '&& !restoringList && !keepList) setDeskReading(true);\n    tabs.address'),
 ('aria-label="kanso 探索工作區" title="探索工作區"', 'aria-label="kanso 筆記總覽" title="筆記總覽"'),
 ('((knowledgeDesk && i.scope === "all") || (!wideWorkspace && scope === i.scope) ? "active " : "")','(!wideWorkspace && scope === i.scope ? "active " : "")'),
 ('aria-current={(knowledgeDesk && i.scope === "all") || (!wideWorkspace && scope === i.scope) ? "page" : undefined}','aria-current={!wideWorkspace && scope === i.scope ? "page" : undefined}'),
 ('<Compass size={15}/>探索</div>', '<Compass size={15}/>筆記總覽</div>'),
 ('<Compass size={21} /><span>探索</span>', '<Compass size={21} /><span>總覽</span>'),
 ('knowledgeDesk ? "探索" : tasksView', 'knowledgeDesk ? "筆記總覽" : tasksView'),
 ('? "返回探索" : "返回筆記清單"', '? "返回總覽" : "返回筆記清單"'),
 ('aria-label="探索工作區"', 'aria-label="筆記總覽"'),
 ('"--list-width": listWidth + "px",','"--list-width": (query.trim() ? Math.max(360, listWidth) : listWidth) + "px",'),
 ('className={"notes-pane" + (sourceList ? " source-list" : "") + (selecting ? " selecting-notes" : "")}','className={"notes-pane" + (sourceList ? " source-list" : "") + (selecting ? " selecting-notes" : "") + (query.trim() ? " search-results" : "")}'),
 ('<WorkspaceMentions name={displayName} onOpen={(id,block)=>void openNote(id,block)}/>', '{(browseOnly || !active || wideWorkspace) && <WorkspaceMentions name={displayName} onOpen={(id,block)=>void openNote(id,block)}/>}'),
 ('            {!browseOnly && active && !wideWorkspace && !opening && !active.trashed && <DevicePresence noteId={active.id} />}\n',''),
 ('if (action && !action.closest("label")) event.currentTarget.closest("details")?.removeAttribute("open");','if (action && !action.closest("label,.document-utility")) event.currentTarget.closest("details")?.removeAttribute("open");'),
 ('<details className="document-submenu"><summary><span>顯示與工作區</span>', '<div className="document-utility"><WorkspaceMentions embedded name={displayName} onOpen={(id,block)=>{closeDocumentMenu();void openNote(id,block);}}/>{!opening && !active.trashed && <DevicePresence embedded noteId={active.id}/>}</div>\n<details className="document-submenu"><summary><span>顯示與工作區</span>'),
 ('const [failedSaveCount, setFailedSaveCount] = useState(initialFailedSaves.size);','const [failedSaveCount, setFailedSaveCount] = useState(initialFailedSaves.size);\n  const metadataLocalErrors = useRef(new Set<string>());\n  const [metadataLocalErrorCount, setMetadataLocalErrorCount] = useState(0);'),
 ('    localStorage.setItem("kanso-unsaved-metadata", JSON.stringify([...drafts]));\n    setMetadataDraftCount(drafts.size);','    try {\n      localStorage.setItem("kanso-unsaved-metadata", JSON.stringify([...drafts]));\n      metadataLocalErrors.current.delete(id);\n    } catch (reason) {\n      metadataLocalErrors.current.add(id);\n      setMetadataLocalErrorCount(metadataLocalErrors.current.size);\n      throw reason;\n    }\n    setMetadataLocalErrorCount(metadataLocalErrors.current.size);\n    setMetadataDraftCount(drafts.size);'),
 ('              failed={failedSaveCount > 0}','              failed={failedSaveCount > 0}\n              localPending={opening || htmlPending}\n              localFailed={metadataLocalErrorCount > 0}'),
])
edit('components/KnowledgeDesk.tsx',[
 ('const label = query.trim() ?', 'const hasContent = notes.some(note => !note.trashed) || total > 0 || Boolean(query.trim() || book || filter !== "all");\n  const label = query.trim() ?'),
 ('filter === "favorites" ? "收藏" : "全部筆記"', 'filter === "favorites" ? "收藏" : "筆記總覽"'),
 ('aria-label="探索工作區"', 'aria-label="筆記總覽"'),
 ('<h1 className="sr-only">探索</h1>', '<h1 className="sr-only">筆記總覽</h1>'),
 ('<div className="desk-index-actions">','{hasContent && <div className="desk-index-actions">'),
 ('title="在筆記清單中整理">整理<ArrowRight size={14}/></button>\n            </div>','title="在筆記清單中整理">整理<ArrowRight size={14}/></button>\n            </div>}'),
])
edit('components/WorkspaceNavigation.tsx',[
 ('    const isActive = page ? activePage === page.id : selectedBook === id, icon = page?.icon || book?.icon;', '    const isScope = !page && selectedBook === id;\n    const isActive = page ? activePage === page.id : isScope && !activePage, icon = page?.icon || book?.icon;'),
 ('(isActive ? " active" : "") + (dropTarget', '(isActive ? " active" : "") + (isScope && activePage ? " current-folder" : "") + (dropTarget'),
])
edit('components/WorkspaceMentions.tsx',[
 ('({name,onOpen}:{name:string;onOpen:(id:string,block?:string)=>void})', '({name,onOpen,embedded=false}:{name:string;onOpen:(id:string,block?:string)=>void;embedded?:boolean})'),
 ('className="workspace-mentions" ref={element}', 'className={"workspace-mentions"+(embedded?" is-embedded":"")} ref={element}'),
 ('<Bell size={17}/>{unread>0', '<Bell size={17}/>{embedded&&<span>提及通知</span>}{unread>0'),
])
edit('components/DevicePresence.tsx',[
 ('({ noteId }: { noteId: string })', '({ noteId, embedded = false }: { noteId: string; embedded?: boolean })'),
 ('className="device-presence" ref={root}', 'className={"device-presence" + (embedded ? " is-embedded" : "")} ref={root}'),
 ('<MonitorSmartphone size={16} aria-hidden="true" />{count', '<MonitorSmartphone size={16} aria-hidden="true" />{embedded && <span className="device-presence-label">連線裝置</span>}{count'),
])
edit('styles.css',[('font: 10px var(--ui-font); border: 0; opacity: .85;', 'font: 12px var(--ui-font); border: 0; opacity: .85;')])
edit('main.tsx',[('import "./workspace-modern.css";','import "./workspace-modern.css";\nimport "./workspace-continuity.css";')])
print(json.dumps({'changed':changed}))
