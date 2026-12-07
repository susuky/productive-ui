import { useContext } from "react";
import { FileText, Table2 } from "lucide-react";
import NoteIcon from "./NoteIcon";
import { EditorContentContext } from "./EditorContentContext";
type Props = { blocks: any[]; onOpen: (id: string, block?: string) => void; names: Map<string, string> };
function Inline({ value, onOpen }: { value: any; onOpen: Props["onOpen"] }) {
  if (typeof value === "string") return <>{value}</>;
  if (Array.isArray(value)) return <>{value.map((item, i) => <Inline key={i} value={item} onOpen={onOpen} />)}</>;
  if (!value) return null;
  if(value.type === "noteMention") return <button type="button" className="reference-inline-link" onClick={()=>onOpen(value.props.noteId,value.props.blockId)}>{value.props.label || "開啟筆記"}</button>;
  if(value.type === "inlineMath") return <code>{value.props.formula}</code>;
  if(value.type === "dateMention") return <time dateTime={value.props.value}>{value.props.value}</time>;
  if(value.type === "userMention") return <span>@{value.props.name}</span>;
  if (value.type === "link") {
    const href = String(value.href || "");
    return <a href={/^(https?:\/\/|\/|#|mailto:|tel:)/.test(href) ? href : undefined} onClick={(event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!event.currentTarget.href) return;
      const url = new URL(event.currentTarget.href), id = url.searchParams.get("note");
      if (id && url.origin === location.origin) { event.preventDefault(); onOpen(id, url.searchParams.get("block") || undefined); }
    }}><Inline value={value.content} onOpen={onOpen} /></a>;
  }
  const styles = value.styles || {};
  return <span style={{ fontWeight: styles.bold ? 600 : undefined, fontStyle: styles.italic ? "italic" : undefined,
    textDecoration: styles.strike ? "line-through" : styles.underline ? "underline" : undefined,
    color: styles.textColor === "default" ? undefined : styles.textColor,
    background: styles.backgroundColor === "default" ? undefined : styles.backgroundColor,
    fontFamily: styles.code ? "var(--font-mono)" : undefined }}>
    {value.text || <Inline value={value.content} onOpen={onOpen} />}
  </span>;
}
export default function ReferenceBlocks({ blocks, onOpen, names }: Props) {
  const { fullscreen } = useContext(EditorContentContext);
  return <>{blocks.map((block, index) => {
    const children = block.children?.length ? <ReferenceBlocks blocks={block.children} onOpen={onOpen} names={names} /> : null;
    const inline = <Inline value={block.content} onOpen={onOpen} />, key = block.id || index;
    if (block.type === "columns") return <div className="reference-columns" key={key}>{children}</div>;
    if (block.type === "column") return <div className="reference-column" style={{ flex: Number(block.props?.width) || 1 }} key={key}>{children}</div>;
    if (block.type === "databaseView" || block.type === "blockReference" || block.type === "pageLink") return <div key={key} className="reference-page-link">
      <button onClick={() => onOpen(block.props.noteId, block.props.blockId)}>
        {block.type === "databaseView" ? <Table2 size={14} /> : <FileText size={14} />}{names.get(block.props.noteId) || block.props.label || "開啟筆記"}
      </button>{children}
    </div>;
    if (block.type === "divider") return <hr key={key}/>;
    if (block.type === "math") return <pre className="reference-math" key={key}>{block.props.formula}</pre>;
    if (["file","video","audio","externalEmbed"].includes(block.type)) return <div className="reference-media" key={key}><a href={/^(https?:|\/)/.test(block.props.url) ? block.props.url : undefined} target="_blank" rel="noreferrer">{block.props.name || block.props.caption || block.props.url || "開啟媒體"}</a>{children}</div>;
    if (block.type === "bookmark") return <div key={key}><a href={/^https?:\/\//i.test(block.props.url) ? block.props.url : undefined} target="_blank" rel="noreferrer">{block.props.label || block.props.url}</a>{children}</div>;
    if (block.type === "image") return <figure key={key}><button type="button" className="reference-image-preview" aria-label={"放大圖片" + (block.props.caption ? "：" + block.props.caption : "")} onClick={() => fullscreen?.(block)}><img src={block.props.url} alt={block.props.caption || ""} loading="lazy" /></button>{block.props.caption && <figcaption>{block.props.caption}</figcaption>}</figure>;
    if (block.type === "table") return <table key={key}><tbody>{block.content?.rows?.map((row: any, i: number) => <tr key={i}>{row.cells.map((cell: any, j: number) => <td key={j}><Inline value={cell.content || cell} onOpen={onOpen} /></td>)}</tr>)}</tbody></table>;
    if (block.type === "toggleListItem" || block.props?.isToggleable) return <details key={key}><summary>{inline}</summary>{children}</details>;
    if (block.type === "codeBlock") return <pre key={key}><code>{inline}</code></pre>;
    if (block.type === "callout") return <aside className="reference-callout" key={key}><NoteIcon icon={block.props?.icon} /><div>{inline}{children}</div></aside>;
    return <div className={"reference-" + block.type} key={key}>
      {block.type === "checkListItem" && <span aria-hidden="true">{block.props?.checked ? "☑ " : "☐ "}</span>}
      {block.type === "bulletListItem" && <span aria-hidden="true">• </span>}
      {block.type === "heading" ? <strong>{inline}</strong> : inline}{children && <div className="reference-children">{children}</div>}
    </div>;
  })}</>;
}
