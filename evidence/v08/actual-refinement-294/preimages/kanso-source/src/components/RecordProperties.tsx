import { t as uiText, useLocale } from "../lib/i18n";
import { markNewDatabaseRecordEdited } from "../lib/newDatabaseRecord";
import { expenseTargetFromId } from "../lib/expenseNavigation";
import DatabaseOptionPicker, { type EditOptions } from "./DatabaseOptionPicker";
import { choiceTypes, editDatabaseOption, remapOptionValue } from "../../shared/database-options.mjs";
import { DurableDraftStore, type DurableDraftEntry } from "../lib/durableDraftStore";
import { setPendingEdit } from "../lib/collab";
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, Check, ChevronDown, ChevronUp, ListPlus, Pencil, Plus, SlidersHorizontal, X } from "lucide-react";
import { api, type Note } from "../lib/api";
import { CellField, FieldIcon, readCell, relationTitle, type CellValue, type Property, type Row } from "./DatabaseEditor";
import "./RecordProperties.css";
import { DatabaseFiles } from "./DatabaseFileField";
import "./record-layout.css";
import { parsePropertyLinks } from "../lib/propertyLink";
import PropertyLinks from "./PropertyLinks";
import { mergeRelationSelection } from "../../server/database-calculations.mjs";
import { mergeDatabaseProperty } from "../../server/database-property-merge.mjs";
import RecordPropertyEditor from "./RecordPropertyEditor";

type RecordProperty = Property & {
  relationPages?: Record<string, string>;
  sourceDatabase?: { id: string; title: string };
};
type RecordData = {
  databaseId: string;
  locked?: boolean;
  row: Row;
  properties: RecordProperty[];
  titles: Record<string, string>;
  dependencies: string[];
  pageLayout?: { mode?: string; hideEmpty?: boolean; showIcons?: boolean; fullWidth?: boolean; propertyOrder?: string[]; hiddenProperties?: string[]; pinnedProperties?: string[]; groups?: { id: string; name: string; properties: string[] }[] };
};
type Props = { note: Note; visible?: boolean; onOpenNote: (id: string) => void; flushRef?: MutableRefObject<(() => Promise<void>) | null>; discardRef?: MutableRefObject<(() => Promise<void>) | null> };
type FieldDraft = { value: CellValue; previous?: CellValue };
type RecordDraft = { editing: string; fields: Record<string, FieldDraft> };
const computed = new Set(["formula", "rollup", "created_time", "last_edited_time", "created_by", "last_edited_by", "unique_id"]);
const emptyRecord = (note: Note): RecordData => ({ databaseId: "", row: { id: note.id, noteId: note.id, title: note.title }, properties: [], titles: {}, dependencies: [note.id] });
const filled = (value: CellValue) => value !== null && value !== undefined && value !== "" && (!Array.isArray(value) || value.length > 0);

function useRecordDisclosure(noteId: string, field: string) {
  const [expanded, setExpanded] = useState(() => {
    const saved = history.state?.recordDisclosure;
    return saved?.noteId === noteId && saved.fields.includes(field);
  });
  function toggle() {
    const saved = history.state?.recordDisclosure;
    const fields = new Set<string>(saved?.noteId === noteId ? saved.fields : []);
    if (expanded) fields.delete(field);
    else fields.add(field);
    history.replaceState({ ...history.state, recordDisclosure: { noteId, fields: [...fields] } }, "");
    setExpanded(!expanded);
  }
  return [expanded, toggle] as const;
}

