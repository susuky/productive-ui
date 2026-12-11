import { getFormatLocale } from "../lib/i18n";
import { t as uiText, useLocale } from "../lib/i18n";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type FormEvent } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Folder, FolderTree, ListFilter, MoreHorizontal, Network, Plus, Search, Star, X } from "lucide-react";
import { api, type Note, type Notebook } from "../lib/api";
import { isComposingKey } from "../lib/keyboard";
import { kindIcons, kindLabels, overviewExcerpt, noteDate, type NoteTab } from "../lib/workspaceNotes";
import NoteIcon from "./NoteIcon";
import "./knowledge-desk.css";

type DeskState = { query: string; book: string; filter: string; scroll: number };
const emptyState: DeskState = { query: "", book: "", filter: "all", scroll: 0 };
function restoreDesk(): DeskState {
  try { return { ...emptyState, ...JSON.parse(sessionStorage.getItem("kanso-desk") || "{}") }; }
  catch { return emptyState; }
}
type Props = {
  visible: boolean;
  notes: Note[];
  notebooks: Notebook[];
  defaultNotebook: string;
  archived: string[];
  recent: NoteTab[];
  onOpen: (note: Note) => void;
  onCreate: (destination: string, title?: string) => void | Promise<unknown>;
  onBrowse: (book?: string) => void;
  onGraph: (id?: string) => void;
  onMenu: (note: Note, trigger: HTMLButtonElement) => void;
  onWarm: (id: string) => void;
};
export default function KnowledgeDesk({ visible, notes, notebooks, defaultNotebook, archived, recent, onOpen, onCreate, onBrowse, onGraph, onMenu, onWarm }: Props) {
  useLocale();
  const [state, setState] = useState(restoreDesk);
  const [firstTitle, setFirstTitle] = useState("");
  const [creatingFirst, setCreatingFirst] = useState(false);
  const { query, book, filter } = state;
  const [rows, setRows] = useState<Note[]>([]);
  const [total, setTotal] = useState(rows.length);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [limit, setLimit] = useState(60);
  const viewport = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const lastFocus = useRef("");
  const scroll = useRef(state.scroll);
  const wasVisible = useRef(false);
  const requestKey = query.trim() + "|" + book + "|" + filter + "|" + limit;
  const [settledKey, setSettledKey] = useState("");
  const currentRows = settledKey === requestKey;
  const books = useMemo(() => new Map(notebooks.map(item => [item.id, item])), [notebooks]);
  const summaries = useMemo(() => new Map(notes.map(note => [note.id, note])), [notes]);
  const archivedBooks = useMemo(() => {
    const ids = new Set(archived);
    for (let changed = true; changed;) {
      changed = false;
      for (const item of notebooks) if (item.parent_id && ids.has(item.parent_id) && !ids.has(item.id)) {
        ids.add(item.id); changed = true;
      }
    }
    return ids;
  }, [notebooks, archived]);
  const collectionBooks = useMemo(() => notebooks.filter(item => item.id !== "inbox" && !item.parent_id), [notebooks]);
  const activeCollections = collectionBooks.filter(item => !archivedBooks.has(item.id));
  const archivedCollections = collectionBooks.filter(item => archivedBooks.has(item.id));
  const filtered = Boolean(query.trim() || book || filter !== "all");
  const resultRows = rows.map(row => {
    const newer = summaries.get(row.id);
    return newer && newer.updated_at >= row.updated_at ? { ...row, ...newer, match_block: row.match_block, match_excerpt: row.match_excerpt } : row;
  }).filter(note => !note.trashed);
  const recentNotes = recent.map(item => summaries.get(item.id) || rows.find(note => note.id === item.id))
    .filter((note): note is Note => Boolean(note && !note.trashed && !archivedBooks.has(note.notebook_id)));
  const featured = recentNotes[0] || resultRows[0];
  const displayRows = resultRows;

  async function beginFirstNote(event: FormEvent) {
    event.preventDefault();
    if (creatingFirst) return;
    setCreatingFirst(true);
    try { await onCreate(createDestination, firstTitle.trim() || "未命名"); }
    finally { setCreatingFirst(false); }
  }
  function update(patch: Partial<DeskState>) {
    scroll.current = 0;
    setState(previous => ({ ...previous, ...patch, scroll: 0 }));
    setLimit(60);
    viewport.current?.scrollTo(0, 0);
  }
  function remember() {
    sessionStorage.setItem("kanso-desk", JSON.stringify({ ...state, scroll: scroll.current }));
  }
  useEffect(() => { remember(); }, [state]);
  useEffect(() => {
    const save = () => remember();
    window.addEventListener("pagehide", save);
  return () => window.removeEventListener("pagehide", save);
  }, [state]);
  useEffect(() => {
    if (!visible) return;
    const controller = new AbortController();
    setError("");
    const timer = window.setTimeout(async () => {
      setPending(true);
      const params = new URLSearchParams({ scope: filter === "favorites" ? "favorites" : "all", presentation: "pages", sort: "updated", limit: String(limit), q: query.trim() });
      if (query.trim()) { params.set("search_expenses", "1"); params.set("context", "blocks"); }
      if (book) params.set("notebook_id", book);
      if (!["all", "favorites"].includes(filter)) params.set("kind", filter);
      try {
        const result = await api<{ notes: Note[]; total: number }>("/notes?" + params, { signal: controller.signal });
        if (controller.signal.aborted) return;
        setRows(result.notes);
        setTotal(result.total);
        setSettledKey(requestKey);
      } catch (reason) {
        if (!controller.signal.aborted) setError((reason as Error).message);
      } finally {
        if (!controller.signal.aborted) setPending(false);
      }
    }, query.trim() ? 150 : 0);
    return () => { controller.abort(); clearTimeout(timer); };
  }, [visible, query, book, filter, limit, retry]);
  useLayoutEffect(() => {
    if (visible && !wasVisible.current) {
      const node = viewport.current;
      if (node) node.scrollTop = scroll.current;
      if (lastFocus.current) requestAnimationFrame(() => {
        node?.querySelector<HTMLButtonElement>('[data-desk-note="' + CSS.escape(lastFocus.current) + '"]')?.focus({ preventScroll: true });
      });
    }
    wasVisible.current = visible;
  }, [visible]);
  function open(note: Note) {
    lastFocus.current = note.id;
    remember();
    onOpen(note);
  }
  function resultKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const buttons = [...(viewport.current?.querySelectorAll<HTMLButtonElement>(".desk-record-open") || [])];
    const index = buttons.indexOf(event.currentTarget);
    const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : Math.min(buttons.length - 1, Math.max(0, index + (event.key === "ArrowDown" ? 1 : -1)));
    event.preventDefault(); buttons[next]?.focus();
  }
  const selectedBook = books.get(book);
  const createDestination = book || defaultNotebook;
  const createBook = books.get(createDestination);
  const createLabel = createBook?.page ? uiText("新增子頁") : uiText("新增筆記");
  const createTitle = createLabel + " · " + (createBook?.page?.title || createBook?.name || uiText("收件匣"));
  const hasContent = notes.some(note => !note.trashed) || total > 0 || Boolean(query.trim() || book || filter !== "all");
  const label = query.trim() ? uiText("搜尋結果") : selectedBook?.page?.title || selectedBook?.name || (filter === "favorites" ? uiText("收藏") : uiText("筆記總覽"));
  const filterControls = <>
    <select className="desk-mobile-collection" aria-label={uiText("探索筆記本")} value={book} onChange={event => { update({book:event.target.value}); event.currentTarget.closest("details")?.removeAttribute("open"); }}><option value="">{uiText("全部筆記本")}</option>{activeCollections.map(item => <option key={item.id} value={item.id}>{item.page?.title || item.name}</option>)}{archivedCollections.length > 0 && <optgroup label={uiText("封存")}>{archivedCollections.map(item => <option key={item.id} value={item.id}>{item.page?.title || item.name}</option>)}</optgroup>}</select>
              <select aria-label={uiText("內容類型")} value={filter} onChange={event => { update({filter:event.target.value}); event.currentTarget.closest("details")?.removeAttribute("open"); }}><option value="all">{uiText("所有類型")}</option><option value="favorites">{uiText("收藏")}</option><option value="document">{uiText("筆記")}</option><option value="markdown">Markdown</option><option value="html">{uiText("互動筆記")}</option><option value="canvas">{uiText("白板")}</option><option value="database">{uiText("表格")}</option></select>
  </>;
  return <div className="knowledge-desk" role="region" data-filtered={filtered || undefined} hidden={!visible} ref={viewport} onScroll={event => { scroll.current = event.currentTarget.scrollTop; }} aria-label={uiText("筆記總覽")}>
    <div className="desk-inner">


      <section className="desk-library" aria-label={uiText("知識索引")}>
        <div className="desk-index">
          <h1 className="sr-only">{uiText("筆記總覽")}</h1>
          {hasContent && <div className="desk-index-heading">
            <h2 className="sr-only">{label}<span aria-live="polite">{currentRows ? total.toLocaleString(getFormatLocale()) : ""}</span></h2>
      <header className="desk-heading">
        <div className="desk-search" role="search">
          <Search size={19}/>
          <input ref={search} value={query} aria-label={uiText("搜尋全部知識")} aria-controls="desk-results"
            onChange={event => update({ query: event.target.value })}
            onKeyDown={event => {
              if (isComposingKey(event.nativeEvent)) return;
              if (event.key === "Escape" && query) { event.preventDefault(); update({query:""}); }
              if (event.key === "Enter" && currentRows && resultRows[0] && !error) { event.preventDefault(); open(resultRows[0]); }
              if (event.key === "ArrowDown" && currentRows) { event.preventDefault(); viewport.current?.querySelector<HTMLButtonElement>(".desk-record-open")?.focus(); }
            }}/>
          {query && <button type="button" className="icon-button" aria-label={uiText("清除探索搜尋")} onClick={() => { update({query:""}); search.current?.focus(); }}><X size={16}/></button>}
        </div>
        <button type="button" className="desk-create" aria-label={createLabel} title={createTitle} onClick={() => onCreate(createDestination)}><Plus size={17}/><span>{createLabel}</span></button>
      </header>
            {hasContent && <div className="desk-index-actions">
              <div className="desk-desktop-filters">{filterControls}</div>
              <details className="desk-mobile-filters" onToggle={event => {
                const details = event.currentTarget;
                details.classList.remove("opens-up");
                if (!details.open) return;
                const menu = details.querySelector<HTMLElement>(".desk-filter-menu");
                const row = details.closest(".desk-index-heading")?.getBoundingClientRect();
                const dock = document.querySelector(".mobile-dock")?.getBoundingClientRect();
                const top = viewport.current?.getBoundingClientRect().top || 0;
                if (menu && row && menu.getBoundingClientRect().bottom > (dock?.top || window.innerHeight)
                  && row.top - menu.offsetHeight - 6 >= top) details.classList.add("opens-up");
              }} onKeyDown={event => {
                if (event.key === "Escape") { event.currentTarget.removeAttribute("open"); event.currentTarget.querySelector("summary")?.focus(); }
              }}>
                <summary aria-label={uiText("篩選筆記")} data-active={Boolean(book || filter !== "all") || undefined}><ListFilter size={17}/><span className="sr-only">{uiText("篩選")}</span></summary>
                <div className="desk-filter-menu">{filterControls}</div>
              </details>
              <button type="button" className="desk-organize" onClick={() => onBrowse(book)} aria-label={uiText("在筆記清單中整理")} title={uiText("在筆記清單中整理")}><FolderTree size={18} aria-hidden="true"/><span>{uiText("整理")}</span></button>
            </div>}
          </div>}
          {filtered && <div className="desk-active-filters">
            {book && <button type="button" onClick={() => update({book:""})}>{selectedBook?.page?.title || selectedBook?.name}<X size={12}/></button>}
            {filter !== "all" && <button type="button" onClick={() => update({filter:"all"})}>{filter==="favorites"?uiText("收藏"):kindLabels[filter as Note["kind"]]}<X size={12}/></button>}
          </div>}
          {error && <div className="desk-error" role="alert"><span>{error}</span><button type="button" onClick={() => setRetry(value => value + 1)}>{uiText("重試")}</button></div>}
          <ul id="desk-results" className="desk-records" aria-label={label} aria-busy={pending || (!currentRows && !error)} data-pending={!currentRows || undefined}>
            {displayRows.map(note => { const Icon=kindIcons[note.kind], date=note.list_updated_at ?? note.updated_at, titleMatch=Boolean(query.trim() && note.title?.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())), excerpt=overviewExcerpt(note,titleMatch ? undefined : note.match_excerpt); return <li className="desk-record" key={note.id}>
              <button type="button" className="desk-record-open" data-desk-note={note.id} disabled={!currentRows} onPointerEnter={() => onWarm(note.id)} onFocus={() => onWarm(note.id)} onClick={() => open(note)} onKeyDown={resultKey}>
                <span className="desk-note-icon"><NoteIcon icon={note.icon} fallback={<Icon size={19}/>}/></span>
                <span className="desk-record-copy"><strong><span className="desk-record-title" title={note.title || uiText("未命名")}>{(() => { const title = note.title || uiText("未命名"); const parts = /^(.+?[｜|])([\s\S]+)$/u.exec(title); return parts ? <><span className="desk-title-prefix">{parts[1]}</span><span className="desk-title-subject">{parts[2]}</span></> : title; })()}</span>{note.favorite && <Star size={12} fill="currentColor" aria-label={uiText("已收藏")}/>}</strong>{excerpt && <span className={note.match_excerpt && !titleMatch ? "desk-match-excerpt" : undefined}>{!book && <span className="desk-preview-book">{books.get(note.notebook_id)?.name || kindLabels[note.kind]} · </span>}{date && <time className="desk-preview-date" dateTime={date}>{noteDate(date)} · </time>}{excerpt}</span>}</span>
                <span className="desk-record-context">{!book && <span>{books.get(note.notebook_id)?.name || kindLabels[note.kind]}</span>}{date && <time dateTime={date}>{noteDate(date)}</time>}</span>
              </button>
              {!filtered && note.id === featured?.id && <button type="button" className="desk-record-graph" aria-label={uiText("探索關聯 ") + note.title} onClick={() => onGraph(note.id)}><Network size={16}/><span>{uiText("關聯")}</span></button>}
              {!note.expenseTarget && <button type="button" className="desk-record-more icon-button" disabled={!currentRows} aria-label={uiText("筆記操作 ") + note.title} aria-haspopup="dialog" onClick={event => onMenu(note,event.currentTarget)}><MoreHorizontal size={17}/></button>}
            </li>; })}
          </ul>
          {!resultRows.length && !pending && currentRows && !error && <div className="desk-empty" data-first-use={!filtered || undefined}>
            {filtered ? <><BookOpen size={30}/><h3>{uiText("沒有符合的筆記")}</h3><button type="button" onClick={() => update({query:"",book:"",filter:"all"})}>{uiText("清除篩選")}</button></> :
              <form className="desk-first-note" onSubmit={beginFirstNote}>
                <textarea rows={2} aria-label={uiText("第一篇筆記標題")} placeholder={uiText("第一篇筆記")}
                  value={firstTitle} disabled={creatingFirst}
                  onChange={event => setFirstTitle(event.target.value.replace(/[\r\n]+/g, " "))}
                  onKeyDown={event => { if (event.key === "Enter" && !isComposingKey(event.nativeEvent)) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }}/>
                <button type="submit" disabled={creatingFirst}>{creatingFirst ? uiText("正在開啟…") : uiText("開始書寫")}<ArrowRight size={17}/></button>
              </form>}
          </div>}
          {pending && !resultRows.length && <div className="desk-loading" role="status">{uiText("正在讀取筆記…")}</div>}
          {currentRows && resultRows.length < total && <button type="button" className="desk-load-more" disabled={pending} onClick={() => setLimit(value => value + 60)}>{pending ? uiText("載入中…") : uiText("載入更多")}<ArrowDown size={15}/></button>}
        </div>
      </section>
    </div>
  </div>;
}
