import { getFormatLocale } from "../lib/i18n";
import { t as uiText, useLocale } from "../lib/i18n";
import { createElement, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Note, NoteKind } from "../lib/api";
import { blockText, documentBlocks } from "../lib/documentOutline";
import { computeLineDiff, type DiffLine } from "../lib/versionDiff";
import { readCell, relationTitle, type Property, type Row } from "./DatabaseEditor";

function ContinuousText({ value }: { value: string }) {
  useLocale();
  if (!value) return <p className="empty-message">{uiText("沒有文字內容")}</p>;
  return <pre tabIndex={0} aria-label={uiText("版本內容")}>{value}</pre>;
}

const shapes: Record<string, string> = {
  get rectangle() { return uiText("矩形"); }, get ellipse() { return uiText("橢圓形"); }, get diamond() { return uiText("菱形"); }, get arrow() { return uiText("箭頭"); }, get line() { return uiText("線段"); }, get freedraw() { return uiText("手繪線條"); },
  get image() { return uiText("圖片"); }, get text() { return uiText("文字"); }, get frame() { return uiText("畫框"); }, get magicframe() { return uiText("畫框"); }, get embeddable() { return uiText("嵌入內容"); }, get iframe() { return uiText("嵌入內容"); },
};
const blockNames: Record<string, string> = {
  get image() { return uiText("圖片"); }, get video() { return uiText("影片"); }, get audio() { return uiText("音訊"); }, get file() { return uiText("檔案"); }, get table() { return uiText("表格"); }, get pageLink() { return uiText("筆記"); }, get databaseView() { return uiText("資料庫"); },
  get blockReference() { return uiText("引用區塊"); }, get htmlEmbed() { return uiText("HTML 文件"); }, get divider() { return uiText("分隔線"); },
};

function serializeForDiff(kind: NoteKind, content: any, names: Map<string, string>, selectedFile?: string): string[] {
  if (!content) return [];
  if (kind === "markdown") return String(content.markdown || "").split("\n");
  if (kind === "html") {
    const files = content.files || {};
    const target = selectedFile && selectedFile in files ? selectedFile : content.entry || Object.keys(files)[0];
    return target ? String(files[target] || "").split("\n") : [];
  }
  if (kind === "database") {
    const fields: Property[] = content.properties?.length ? content.properties : [{ id: "title", type: "title", name: "名稱" }];
    return (content.rows || []).map((row: Row) =>
      fields.map((f) => {
        const v = f.type === "title" ? row.title : row[f.id];
        if (v == null || v === "") return "";
        if (typeof v === "object") return JSON.stringify(v);
        return `${f.name}: ${String(v)}`;
      }).filter(Boolean).join(" | "),
    );
  }
  if (kind === "canvas") {
    return (content.elements || [])
      .filter((e: any) => !e.isDeleted)
      .map((e: any) => {
        const label = e.text || e.name || names.get(e.customData?.noteId) || "";
        return `[${shapes[e.type] || e.type}] ${label}`.trim();
      });
  }
  return Array.from(documentBlocks(content.blocks || [])).map((block) => {
    const props = (block.props || {}) as Record<string, string>;
    if (block.type === "table") {
      const rows = (block.content as { rows?: { cells: unknown[] }[] } | undefined)?.rows || [];
      return rows.map((row) => row.cells.map(blockText).join(" | ")).join("\n") || "表格";
    }
    return (
      blockText(block.content) ||
      props.caption ||
      props.title ||
      props.name ||
      props.formula ||
      props.code ||
      names.get(props.noteId) ||
      blockNames[block.type || ""] ||
      ""
    );
  }).filter((line) => line !== "");
}

function DifferenceLines({ diff }: { diff: DiffLine[] }) {
  useLocale();
  const region = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = region.current;
    if (!node) return;
    const change = node.querySelector<HTMLElement>(".diff-add,.diff-del");
    const reading = node.closest<HTMLElement>(".version-reading") || node;
    const modeHeight = reading.querySelector<HTMLElement>(".version-mode-bar")?.getBoundingClientRect().height || 0;
    reading.scrollTop = change ? change.getBoundingClientRect().top - reading.getBoundingClientRect().top + reading.scrollTop - modeHeight - 12 : 0;
  }, [diff]);
  return <>
    <div ref={region} className="version-diff" tabIndex={0} role="region" aria-label={uiText("版本差異")}>
      {diff.map((line, idx) => (
        <div key={idx} className={"diff-line diff-" + line.type}>
          <span className="diff-sign" aria-hidden="true">{line.type === "add" ? "+" : line.type === "del" ? "−" : " "}</span>
          <span className="diff-text">{line.text || "\u00A0"}</span>
        </div>
      ))}
    </div>
  </>;
}

