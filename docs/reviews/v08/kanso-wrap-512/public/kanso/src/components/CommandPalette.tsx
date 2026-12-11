import { t as uiText, useLocale, getFormatLocale } from "../lib/i18n";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  CornerDownLeft,
  Folder,
  Paperclip,
  Search,
  SlidersHorizontal,
  X,
  type LucideIcon,
} from "lucide-react";
import NoteIcon from "./NoteIcon";
import Highlight from "./SearchHighlight";
import { isComposingKey } from "../lib/keyboard";
import "./search-workflows.css";
import { api, type Note, type Notebook } from "../lib/api";
import { kindIcons, listExcerpt, shortcutLabel, type NoteTab } from "../lib/workspaceNotes";

type SearchNote = Note & { match_alias?: string };

export interface PaletteAction {
  id: string;
  title: string;
  icon: LucideIcon;
  keywords: string;
  shortcut?: string;
  run: () => void;
}
type Item =
  | { group: string; action: PaletteAction }
  | { group: string; notebook: Notebook }
  | { group: string; note: NoteTab & { attachment_names?: string[] }; excerpt?: string; block?: string };

function itemKey(item: Item) {
  if ("action" in item) return "action-" + item.action.id;
  if ("notebook" in item) return "notebook-" + item.notebook.id;
  return "note-" + item.note.id;
}

