import { t as uiText, useLocale } from "../lib/i18n";
import { createFileBlockConfig, createImageBlockConfig, defaultBlockSpecs, fileParse } from "@blocknote/core";
import { createReactBlockSpec, FileBlockWrapper, ImageBlock, ImageToExternalHTML } from "@blocknote/react";
import { Download, FileText } from "lucide-react";
import { useState, type PointerEvent } from "react";
import "./file-attachment.css";

function keepFileAction(event: PointerEvent<HTMLAnchorElement>) {
  event.preventDefault();
  event.stopPropagation();
}

export async function downloadFileAttachment(source: string, name?: string) {
  const response = await fetch(source);
  if (!response.ok) throw new Error(uiText("下載失敗（") + response.status + "）");
  const url = URL.createObjectURL(await response.blob()), link = document.createElement("a");
  link.href = url;
  link.download = name || decodeURIComponent(new URL(source, location.href).pathname.split("/").at(-1) || "download");
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function FileDownloadLink({ url, name, label, resolveFileUrl }: {
  url: string; name: string; label: string; resolveFileUrl?: (url: string) => Promise<string>;
}) {
  useLocale();
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  return <a className="kanso-file-download" href={url} download={name || undefined}
    aria-label={uiText("下載附件 ") + label} title={error || uiText("下載")} aria-disabled={busy || undefined}
    onPointerDown={keepFileAction} onClick={async event => {
      event.preventDefault(); event.stopPropagation();
      if (busy) return;
      setBusy(true); setError("");
      try {
        await downloadFileAttachment(resolveFileUrl ? await resolveFileUrl(url) : url, name);
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : String(reason));
      } finally { setBusy(false); }
    }}>
    <Download size={18} aria-hidden="true" />
    {error && <span role="alert">{error}</span>}
  </a>;
}

export const fileAttachmentSpec = createReactBlockSpec(createFileBlockConfig, {
  meta: defaultBlockSpecs.file.implementation.meta,
  parse: fileParse(),
  render: props => {
    const { url, name } = props.block.props;
    const label = name || url.split("/").pop() || uiText("附件");
    return <FileBlockWrapper {...props}>
      <div className="kanso-file-row" contentEditable={false}>
        <a className="kanso-file-open" href={url} target="_blank" rel="noopener noreferrer"
          aria-label={uiText("開啟附件 ") + label} title={label}
          onPointerDown={keepFileAction} onClick={event => event.stopPropagation()}>
          <FileText size={20} aria-hidden="true" />
          <span>{label}</span>
        </a>
        <FileDownloadLink url={url} name={name} label={label} resolveFileUrl={props.editor.resolveFileUrl} />
      </div>
    </FileBlockWrapper>;
  },
  toExternalHTML: ({ block }) => {
    if (!block.props.url) return <p>{uiText("加入檔案")}</p>;
    const link = <a href={block.props.url}>{block.props.name || block.props.url}</a>;
    return block.props.caption
      ? <figure>{link}<figcaption>{block.props.caption}</figcaption></figure>
      : link;
  },
})();

// Keep the native image editor, sizing, caption, and selection tools.
export const imageAttachmentSpec = createReactBlockSpec(createImageBlockConfig, () => ({
  meta: defaultBlockSpecs.image.implementation.meta,
  parse: defaultBlockSpecs.image.implementation.parse,
  runsBefore: ["file"],
  render: props => <div className="kanso-image-attachment">
    <ImageBlock {...props}/>
    {props.block.props.url && <FileDownloadLink url={props.block.props.url} name={props.block.props.name}
      label={props.block.props.name || uiText("圖片")} resolveFileUrl={props.editor.resolveFileUrl}/>}
  </div>,
  toExternalHTML: ImageToExternalHTML,
}))();