function RelationLinks({ noteId, field, ids, names, onOpenNote }: {
  noteId: string; field: RecordProperty; ids: string[]; names: Map<string, string>; onOpenNote: Props["onOpenNote"];
}) {
  useLocale();
  const [expanded, toggle] = useRecordDisclosure(noteId, "relation:" + field.id);
  const limit = 3;
  function pageLink(id: string, label: string, key: string, title = label) {
    const expense = expenseTargetFromId(id);
    const href = "/?" + new URLSearchParams(expense ? { note: expense.databaseId, expense: expense.rowId } : { note: id });
    return <a key={key} href={href} title={title} aria-label={title} onClick={(event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      onOpenNote(id);
    }}>{label}</a>;
  }
  return <span className="record-links">
    {(expanded ? ids : ids.slice(0, limit)).map((id) => {
      const label = relationTitle(id, field, field.relationLabels?.[id] || names.get(id));
      const page = field.relationPages?.[id], external = field.relationUrls?.[id];
      const details=field.relationDetails?.[id]?.map((item:any)=><small key={item.id} title={item.name}>{readCell(item.value,item,names)}</small>);
      if (page) return <span key={id} className="record-related-page">{pageLink(page, label, id)}{details}</span>;
      if (external) return <a key={id} href={external} title={label} target="_blank" rel="noreferrer">
        {label}<ArrowUpRight size={12} aria-hidden="true" />
      </a>;
      return <span key={id}>{label}</span>;
    })}
    {ids.length > limit && <button type="button" className="record-more-links" aria-expanded={expanded}
      aria-label={expanded ? uiText("收合") + field.name : uiText("展開其餘 ") + (ids.length - limit) + uiText(" 筆") + field.name}
      onClick={toggle}>{expanded ? uiText("收合") : "＋" + (ids.length - limit)}</button>}
    {field.sourceDatabase && pageLink(field.sourceDatabase.id, field.sourceDatabase.title, "source-" + field.sourceDatabase.id,
      uiText("開啟來源資料庫 ") + field.sourceDatabase.title)}
  </span>;
}

function FieldValue({ field, row, names, onOpenNote }: { field: RecordProperty; row: Row; names: Map<string, string>; onOpenNote: Props["onOpenNote"] }) {
  useLocale();
  const value = row[field.id];
  if (!filled(value)) return <span className="record-empty">{uiText("空白")}</span>;
  if (field.type === "relation") {
    const ids = Array.isArray(value) ? value.map(String) : [String(value)];
    return <RelationLinks noteId={row.noteId || row.note_id || row.id} {...{ field, ids, names, onOpenNote }} />;
  }
  if (field.type === "files") return <DatabaseFiles value={value}/>;
  const text = String(value);
  if (field.type === "url" || field.type === "text") {
    const links = parsePropertyLinks(value);
    if (links.length) return <PropertyLinks links={links} label={field.name}/>;
  }
  if (field.type === "email") return <a href={"mailto:" + text}>{text}</a>;
  if (field.type === "phone_number") return <a href={"tel:" + text}>{text}</a>;
  const display = readCell(value, field, names);
  if (["date", "created_time", "last_edited_time"].includes(field.type) && typeof display === "string")
    return <>{display.split(" → ").map((part, index) => <Fragment key={index}>{index > 0 && " → "}<span className="record-scalar">{part}</span></Fragment>)}</>;
  if (typeof value === "number") return <span className="record-scalar">{display}</span>;
  return <>{display}</>;
}

