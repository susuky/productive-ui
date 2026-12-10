import { getLocale } from "../lib/i18n";
import { t as uiText, useLocale } from "../lib/i18n";
import { useEffect, useId, useMemo, useState, type FormEvent } from "react";
import { Link2, X } from "lucide-react";
import { api, type Note, type Notebook } from "../lib/api";
import type { RelationAnchors } from "../lib/knowledgeRelations";

import "./GraphLinkForm.css";

type Selection = { id?: string; text: string };

type Props = {
  notes: Note[];
  notebooks: Notebook[];
  sourceId?: string;
  targetId?: string;
  relation: string;
  initialLabel?: string;
  initialAnchors?: RelationAnchors;
  mode?: "create" | "edit";
  compactSource?: boolean;
  labels: Record<string, string>;
  error?: string;
  onConnect: (source: string, target: string, type: string, label?: string, anchors?: RelationAnchors) => Promise<boolean>;
  onClose: () => void;
};

export default function GraphLinkForm({
  notes,
  notebooks,
  sourceId,
  targetId,
  relation,
  initialLabel = "",
  initialAnchors,
  mode = "create",
  compactSource = false,
  labels,
  error,
  onConnect,
  onClose,
}: Props) {
  useLocale();
  const listId = useId();
  const editing = mode === "edit";
  const [remoteNotes, setRemoteNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState("");
  const [searchResult, setSearchResult] = useState<{ query: string; ids: string[] }>({ query: "", ids: [] });
  const [searchError, setSearchError] = useState("");
  const [searchRetry, setSearchRetry] = useState(0);
  const [draftType, setDraftType] = useState(() => labels[relation] || relation);
  const [draftLabel, setDraftLabel] = useState(initialLabel);
  const [submitError, setSubmitError] = useState("");
  const [activeField, setActiveField] = useState("");
  const [choiceIndex, setChoiceIndex] = useState(0);
  const [anchors, setAnchors] = useState<RelationAnchors>(initialAnchors || {});
  const [showBlocks, setShowBlocks] = useState(Boolean(initialAnchors?.source_block || initialAnchors?.target_block));
  const [blockChoices, setBlockChoices] = useState<{ source: {id: string; label: string}[]; target: {id: string; label: string}[] }>({ source: [], target: [] });
  const [blockError, setBlockError] = useState("");
  useEffect(() => {
    const request = new AbortController();
    const timer = setTimeout(() => {
      const params = new URLSearchParams({ q: search });
      if (!search.trim()) params.set("include", sourceId || targetId || "");
      api<{ nodes: Note[] }>("/graph/search?" + params, { signal: request.signal })
        .then((value) => {
          if (request.signal.aborted) return;
          setRemoteNotes((old) => [...new Map([...old, ...value.nodes].map((node) => [node.id, node])).values()]);
          setSearchResult({ query: search.trim().toLocaleLowerCase(), ids: value.nodes.map(node => node.id) });
          setSearchError("");
        }).catch(() => { if (!request.signal.aborted) setSearchError(uiText("搜尋暫時無法完成，請重試。")); });
    }, search ? 160 : 0);
    return () => { clearTimeout(timer); request.abort(); };
  }, [search, sourceId, targetId, searchRetry]);
  useEffect(() => {
    if (!targetId || targetId === sourceId || notes.some((note) => note.id === targetId)) return;
    const request = new AbortController();
    api<{ nodes: Note[] }>("/graph/search?" + new URLSearchParams({ include: targetId }), { signal: request.signal })
      .then(({ nodes }) => {
        if (!request.signal.aborted) setRemoteNotes((old) => [...new Map([...old, ...nodes].map((node) => [node.id, node])).values()]);
      }).catch(() => { if (!request.signal.aborted) setSearchError(uiText("搜尋暫時無法完成，請重試。")); });
    return () => request.abort();
  }, [targetId, sourceId, notes, searchRetry]);
  const available = useMemo(() => [...new Map([...remoteNotes, ...notes].map((node) => [node.id, node])).values()], [notes, remoteNotes]);
  const choices = useMemo(() => {
    const counts = new Map<string, number>();
    for (const n of available) counts.set(n.title, (counts.get(n.title) || 0) + 1);
    const folders = new Map(notebooks.map((book) => [book.id, book]));
    const used = new Map<string, number>();
    return new Map(available.map((note) => {
      let label = note.title || uiText("未命名");
      if (counts.get(note.title)! > 1) {
        const path: string[] = [];
        const visited = new Set<string>();
        let book = folders.get(note.notebook_id);
        while (book && !visited.has(book.id)) {
          visited.add(book.id);
          path.unshift(book.page?.title || book.name);
          book = folders.get(book.parent_id || "");
        }
        label += " · " + (path.join(" / ") || "未分類");
      }
      const number = (used.get(label) || 0) + 1;
      used.set(label, number);
      return [number > 1 ? label + " · " + number : label, note.id];
    }));
  }, [available, notebooks, getLocale()]);
  const labelsById = useMemo(() => new Map(Array.from(choices, ([label, id]) => [id, label])), [choices]);
  const [source, setSource] = useState<Selection>({ id: sourceId, text: "" });
  const [target, setTarget] = useState<Selection>({ id: targetId, text: "" });
  const [busy, setBusy] = useState(false);
  const from = source.id && labelsById.has(source.id) ? source.id : choices.get(source.text);
  const to = target.id && labelsById.has(target.id) ? target.id : choices.get(target.text);
  useEffect(() => {
    if (!showBlocks) return;
    const request = new AbortController();
    setBlockError("");
    setBlockChoices({ source: [], target: [] });
    const read = async (id?: string) => id && !id.startsWith("coursehub:")
      ? (await api<{ blocks: {id: string; label: string}[] }>("/notes/" + encodeURIComponent(id) + "/connection-blocks", { signal: request.signal })).blocks : [];
    Promise.all([read(from), read(to)]).then(([source, target]) => {
      if (!request.signal.aborted) setBlockChoices({ source, target });
    }).catch(() => { if (!request.signal.aborted) setBlockError(uiText("區塊未能載入，請重新選擇筆記。")); });
    return () => request.abort();
  }, [from, to, showBlocks]);
  const type = Object.keys(labels).find((key) => labels[key] === draftType.trim()) || draftType.trim();
  const sameNote = !!from && from === to;
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || !from || !to || sameNote || !type) return;
    setBusy(true);
    setSubmitError("");
    try {
      if (await onConnect(from, to, type, draftLabel.trim(), anchors)) onClose();
    } catch (cause) {
      setSubmitError(cause instanceof Error ? cause.message : uiText("關係未儲存，請重試。"));
    } finally {
      setBusy(false);
    }
  }
  function field(
    name: string,
    selection: Selection,
    set: (value: Selection) => void,
    suffix: string,
  ) {
    const value = (selection.id && labelsById.get(selection.id)) || selection.text;
    const id = listId + suffix;
    const q = (choices.has(value) ? "" : value.trim()).toLocaleLowerCase();
    // Keep the server's current-query matches and ranking, including saved titles
    // and body text. The accumulated note cache supplies labels, not relevance.
    const options = q && searchResult.query === q
      ? searchResult.ids.map(id => labelsById.get(id)).filter((title): title is string => Boolean(title)).slice(0, 18)
      : [...choices.keys()].filter(title => title.toLocaleLowerCase().includes(q)).slice(0, 18);
    const isOpen = activeField === suffix && options.length > 0;
    function choose(title: string) {
      const nextId = choices.get(title);
      if (nextId !== selection.id) setAnchors(previous => ({ ...previous, [suffix === "from" ? "source_block" : "target_block"]: "" }));
      set({ id: nextId, text: title }); setActiveField(""); setChoiceIndex(0);
    }
    return (
      <div className="ks-relation-note-picker" onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setActiveField("");
      }}>
        <label htmlFor={id}>{name}</label>
        <input
          id={id}
          role="combobox"
          aria-label={name}
          aria-autocomplete="list"
          aria-controls={id + "-options"}
          aria-expanded={isOpen}
          aria-activedescendant={isOpen ? id + "-option-" + Math.min(choiceIndex, options.length - 1) : undefined}
          autoFocus={editing ? suffix === "from" : suffix === (sourceId ? "to" : "from")}
          data-initial-focus={compactSource && suffix === "to" || undefined}
          value={value}
          placeholder={uiText("搜尋筆記、教材")}
          disabled={busy}
          autoComplete="off"
          onFocus={() => { setActiveField(suffix); setChoiceIndex(0); setSearch(choices.has(value) ? "" : value); }}
          onChange={event => {
            const text = event.currentTarget.value;
            set({ id: choices.get(text), text }); setActiveField(suffix); setChoiceIndex(0);
            setAnchors(previous => ({ ...previous, [suffix === "from" ? "source_block" : "target_block"]: "" }));
            if (!choices.has(text)) setSearch(text);
          }}
          onKeyDown={event => {
            if (isOpen && ["ArrowDown", "ArrowUp"].includes(event.key)) {
              const direction = event.key === "ArrowDown" ? 1 : -1;
              event.preventDefault(); setChoiceIndex(index => (index + direction + options.length) % options.length);
            } else if (isOpen && event.key === "Enter") {
              event.preventDefault(); choose(options[Math.min(choiceIndex, options.length - 1)]);
            } else if (isOpen && event.key === "Escape") {
              event.preventDefault(); event.stopPropagation(); setActiveField("");
            }
          }}
          required
        />
        {isOpen && <div id={id + "-options"} role="listbox" aria-label={name + uiText("搜尋結果")} className="ks-relation-note-options">
          {options.map((title, index) => <button key={title} id={id + "-option-" + index} type="button"
            role="option" aria-selected={index === choiceIndex} onClick={() => choose(title)}>{title}</button>)}
        </div>}
      </div>
    );
  }
  function blockField(name: string, side: "source" | "target") {
    const key = side === "source" ? "source_block" : "target_block";
    const choices = blockChoices[side];
    const selected = anchors[key] || "";
    return <label>{name}<select aria-label={name} value={selected} disabled={busy}
      onChange={event => {
        const value = event.currentTarget.value;
        setAnchors(previous => ({ ...previous, [key]: value }));
      }}>
      <option value="">{uiText("整篇筆記")}</option>
      {selected && !choices.some(block => block.id === selected) && <option value={selected}>{uiText("原引用區塊")}</option>}
      {choices.map(block => <option key={block.id} value={block.id}>{block.label}</option>)}
    </select></label>;
  }

  return (
    <form
      className="ks-graph-link-form"
      onSubmit={submit}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          if (!busy) onClose();
        }
      }}
      aria-label={editing ? uiText("編輯圖譜關係") : uiText("新增圖譜關係")}
      aria-busy={busy}
    >
      <header>
        <strong>
          <Link2 size={16} />
          {editing ? uiText("編輯關係") : uiText("新增關係")}
        </strong>
        <button type="button" aria-label={editing ? uiText("關閉編輯關係") : uiText("關閉新增關係")} disabled={busy} onClick={onClose}>
          <X size={16} />
        </button>
      </header>
      {compactSource ? <details className="relation-source"><summary>{labelsById.get(source.id || "") || uiText("目前筆記")}</summary>{field(uiText("來源筆記"), source, setSource, "from")}</details> : field(uiText("來源筆記"), source, setSource, "from")}
      {field(uiText("目標筆記"), target, setTarget, "to")}
      {sameNote && <div role="alert" className="inline-error">{uiText("請選擇另一篇筆記。")}</div>}
      <button type="button" className="ks-relation-block-toggle" aria-expanded={showBlocks}
        onClick={() => setShowBlocks(value => !value)}>{showBlocks ? uiText("收合區塊選擇") : uiText("指定區塊")}</button>
      {showBlocks && <div className="ks-relation-block-fields">
        {blockField(uiText("來源區塊"), "source")}{blockField(uiText("目標區塊"), "target")}
        {blockError && <p className="inline-error" role="alert">{blockError}</p>}
      </div>}
      <label>{uiText("關係類型")}<input
          aria-label={editing ? uiText("編輯關係類型") : uiText("新增關係類型")}
          list={listId + "types"}
          required
          disabled={busy}
          value={draftType}
          onChange={(event) => setDraftType(event.currentTarget.value)}
        />
        <datalist id={listId + "types"}>
          {Object.entries(labels).map(([key, label]) => (
            <option key={key} value={label} />
          ))}
        </datalist>
      </label>
      <label>{uiText("關係標籤")}<input
          aria-label={uiText("關係標籤")}
          value={draftLabel}
          placeholder={uiText("選填")}
          disabled={busy}
          onChange={(event) => setDraftLabel(event.currentTarget.value)}
        />
      </label>
      {searchError && <div role="alert" className="inline-error">{searchError}<button type="button" onClick={() => setSearchRetry((value) => value + 1)}>{uiText("重試")}</button></div>}
      {(error || submitError) && <div role="alert" className="inline-error">{error || submitError}</div>}
      <footer className="ks-graph-form-actions">
        <button type="button" disabled={busy} onClick={onClose}>{uiText("取消")}</button>
        <button
          className="primary-button"
          type="submit"
          disabled={busy || !from || !to || sameNote || !type}
        >
          {busy ? uiText("儲存中…") : editing ? uiText("儲存變更") : uiText("建立關係")}
        </button>
      </footer>
    </form>
  );
}
