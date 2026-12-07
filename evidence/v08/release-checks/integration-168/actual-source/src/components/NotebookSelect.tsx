import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Folder } from "lucide-react";
import type { Notebook } from "../lib/api";
import NotebookPicker, { notebookPaths } from "./NotebookPicker";

export default function NotebookSelect({ notebooks, value, label, disabled, archived, showPath = true, onChange }: {
  notebooks: Notebook[];
  value: string;
  label: string;
  disabled?: boolean;
  archived?: string[];
  showPath?: boolean;
  onChange: (id: string) => void | Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const path = useMemo(() => {
    const current = notebooks.find(book => book.id === value);
    return current ? notebookPaths(notebooks, undefined, [current])[0]?.path || current.name : "收件匣";
  }, [notebooks, value]);
  return <>
    <button type="button" className="notebook-select" disabled={disabled}
      aria-label={label + "：" + path} aria-haspopup="dialog" aria-expanded={open}
      data-notebook-id={value} title={path} onClick={() => setOpen(true)}>
      <Folder size={15} aria-hidden="true" /><span>{showPath ? path : notebooks.find(book => book.id === value)?.name || "收件匣"}</span><ChevronDown size={14} aria-hidden="true" />
    </button>
    {open && createPortal(<NotebookPicker notebooks={notebooks} current={value} archived={archived}
      label="儲存位置" onSelect={onChange} onClose={() => setOpen(false)} />, document.body)}
  </>;
}
