import { createFileBlockConfig, defaultBlockSpecs, fileParse } from "@blocknote/core";
import { createReactBlockSpec, FileBlockWrapper } from "@blocknote/react";
import { Download, FileText } from "lucide-react";
import type { PointerEvent } from "react";
import "./file-attachment.css";

function keepFileAction(event: PointerEvent<HTMLAnchorElement>) {
  event.preventDefault();
  event.stopPropagation();
}

export const fileAttachmentSpec = createReactBlockSpec(createFileBlockConfig, {
  meta: defaultBlockSpecs.file.implementation.meta,
  parse: fileParse(),
  render: props => {
    const { url, name } = props.block.props;
    const label = name || url.split("/").pop() || "附件";
    return <FileBlockWrapper {...props}>
      <div className="kanso-file-row" contentEditable={false}>
        <a className="kanso-file-open" href={url} target="_blank" rel="noopener noreferrer"
          aria-label={"開啟附件 " + label} title={label}
          onPointerDown={keepFileAction} onClick={event => event.stopPropagation()}>
          <FileText size={20} aria-hidden="true" />
          <span>{label}</span>
        </a>
        <a className="kanso-file-download" href={url} download={name || undefined}
          aria-label={"下載附件 " + label} title="下載"
          onPointerDown={keepFileAction} onClick={event => event.stopPropagation()}>
          <Download size={18} aria-hidden="true" />
        </a>
      </div>
    </FileBlockWrapper>;
  },
  toExternalHTML: ({ block }) => {
    if (!block.props.url) return <p>加入檔案</p>;
    const link = <a href={block.props.url}>{block.props.name || block.props.url}</a>;
    return block.props.caption
      ? <figure>{link}<figcaption>{block.props.caption}</figcaption></figure>
      : link;
  },
})();