function RecordFields({ note, onOpenNote, storage, initialDraft, flushRef, discardRef, visible: isVisible = true }: Props & {
  storage: DurableDraftStore<RecordDraft>; initialDraft?: DurableDraftEntry<RecordDraft>;
}) {
  useLocale();
  const [data, setData] = useState<RecordData | null>(null);
  const [schema, setSchema] = useState<{ property: Property; properties: Property[]; base: Property | null; ownerId: string; sourceTitle?: string } | null>(null);
  const [schemaLoading, setSchemaLoading] = useState(false);
  const schemaVisible = useRef(isVisible);
  schemaVisible.current = isVisible;
  useEffect(() => { if (!isVisible) setSchema(null); }, [isVisible]);
  const [expanded, toggleFields] = useRecordDisclosure(note.id, "all");
  const anchor = useRef<HTMLSpanElement>(null);
  const [detailHost, setDetailHost] = useState<HTMLElement | null>(null);
  const [controlHost, setControlHost] = useState<HTMLElement | null>(null);
  const [narrow, setNarrow] = useState(() => matchMedia("(max-width:760px)").matches);
  useEffect(() => {
    const media = matchMedia("(max-width:760px)");
    const changed = () => setNarrow(media.matches);
    media.addEventListener("change", changed);
    return () => media.removeEventListener("change", changed);
  }, []);
  useLayoutEffect(() => {
    const workspace = anchor.current?.closest<HTMLElement>(".note-workspace");
    if (!workspace) return;
    const pane = workspace.closest(".secondary-pane") || workspace.closest(".content-workspace");
    setControlHost(pane?.querySelector(".record-property-controls") || null);
    workspace.classList.toggle("record-full-width", !!data?.pageLayout?.fullWidth);
    let host: HTMLElement | null = null;
    const place = () => {
      const split = data?.pageLayout?.mode === "split" && workspace.clientWidth >= 760;
      workspace.classList.toggle("record-layout-split", split);
      if (split && !host) {
        host = document.createElement("aside");
        host.className = "record-details-host";
        host.setAttribute("aria-label", "詳細屬性");
        workspace.append(host);
        setDetailHost(host);
      } else if (!split && host) {
        host.remove(); host = null; setDetailHost(null);
      }
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(workspace);
    return () => {
      observer.disconnect(); host?.remove(); setDetailHost(null);
      workspace.classList.remove("record-layout-split", "record-full-width");
    };
  }, [data?.pageLayout?.mode, data?.pageLayout?.fullWidth]);

  const recovered = useRef(initialDraft);
  const resumeChoices = useRef(Boolean(initialDraft));
  const drafts = useRef<Record<string, FieldDraft>>(initialDraft?.data.fields || {});
  const [editing, setEditing] = useState(initialDraft?.data.editing || "");
  const previousRelation = useRef<CellValue | undefined>(drafts.current[editing]?.previous);
  const [draft, setDraft] = useState<CellValue>(drafts.current[editing]?.value ?? null), [saving, setSaving] = useState(false);
  const [error, setError] = useState(""), [draftError, setDraftError] = useState(""), [retry, setRetry] = useState(0);
  const revision = useRef(0), mounted = useRef(true);
  const pendingSave = useRef<Promise<void> | null>(null);
  const originalFields = useRef(new Map<string, CellValue>());
  const discarding = useRef(false);
  async function retainDrafts(field = editing) {
    const currentRevision = ++revision.current, keys = Object.keys(drafts.current);
    try {
      if (keys.length) await storage.write({ editing: drafts.current[field] ? field : keys[0], fields: drafts.current });
      else await storage.discard();
      if (recovered.current) { await storage.acknowledge([recovered.current]); recovered.current = undefined; }
      if (mounted.current && revision.current === currentRevision) {
        setDraftError("");
        setPendingEdit("record:" + note.id, keys.length ? "draft" : undefined);
      }
      return true;
    } catch {
      if (mounted.current && revision.current === currentRevision) {
        setDraftError(uiText("草稿尚未保留，請重試或儲存。")); setPendingEdit("record:" + note.id, "error");
      }
      return false;
    }
  }
  useEffect(() => {
    mounted.current = true;
    if (initialDraft) void retainDrafts();
    return () => { mounted.current = false; setPendingEdit("record:" + note.id); };
  }, [note.id]);
  function changeDraft(field: string, value: CellValue) {
    setDraft(value);
    drafts.current = { ...drafts.current, [field]: { value, previous: previousRelation.current } };
    void retainDrafts(field);
  }
  async function discard() {
    const { [editing]: removed, ...rest } = drafts.current;
    drafts.current = rest;
    if (await retainDrafts()) setEditing("");
  }
  const endpoint = "/notes/" + encodeURIComponent(note.id) + "/record-properties";

  useEffect(() => {
    let request: AbortController | undefined;
    let dependencies = [note.id, ...(note.record ? [note.record.databaseId] : [])];
    function load() {
      request?.abort();
      const controller = new AbortController();
      request = controller;
      // A complete ordinary page has no record fields to fetch. Its downloaded
      // content is the source of truth while the workspace is offline.
      if (!navigator.onLine && !note.record && !note.content?.pageProperties) {
        setData(emptyRecord(note)); setError(""); return;
      }
      api<RecordData>(endpoint, { signal: controller.signal }).then(async (value) => {
        if (controller.signal.aborted) return;
        dependencies = value.dependencies;
        let confirmed = false;
        for (const [id, draft] of Object.entries(drafts.current)) {
          const property = value.properties.find(item => item.id === id);
          if (!property) continue;
          const current = value.row[id];
          const intended = property.type === "relation"
            ? mergeRelationSelection(property, current, draft.value, draft.previous)
            : draft.value;
          if (JSON.stringify(intended ?? "") === JSON.stringify(current ?? "")) {
            delete drafts.current[id]; confirmed = true;
          }
        }
        const confirmedSnapshots = (await storage.entries()).filter(entry => entry.key === storage.legacy.key && Object.entries(entry.data.fields).every(([id,draft]) => {
          const property = value.properties.find(item => item.id === id);
          if (!property) return false;
          const current = value.row[id];
          const intended = property.type === "relation" ? mergeRelationSelection(property,current,draft.value,draft.previous) : draft.value;
          return JSON.stringify(intended ?? "") === JSON.stringify(current ?? "");
        }));
        await storage.acknowledge(confirmedSnapshots);
        if (controller.signal.aborted) return;
        if (confirmed) {
          await retainDrafts();
          setEditing(field => drafts.current[field] ? field : "");
        }
        if (controller.signal.aborted) return;
        setData(value);
        setError("");
        if (resumeChoices.current) {
          resumeChoices.current = false;
          // Choosing an option already submits it; text drafts still wait for Save.
          for (const [id, draft] of Object.entries(drafts.current)) {
            if (!mounted.current || value.locked) break;
            if (!choiceTypes.includes(value.properties.find(property => property.id === id)?.type || "")) continue;
            await saveField(id, draft.value, draft.previous, true);
          }
        }
      }).catch((reason) => {
        if (controller.signal.aborted) return;
        if (reason.status === 404 && !note.record) { setData(emptyRecord(note)); setError(""); }
        else setError(reason.message);
      });
    }
    function changed(event: Event) {
      const detail = (event as CustomEvent).detail;
      if (dependencies.includes(detail?.id) || detail?.recordVisibilityChanged?.some((id: string) => dependencies.includes(id))) load();
    }
    const refresh = () => load();
    const online = () => { resumeChoices.current = true; load(); };
    load();
    window.addEventListener("kanso:note", changed);
    window.addEventListener("kanso:refresh", refresh);
    window.addEventListener("online", online);
    return () => {
      request?.abort();
      window.removeEventListener("kanso:note", changed);
      window.removeEventListener("kanso:refresh", refresh);
      window.removeEventListener("online", online);
    };
  }, [endpoint, retry, note.record?.databaseId, Boolean(note.content?.pageProperties)]);

  async function persistField(field: string, value: CellValue, previous?: CellValue) {
    if (note.record) return api<RecordData>(endpoint + "/" + encodeURIComponent(field), {
      method: "PATCH", body: JSON.stringify({ value, previousValue: previous }),
    });
    const current = await api<Note>("/notes/" + encodeURIComponent(note.id));
    const saved = current.content.pageProperties;
    const property = saved?.properties?.find((item: Property) => item.id === field);
    if (!property) throw new Error(uiText("此屬性已移除，請重新開啟筆記。"));
    const updated = property?.type === "relation" ? mergeRelationSelection(property, saved.row[field], value, previous) : value;
    await api<Note>("/notes/" + encodeURIComponent(note.id), {
      method: "PATCH", body: JSON.stringify({ content: { pageProperties: {
        ...saved, row: { ...saved.row, [field]: updated },
      } } }),
    });
    return api<RecordData>(endpoint);
  }
  async function saveField(field: string, value: CellValue, previous?: CellValue, direct=false) {
    if (!field || discarding.current) return;
    if (pendingSave.current) await pendingSave.current;
    if (discarding.current) return;
    if (discardRef && !originalFields.current.has(field)) originalFields.current.set(field, structuredClone(data?.row[field] ?? null));
    const operation = (async () => {
      setSaving(true);
      if(direct) {
        drafts.current={...drafts.current,[field]:{value,previous}};
        setEditing(field);setDraft(value);
      }
      await retainDrafts(field);
      markNewDatabaseRecordEdited(note.id);
      try {
        const next = await persistField(field,value,previous);
        setData(next);
        if (!drafts.current[field] || JSON.stringify(drafts.current[field].value) === JSON.stringify(value)) {
          const { [field]: saved, ...rest } = drafts.current;
          drafts.current = rest;
          if (await retainDrafts(field)) setEditing(current => current === field ? "" : current);
        }
        setError("");
      } catch (reason) {
        const message=(reason as { offline?: boolean }).offline ? uiText("目前離線，草稿已保留。連線後請再試一次。") : reason instanceof Error ? reason.message : uiText("儲存失敗");
        setError(message);
        setPendingEdit("record:" + note.id, "error");
        throw new Error(message);
      } finally { setSaving(false); }
    })();
    pendingSave.current = operation;
    try { await operation; }
    catch (reason) { if (direct) throw reason; }
    finally { if (pendingSave.current === operation) pendingSave.current = null; }
  }
  useLayoutEffect(() => {
    if (!flushRef) return;
    const flush = async () => {
      if (pendingSave.current) await pendingSave.current;
      while (Object.keys(drafts.current).length) {
        const [field, value] = Object.entries(drafts.current)[0];
        await saveField(field, value.value, value.previous, true);
      }
    };
    flushRef.current = flush;
    return () => { if (flushRef.current === flush) flushRef.current = null; };
  });
  useLayoutEffect(() => {
    if (!discardRef) return;
    const discardAll = async () => {
      discarding.current = true;
      resumeChoices.current = false;
      try {
        // A submitted field must settle before its original value is restored.
        await pendingSave.current?.catch(() => {});
        drafts.current = {};
        if (!await retainDrafts("")) throw new Error(uiText("欄位草稿尚未移除，請重試捨棄。"));
        setEditing("");
        let current = originalFields.current.size ? await api<RecordData>(endpoint) : data;
        for (const [field, value] of originalFields.current) {
          current = await persistField(field, value, current?.row[field]);
          setData(current);
        }
        originalFields.current.clear();
        setError("");
      } finally { discarding.current = false; }
    };
    discardRef.current = discardAll;
    return () => { if (discardRef.current === discardAll) discardRef.current = null; };
  });
  async function save() { await saveField(editing,draft,previousRelation.current); }
  const editOptions: EditOptions = async (property,edit) => {
    if(note.record){
      await api("/notes/"+encodeURIComponent(data!.databaseId)+"/database-properties/"+encodeURIComponent(property.id)+"/options",{method:"PATCH",body:JSON.stringify(edit)});
    }else{
      const current=await api<Note>("/notes/"+encodeURIComponent(note.id));
      const saved=current.content.pageProperties;
      const original=saved.properties.find((field:Property)=>field.id===property.id);
      const next=editDatabaseOption(original,edit);
      await api("/notes/"+encodeURIComponent(note.id),{method:"PATCH",body:JSON.stringify({content:{pageProperties:{
        ...saved,properties:saved.properties.map((field:Property)=>field.id===property.id?next:field),
        row:{...saved.row,[property.id]:remapOptionValue(saved.row[property.id],edit)},
      }}})});
    }
    const next=await api<RecordData>(endpoint);
    setData(next);
    const updated=next.properties.find(field=>field.id===property.id);
    if(!updated)throw new Error(uiText("欄位不存在"));
    return updated;
  };

  async function openSchema(field?: Property) {
    if (!schemaVisible.current || schemaLoading || !data || data.locked) return;
    setSchemaLoading(true); setError("");
    try {
      const ownerId = data?.databaseId || note.id;
      const owner = await api<Note>("/notes/" + encodeURIComponent(ownerId));
      const properties: Property[] = data?.databaseId ? owner.content.properties || [] : owner.content?.pageProperties?.properties || [];
      const base = field ? properties.find(property => property.id === field.id) : null;
      if (field && !base) throw new Error(uiText("此屬性已移除，請重新開啟筆記。"));
      if (mounted.current && schemaVisible.current) setSchema({
        property: structuredClone(base || { id: crypto.randomUUID(), name: "", type: "text" }),
        properties, base: base || null, ownerId, sourceTitle: data?.databaseId ? owner.title : undefined,
      });
    } catch (reason) { if (mounted.current && schemaVisible.current) setError(reason instanceof Error ? reason.message : uiText("無法開啟屬性")); }
    finally { if (mounted.current) setSchemaLoading(false); }
  }
  async function saveSchema(property: Property | null) {
    if (!schema) return;
    if (pendingSave.current) await pendingSave.current;
    const id = schema.property.id;
    if (data?.databaseId) {
      await api("/notes/" + encodeURIComponent(schema.ownerId) + "/database-properties/" + encodeURIComponent(id), {
        method: property ? "PATCH" : "DELETE", body: JSON.stringify(property ? { property, base: schema.base } : { base: schema.base }),
      });
    } else {
      const current = await api<Note>("/notes/" + encodeURIComponent(note.id));
      const saved = current.content?.pageProperties || { properties: [], row: { id: note.id, noteId: note.id, title: current.title } };
      const original = saved.properties.find((field: Property) => field.id === id) || null;
      const merged = mergeDatabaseProperty(schema.base, property, original);
      if (merged.conflicts.length) throw new Error(uiText("此屬性剛被修改，請取消後重新開啟。"));
      const properties = saved.properties.filter((field: Property) => field.id !== id);
      if (merged.property) {
        const at = saved.properties.findIndex((field: Property) => field.id === id);
        properties.splice(at < 0 ? properties.length : at, 0, merged.property);
      }
      await api("/notes/" + encodeURIComponent(note.id), {
        method: "PATCH", body: JSON.stringify({ content: { pageProperties: { ...saved, properties } } }),
      });
    }
    if (!property) {
      delete drafts.current[id];
      originalFields.current.delete(id);
      if (editing === id) setEditing("");
      await retainDrafts();
    }
    const next = await api<RecordData>(endpoint);
    if (mounted.current) {
      setData(next); setError("");
      if (property && !expanded) toggleFields();
    }
    markNewDatabaseRecordEdited(note.id);
  }

  const displayRow: Row = { ...(data?.row || { id: note.id }), ...Object.fromEntries(Object.entries(drafts.current).map(([id, field]) => [id, field.value])) };
  const names = new Map(Object.entries(data?.titles || {}));
  const layout = data?.pageLayout || {};
  const configured = Object.keys(layout).length > 0;
  const hidden = new Set(layout.hiddenProperties || []), pinnedIds = new Set(layout.pinnedProperties || []);
  const order = layout.propertyOrder || [];
  const fields = (data?.properties || []).filter(field => field.id === editing || !hidden.has(field.id) && field.relationVisibility !== "hide" && (field.relationVisibility !== "hide_empty" || filled(displayRow[field.id])) && (!layout.hideEmpty || field.relationVisibility === "always" || pinnedIds.has(field.id) || filled(displayRow[field.id]))).sort((a,b) => {
    const ai=order.indexOf(a.id),bi=order.indexOf(b.id);
    return (ai<0?10000:ai)-(bi<0?10000:bi);
  });
  const compact = new Set(fields.slice(0, 6).map(field => field.id));
  const preview = fields.filter(field=>compact.has(field.id)||field.type==="relation"&&(field.relationVisibility||"always")==="always");
  const summary = fields.some(field => pinnedIds.has(field.id))
    ? fields.filter(field => pinnedIds.has(field.id))
    : fields.slice(0, 3);
  const collapsed = fields.filter(field => summary.includes(field) || field.id === editing);
  const hasMoreFields = fields.length > (expanded ? summary : collapsed).length;
  const visible = narrow && !expanded
    ? collapsed
    : configured || expanded ? fields : [...preview,...fields.filter(field => field.id === editing && !preview.includes(field))];
  const pinned = visible.filter(field => pinnedIds.has(field.id));
  const remaining = visible.filter(field => !pinnedIds.has(field.id));
  const assigned = new Set((layout.groups || []).flatMap(group => group.properties));
  const groups = [
    {id:"general",name:"",fields:remaining.filter(field => !assigned.has(field.id))},
    ...(layout.groups || []).map(group => ({...group,fields:remaining.filter(field => group.properties.includes(field.id))})),
  ].filter(group => group.fields.length);
  const message = draftError || error;
  function renderField(field: RecordProperty) {
      const editable = !computed.has(field.type) && field.type !== "button";
      const textLinks = field.type === "text" ? parsePropertyLinks(displayRow[field.id]) : [];
      const separateEdit = (["relation", "url", "email", "phone_number", "files"].includes(field.type) || textLinks.length > 0) && filled(displayRow[field.id]);
      const start = () => {
        const value = displayRow[field.id] ?? "";
        previousRelation.current = drafts.current[field.id]?.previous ?? (field.type === "relation" ? data!.row[field.id] : undefined);
        setEditing(field.id);
        setDraft(value);
        setError("");
      };
      const value = <FieldValue field={field} row={displayRow} names={names} onOpenNote={onOpenNote} />;
      return <div key={field.id} className={"record-property" + (pinnedIds.has(field.id) ? " record-property-pinned" : "")} data-property-id={field.id} data-property-type={field.type}>
        <dt><button type="button" className="record-property-name" aria-label={uiText("設定") + field.name + uiText("屬性")} disabled={data!.locked || schemaLoading}
          onClick={() => void openSchema(field)}>{layout.showIcons !== false && <FieldIcon type={field.type} />}{field.name}</button></dt>
        <dd>{choiceTypes.includes(field.type) ? <>
          <DatabaseOptionPicker property={field} value={displayRow[field.id] ?? ""} record onChange={input=>saveField(field.id,input,undefined,true)} onEdit={data!.locked?undefined:editOptions}/>
          {editing===field.id && !saving && drafts.current[field.id] && <div className="record-choice-draft"><button type="button" onClick={()=>void saveField(field.id,drafts.current[field.id].value,undefined,true).catch(()=>{})}>{uiText("重試儲存")}</button><button type="button" onClick={()=>void discard()}>{uiText("取消")}</button></div>}
        </> : editing === field.id ? <div className="record-field-editor" onKeyDown={(event) => {
          if (event.key === "Escape" && !event.currentTarget.querySelector(":popover-open")) {
            event.preventDefault(); event.stopPropagation();
            if (!saving) void discard();
          }
          if (event.key === "Enter" && !event.nativeEvent.isComposing && !(event.target instanceof HTMLTextAreaElement)) { event.preventDefault(); void save(); }
        }}>
          <CellField rawText attachmentNoteId={note.id} row={{ ...data!.row, [editing]: draft }} property={field} noteNames={names} onChange={(_id, key, input) => changeDraft(key, input)} />
          <button aria-label={uiText("儲存") + field.name} title={uiText("儲存")} disabled={saving} onClick={() => void save()}><Check size={15} /></button>
          <button aria-label={uiText("取消")} title={uiText("取消")} disabled={saving} onClick={() => void discard()}><X size={15} /></button>
        </div> : field.type === "button" ?
          <CellField row={data!.row} property={field} noteNames={names} onChange={() => {}} onAction={async (rowId, propertyId) => {
            try {
              await api("/notes/" + data!.databaseId + "/database-action", { method: "POST", body: JSON.stringify({ rowId, propertyId }) });
              setRetry((count) => count + 1);
            } catch (reason) { setError(reason instanceof Error ? reason.message : uiText("按鈕執行失敗")); }
          }} /> : editable && !separateEdit ?
          <button className="record-field-value" onClick={start} aria-label={uiText("編輯") + field.name}>{value}</button> :
          <>{value}{editable && <button className="record-edit-icon" aria-label={uiText("編輯") + field.name} title={uiText("編輯")} onClick={start}><Pencil size={13} /></button>}</>}
        </dd>
      </div>;

  }
  const content = <div className="record-property-groups">{groups.map(group => <section className="record-property-group" key={group.id} aria-label={group.name || undefined}>
    {group.name && <h3>{group.name}</h3>}<dl>{group.fields.map(renderField)}</dl>
  </section>)}</div>;
  const addProperty = isVisible && !data?.locked && <button type="button" className="record-add-property" aria-label={uiText("新增屬性")} title={uiText("新增屬性")} disabled={!data || schemaLoading} onClick={() => void openSchema()}><ListPlus size={17}/><span>{uiText("新增屬性")}</span></button>;
  return <>
    <span ref={anchor} className="record-layout-anchor" aria-hidden="true"/>
    {(message || visible.length > 0 || (!controlHost && data)) && <section className={"record-properties record-mode-" + (layout.mode || "default") + (narrow ? " record-compact" : "")} data-expanded={expanded || undefined} aria-label={uiText("資料列欄位")}>
      {message && <div role="alert" className="record-property-error">{message}
        {draftError ? <button onClick={() => void retainDrafts()}>{uiText("重試保留草稿")}</button> : !editing && <button onClick={() => setRetry(value => value + 1)}>{uiText("重試")}</button>}
      </div>}
      {!!pinned.length && <dl className="record-pinned-properties">{pinned.map(renderField)}</dl>}
      {detailHost ? createPortal(<div className="record-properties record-detail-properties">{content}</div>,detailHost) : content}
      <div className="record-property-actions">{(visible.length > 0 || !controlHost) && addProperty}
      {!narrow && !configured && fields.length > preview.length && <button className="record-show-fields" aria-expanded={expanded} onClick={() => {
        toggleFields(); setEditing("");
      }}>{expanded ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}{expanded ? uiText("收合屬性") : uiText("顯示全部屬性")}</button>}</div>
    </section>}
    {!visible.length && controlHost && createPortal(addProperty, controlHost)}
    {narrow && controlHost && hasMoreFields && createPortal(
      <button type="button" className="record-property-toggle" aria-label={expanded ? uiText("收合屬性") : uiText("展開屬性")} title={uiText("屬性")} aria-expanded={expanded}
        onClick={() => { toggleFields(); if (expanded) setEditing(""); }}><SlidersHorizontal size={15}/><span>{uiText("屬性")}</span></button>,
      controlHost)}
    {isVisible && schema && <RecordPropertyEditor property={schema.property} properties={schema.properties} existing={Boolean(schema.base)} sourceTitle={schema.sourceTitle}
      onSave={saveSchema} onDelete={() => saveSchema(null)} onClose={() => setSchema(null)} />}
  </>;
}

function RecoverRecordFields(props: Props) {
  useLocale();
  const storage = useMemo(() => new DurableDraftStore<RecordDraft>("record:" + props.note.id), [props.note.id]);
  const [recovery, setRecovery] = useState<{ entry?: DurableDraftEntry<RecordDraft> } | null>(null);
  const [error, setError] = useState(""), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setRecovery(null); setError("");
    void storage.recover().then(entry => { if (active) setRecovery({ entry }); }).catch(() => {
      if (active) { setError(uiText("草稿暫時無法讀取，請重試。")); setPendingEdit("record:" + props.note.id, "error"); }
    });
    return () => { active = false; setPendingEdit("record:" + props.note.id); };
  }, [storage, attempt]);
  if (!recovery) return error ? <section className="record-properties" aria-label={uiText("資料列欄位")}>
    <div role="alert" className="record-property-error">{error}<button onClick={() => setAttempt(value => value + 1)}>{uiText("重試")}</button></div>
  </section> : null;
  return <RecordFields {...props} storage={storage} initialDraft={recovery.entry} />;
}

export default function RecordProperties(props: Props) {
  useLocale();
  return <RecoverRecordFields key={props.note.id + ":" + (props.note.record?.databaseId || "page")} {...props} />;
}