export default function VersionContent({
  kind,
  content,
  currentContent,
  notes,
}: {
  kind: NoteKind;
  content: any;
  currentContent?: any;
  notes: Note[];
}) {
  useLocale();
  const [viewMode, setViewMode] = useState<"preview" | "diff">("preview");
  const paths = useMemo(() => {
    if (kind !== "html") return [];
    return [...new Set([...Object.keys(content.files || {}), ...Object.keys(currentContent?.files || {})])];
  }, [kind, content, currentContent]);
  const [file, setFile] = useState(() => (paths.includes(content.entry) ? content.entry : paths[0]));
  const names = useMemo(() => new Map(notes.map((note) => [note.id, note.title])), [notes]);
  const elements = useMemo(() => kind === "canvas" ? (content.elements || []).filter((e: any) => !e.isDeleted) : [], [kind, content]);
  const blocks = useMemo(() => kind === "document" ? Array.from(documentBlocks(content.blocks || [])) : [], [kind, content]);
  const diff = useMemo(() => {
    if (viewMode !== "diff" || !currentContent) return [];
    const oldLines = serializeForDiff(kind, content, names, file);
    const newLines = serializeForDiff(kind, currentContent, names, file);
    return computeLineDiff(oldLines, newLines);
  }, [viewMode, kind, content, currentContent, names, file]);
  const addedCount = useMemo(() => diff.filter((d) => d.type === "add").length, [diff]);
  const removedCount = useMemo(() => diff.filter((d) => d.type === "del").length, [diff]);

  const modeBar = currentContent ? (
    <div className="version-mode-bar">
      <div className="segmented" role="group" aria-label={uiText("版本檢視模式")}>
        <button type="button" aria-pressed={viewMode === "preview"} onClick={() => setViewMode("preview")}>{uiText("版本內容")}</button>
        <button type="button" aria-pressed={viewMode === "diff"} onClick={() => setViewMode("diff")}>{uiText("與目前比較")}</button>
      </div>
      {viewMode === "diff" && (
        <span className="version-diff-stats" aria-label={uiText("差異統計")}>
          <ins>+{addedCount}</ins> <del>-{removedCount}</del>
        </span>
      )}
    </div>
  ) : null;

  if (viewMode === "diff" && currentContent) {
    const hasChanges = addedCount > 0 || removedCount > 0;
    return <>
      {modeBar}
      {kind === "html" && paths.length > 0 && (
        <select aria-label={uiText("版本檔案")} value={file} onChange={(event) => setFile(event.target.value)}>
          {paths.map((path) => <option key={path} value={path}>{path}</option>)}
        </select>
      )}
      {!hasChanges ? (
        <p className="empty-message">{uiText("此版本與目前內容相同。")}</p>
      ) : (
        <DifferenceLines key={file || kind} diff={diff} />
      )}
    </>;
  }

  if (kind === "markdown") return <>{modeBar}<ContinuousText value={content.markdown || ""} /></>;
  if (kind === "html") return paths.length ? <>
    {modeBar}
    <select aria-label={uiText("版本檔案")} value={file} onChange={(event) => setFile(event.target.value)}>
      {paths.map((path) => <option key={path} value={path}>{path}</option>)}
    </select>
    <ContinuousText key={file} value={content.files?.[file] || ""} />
  </> : <>{modeBar}<p className="empty-message">{uiText("沒有檔案")}</p></>;

  if (kind === "database") {
    const rows: Row[] = content.rows || [];
    const fields: Property[] = content.properties?.length ? content.properties : [{ id: "title", type: "title", name: "名稱" }];
    return <>
      {modeBar}
      <div className="version-grid-wrap">
        <table aria-label={uiText("版本資料列")}><thead><tr>{fields.map((field) => <th scope="col" key={field.id}>{field.name}</th>)}</tr></thead>
          <tbody>{rows.map((row) => <tr key={row.id}>{fields.map((field) => {
            const value = field.type === "title" ? row.title : row[field.id];
            let visible;
            if (field.type === "relation") {
              const ids = Array.isArray(value) ? value : value ? [value] : [];
              visible = ids.map((id) => {
                const key = String(id);
                const label = field.relationLabels?.[key] || names.get(key);
                if (field.relationUrls?.[key]) return relationTitle(key, field, label);
                return label && label !== key ? label : "關聯筆記";
              }).join("、");
            } else if (value && typeof value === "object" && !Array.isArray(value) &&
              !value.start && !value.name && !value.text && !value.url) {
              visible = value.title || value.email || "—";
            } else visible = readCell(value, field, names);
            return <td key={field.id}>{visible}</td>;
          })}</tr>)}</tbody>
        </table>
      </div>
      {!rows.length && <p className="empty-message">{uiText("沒有資料列")}</p>}
    </>;
  }

  if (kind === "canvas") return elements.length ? <>
    {modeBar}
    <ul className="version-elements">{elements.map((element: any) => {
      const label = element.text || element.name || names.get(element.customData?.noteId) ||
        (element.width && element.height ? Math.round(element.width) + " × " + Math.round(element.height) : "");
      return <li key={element.id}><strong>{shapes[element.type] || uiText("圖形")}</strong>{label && <span>{label}</span>}</li>;
    })}</ul>
  </> : <>{modeBar}<p className="empty-message">{uiText("空白白板")}</p></>;

  const paragraphs = blocks.map((block) => {
    const props = (block.props || {}) as Record<string, string>;
    if (block.type === "table") {
      const rows = (block.content as { rows?: { cells: unknown[] }[] } | undefined)?.rows || [];
      return rows.map((row) => row.cells.map(blockText).join("　")).join("\n") || "表格";
    }
    return blockText(block.content) || props.caption || props.title || props.name || props.formula ||
      names.get(props.noteId) || blockNames[block.type || ""] || "";
  });
  return <>
    {modeBar}
    <div className="version-document" role="region" tabIndex={0} aria-label={uiText("版本內容")}>
      {blocks.map((block,index) => {
        const level=Math.max(1,Math.min(6,Number((block.props as any)?.level) || 2));
        return createElement(block.type === "heading" ? "h" + level : "p",
          { key:block.id || index, "data-block-type":block.type }, paragraphs[index]);
      })}
    </div>
  </>;
}