export function CommandPalette({
  notes,
  recent,
  notebooks,
  archived = [],
  actions,
  newTab,
  onOpen,
  onOpenNotebook,
  onAdvancedSearch,
  onClose,
}: {
  notes: Note[];
  recent: NoteTab[];
  notebooks: Notebook[];
  archived?: string[];
  actions: PaletteAction[];
  newTab: boolean;
  onOpen: (id: string, block: string | undefined, beside: boolean) => void;
  onOpenNotebook?: (book: Notebook) => void;
  onAdvancedSearch?: (query: string) => void;
  onClose: () => void;
}) {
  useLocale();
  const [query, setQuery] = useState("");
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [found, setFound] = useState<{
    query: string;
    notes: SearchNote[];
    error?: string;
  } | null>(null);
  const [retry, setRetry] = useState(0);
  const [includeArchived,setIncludeArchived]=useState(false);
  const archiveIds=useMemo(()=>{
    const ids=new Set(archived), children=new Map<string,string[]>();
    for(const b of notebooks)if(b.parent_id){const list=children.get(b.parent_id)||[];list.push(b.id);children.set(b.parent_id,list);}
    const queue=[...ids];for(let i=0;i<queue.length;i++)for(const child of children.get(queue[i])||[])if(!ids.has(child)){ids.add(child);queue.push(child);}
    return ids;
  },[notebooks,archived]);
  const archiveKey = [...archiveIds].sort().join(",");
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const pendingOpen = useRef<{ term: string; beside: boolean; key: string | null } | null>(null);
  const commandsOnly = query.trimStart().startsWith(">");
  const term = (commandsOnly ? query.trimStart().slice(1) : query).trim();
  const needle = term.toLocaleLowerCase();
  const searching = Boolean(term) && !commandsOnly && found?.query !== term;
  useEffect(() => {
    input.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (!term || commandsOnly) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await api<{ notes: SearchNote[]; offline?: boolean }>(
          "/search?" +
            new URLSearchParams({
              q: term,
              limit: "30",
              context: "blocks",
              ...(includeArchived ? {include_archived:"true"} : {}),
            }),
          { signal: controller.signal },
        );
        if (!response.offline) {
          try {
            const links = await api<{ resolved: { name: string; id: string; title: string }[] }>(
              "/links/resolve?names=" + encodeURIComponent(JSON.stringify([term])),
              { signal: controller.signal },
            );
            const alias = links.resolved.find(item => item.name === term && item.title !== term);
            if (alias) {
              let matched = response.notes.find(note => note.id === alias.id);
              if (!matched) {
                const exact = await api<{ notes: SearchNote[] }>(
                  "/search?" + new URLSearchParams({ q: alias.id, limit: "1", context: "blocks" }),
                  { signal: controller.signal },
                );
                matched = exact.notes.find(note => note.id === alias.id);
              }
              if (matched && !matched.trashed && (includeArchived || !archiveIds.has(matched.notebook_id)))
                response.notes = [{ ...matched, match_alias: term }, ...response.notes.filter(note => note.id !== alias.id)].slice(0, 30);
            }
          } catch (reason) {
            if (controller.signal.aborted) return;
            if (!response.notes.length) throw reason;
          }
        }
        if (!controller.signal.aborted)
          setFound({ query: term, notes: response.notes });
      } catch (reason) {
        if (!controller.signal.aborted)
          setFound({ query: term, notes: [], error: reason instanceof Error ? reason.message : uiText("搜尋失敗") });
      }
    }, 90);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term, commandsOnly, retry, includeArchived, archiveKey]);

  const items = useMemo(() => {
    const rows: Item[] = [];
    const byId = new Map(notes.map((n) => [n.id, n]));
    if (!commandsOnly) {
      if (term) {
        const local = notes.filter(
          (n) =>
            !n.trashed && (includeArchived || !archiveIds.has(n.notebook_id)) &&
            (n.title + " " + n.excerpt).toLocaleLowerCase().includes(needle),
        );
        const matches =
          found?.query === term && !found.error ? found.notes : local;
        const rank = (n: SearchNote) =>
          n.title.toLocaleLowerCase() === needle
            ? 0
            : n.match_alias?.toLocaleLowerCase() === needle
              ? 0.5
            : n.title.toLocaleLowerCase().startsWith(needle)
              ? 1
              : n.title.toLocaleLowerCase().includes(needle)
                ? 2
                : 3;
        for (const note of [...matches]
          .sort((a, b) => rank(a) - rank(b))
          .slice(0, 30))
          rows.push({
            group: "筆記",
            note,
            excerpt: note.kind === "database" && !note.expenseTarget ? undefined : listExcerpt(note, note.match_excerpt),
            block: note.match_block,
          });
        if (onOpenNotebook) {
          for (const nb of notebooks
            .filter((b) => !b.page && !b.virtualPage && (includeArchived || !archiveIds.has(b.id) || archived.includes(b.id)) && b.name.toLocaleLowerCase().includes(needle))
            .slice(0, 8))
            rows.push({ group: "筆記本", notebook: nb });
        }
      } else {
        const groups: [string, NoteTab[]][] = [
          ["最近開啟", recent],
          ["最近更新", notes],
        ];
        const seen = new Set<string>();
        for (const [group, groupNotes] of groups) {
          for (const n of groupNotes) {
            const note = byId.get(n.id) || n;
            if (group === "最近更新" && note.notionRole && note.notionRole !== "page") continue;
            if (seen.has(n.id) || ("trashed" in note && note.trashed)) continue;
            rows.push({ group, note });
            seen.add(n.id);
            if (rows.length >= 5) break;
          }
          if (rows.length >= 5) break;
        }
      }
    }
    const matchedActions = actions.filter(
      (a) =>
        !term ||
        (a.title + " " + a.keywords).toLocaleLowerCase().includes(needle),
    );
    for (const action of term || commandsOnly
      ? matchedActions
      : matchedActions.slice(0, 4))
      rows.push({ group: "指令", action });
    return rows;
  }, [recent, notes, notebooks, actions, commandsOnly, term, needle, found, onOpenNotebook, includeArchived, archiveIds, archived]);
  const selected = items.length ? Math.max(0, items.findIndex(item => itemKey(item) === activeKey)) : -1;
  useEffect(() => {
    list.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [selected, query]);

  function choose(item: Item, beside = false) {
    pendingOpen.current = null;
    onClose();
    if ("action" in item) item.action.run();
    else if ("notebook" in item) onOpenNotebook?.(item.notebook);
    else onOpen(item.note.id, item.block, beside || newTab);
  }

  function activate(item: Item | undefined, beside: boolean) {
    if (searching && (!item || "note" in item)) {
      pendingOpen.current = { term, beside, key: item ? itemKey(item) : null };
    } else if (item) choose(item, beside);
  }

  useEffect(() => {
    const pending = pendingOpen.current;
    if (!pending || pending.term !== term || found?.query !== term) return;
    pendingOpen.current = null;
    const item = pending.key ? items.find(item => itemKey(item) === pending.key) : items[0];
    if (item && (!found.error || pending.key)) choose(item, pending.beside);
  }, [term, found, items]);

  return (
    <>
      <div className="command-search">
        <Search size={19} aria-hidden="true" />
        <input
          ref={input}
          data-initial-focus
          aria-label={uiText("搜尋與指令")}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          role="combobox"
          aria-expanded="true"
          aria-autocomplete="list"
          aria-controls={id}
          aria-activedescendant={
            selected >= 0 ? id + "-" + selected : undefined
          }
          value={query}
          onChange={(e) => {
            pendingOpen.current = null;
            setQuery(e.target.value);
            setActiveKey(null);
            if (list.current) list.current.scrollTop = 0;
          }}
          onKeyDown={(e) => {
            if (isComposingKey(e.nativeEvent)) return;
            if (
              (e.key === "ArrowDown" || e.key === "ArrowUp") &&
              items.length
            ) {
              e.preventDefault();
              pendingOpen.current = null;
              const next = (selected + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
              setActiveKey(itemKey(items[next]));
            } else if (e.key === "Enter") {
              e.preventDefault();
              activate(searching && !activeKey ? undefined : items[selected], e.metaKey || e.ctrlKey);
            }
          }}
        />
        {onAdvancedSearch && !commandsOnly && <details className="command-search-options"><summary aria-label={uiText("搜尋選項")} title={uiText("搜尋選項")}><SlidersHorizontal size={18}/></summary><div className="command-advanced-search">{!!term&&<button type="button" aria-pressed={includeArchived} className={includeArchived?"active":""} onClick={()=>{setFound(null);setActiveKey(null);setIncludeArchived(value=>!value);}}>{includeArchived?"✓ ":""}{uiText("包含封存")}</button>}<button type="button" onClick={() => { onClose(); onAdvancedSearch(term); }}>{uiText("搜尋條件與附件 →")}</button></div></details>}
        <button
          aria-label={uiText("關閉搜尋")}
          className="command-dismiss"
          onClick={onClose}
        >
          <span>Esc</span>
          <X size={17} />
        </button>
      </div>

      <div
        className="command-results"
        data-query={!!term}
        id={id}
        ref={list}
        role="listbox"
        aria-label={uiText("搜尋結果")}
        aria-busy={searching}
      >
        {items.map((item, i) => {
          const action = "action" in item ? item.action : undefined;
          const matchedNotebook = "notebook" in item ? item.notebook : undefined;
          const note = "note" in item ? item.note : undefined;
          const Icon = action?.icon || (matchedNotebook ? Folder : kindIcons[note!.kind]);
          const title = action?.title || matchedNotebook?.name || note?.title || uiText("未命名");
          const rawSubtitle = "excerpt" in item ? item.excerpt || "" : "";
          let shared = 0;
          while (shared < title.length && shared < rawSubtitle.length && title[shared] === rawSubtitle[shared]) shared++;
          const subtitle = shared >= 12 ? rawSubtitle.slice(shared).replace(/^[\s，,。.;；:：…]+/, "") : rawSubtitle;
          const colliding = note && items.filter(other => "note" in other && other.note.title === note.title).length > 1;
          const files = colliding ? note?.attachment_names || [] : [];
          const updated = note?.updated_at ? new Date(note.updated_at) : null;
          const dateLabel = updated && !Number.isNaN(updated.valueOf())
            ? updated.toLocaleString(getFormatLocale(), { month:"short", day:"numeric", hour:"2-digit", minute:"2-digit" }) : "";
          const identity = [...files, dateLabel].filter(Boolean).join(" · ");
          const notebook =
            note && notebooks.find((n) => n.id === note.notebook_id);
          return (
            <div
              key={itemKey(item)}
              role="presentation"
            >
              {items[i - 1]?.group !== item.group && (
                <div className="command-group-title" aria-hidden="true">
                  {uiText(item.group)}
                </div>
              )}
              <button
                type="button"
                role="option"
                tabIndex={-1}
                aria-label={title + (identity ? "，" + identity : "") + (notebook ? "，" + notebook.name : "")}
                title={title}
                aria-selected={i === selected}
                id={id + "-" + i}
                className={"command-row" + (i === selected ? " active" : "")}
                data-result-kind={note ? "note" : matchedNotebook ? "notebook" : "action"}
                onMouseMove={() => setActiveKey(itemKey(item))}
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => activate(item, e.metaKey || e.ctrlKey)}
              >
                <span className="command-glyph">
                  <NoteIcon icon={note?.icon} fallback={<Icon size={16} aria-hidden="true" />} />
                </span>
                <span className="result-copy">
                  <strong>
                    <Highlight text={title} query={term} />
                  </strong>
                  {subtitle && !files.length && (
                    <small>
                      <Highlight text={subtitle} query={term} />
                    </small>
                  )}
                  {files.length > 0 && <small className="result-files"><Paperclip size={13} aria-hidden="true"/><span>{files.join(" · ")}</span></small>}
                  {(notebook || dateLabel) && <small className="result-notebook">{notebook && <span>{notebook.name}</span>}{dateLabel && <time dateTime={note?.updated_at}>{dateLabel}</time>}</small>}
                </span>
                {action?.shortcut ? (
                  <kbd>{shortcutLabel(action.shortcut)}</kbd>
                ) : (
                  <ArrowUpRight size={13} />
                )}
              </button>
            </div>
          );
        })}
      </div>
      {!commandsOnly && found?.query === term && found.error ? (
        <div className="inline-error" role="alert">
          <span>{found.error}</span>
          <button onClick={() => { setFound(null); setRetry((value) => value + 1); }}>{uiText("重試")}</button>
        </div>
      ) : !items.length && (
        <p className="palette-empty" role="status">
          {!commandsOnly && term && found?.query !== term ? uiText("搜尋中…") : uiText("沒有符合的項目")}
        </p>
      )}
      <div className="palette-footer" aria-hidden="true">
        <span>
          <kbd>↑</kbd>
          <kbd>↓</kbd>{" " + uiText("選擇")}</span>
        <span>
          <CornerDownLeft size={13} />{" " + uiText("開啟")}</span>
        <span>
          <kbd>&gt;</kbd>{" " + uiText("指令")}</span>
      </div>
    </>
  );
}
