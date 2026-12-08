import { useEffect, useState } from "react";
import { Download, FileText, X } from "lucide-react";
import { t as uiText } from "../lib/i18n";
import "./capture-attachment.css";

export default function CaptureAttachment({ file, busy, onRemove }: {
  file: File; busy: boolean; onRemove: () => void;
}) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const type = file.type;
    const preview = type.startsWith("text/") && !/charset=/i.test(type)
      ? new Blob([file], { type: type + ";charset=utf-8" })
      : file;
    const next = URL.createObjectURL(preview);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return <li className="capture-attachment">
    <a className="capture-file-open" href={url || undefined} target="_blank" rel="noreferrer"
      aria-label={uiText("開啟") + " " + file.name} title={file.name}>
      <FileText size={18}/><span>{file.name}</span>
    </a>
    <a className="icon-button capture-file-download" href={url || undefined} download={file.name}
      aria-label={uiText("下載") + " " + file.name} title={uiText("下載") + " " + file.name}><Download size={18}/></a>
    <button type="button" className="icon-button" aria-label={uiText("移除附件 ") + file.name} disabled={busy}
      onClick={onRemove}><X size={16}/></button>
  </li>;
}
