import { useEffect, useId, useRef, useState } from "react";
import { Tag, X } from "lucide-react";
import { useAnchoredPopover } from "../lib/useAnchoredPopover";
import { isComposingKey } from "../lib/keyboard";

const splitTags = (text: string) => text.split(/[#，,\n]/).map(tag => tag.trim()).filter(Boolean);

export default function DocumentTags({ tags, disabled, focus = false, onFocus, onSave }: {
  tags: string[];
  disabled: boolean;
  focus?: boolean;
  onFocus?: () => void;
  onSave: (tags: string[]) => void;
}) {
  const id = useId(), fieldId = useId();
  const trigger = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null);
  const popover = useAnchoredPopover(trigger, panel, 360);
  const [working, setWorking] = useState(tags), [text, setText] = useState("");
  const original = useRef(tags), history = useRef<string[][]>([]);
  useEffect(() => {
    if (focus && !disabled) panel.current?.showPopover();
  }, [focus, disabled]);
  function change(next: string[]) {
    if (next.length === working.length && next.every((tag, index) => tag === working[index])) return;
    history.current.push(working);
    setWorking(next);
  }
  function add(value = text) {
    change([...new Set([...working, ...splitTags(value)])]);
    setText("");
  }
  function close() {
    panel.current?.hidePopover();
    trigger.current?.focus({ preventScroll: true });
  }
  function save() {
    const edited = [...new Set([...working, ...splitTags(text)])];
    const next = edited.filter(tag => !original.current.includes(tag) || tags.includes(tag));
    for (const tag of tags) if (!original.current.includes(tag) && !next.includes(tag)) next.push(tag);
    if (next.length !== tags.length || next.some((tag, index) => tag !== tags[index])) onSave(next);
    close();
  }
  return <>
    <button type="button" className="document-tags-trigger" ref={trigger} popoverTarget={id} disabled={disabled}
      aria-label={"筆記標籤" + (tags.length ? "，" + tags.join("、") : "")}
      title={tags.length ? tags.join(" · ") : "加入標籤"}>
      <Tag size={16}/><span className="document-tags-label">標籤</span>{tags.length > 0 && <span className="document-tags-count">{tags.length}</span>}
    </button>
    <div id={id} ref={panel} className="document-tags-panel" popover="auto" role="dialog" aria-label="編輯筆記標籤"
      onToggle={event => {
        popover.onToggle(event);
        if (event.newState === "open") {
          original.current = tags; history.current = []; setWorking(tags); setText("");
          onFocus?.();
          requestAnimationFrame(() => input.current?.focus({ preventScroll: true }));
        }
      }}>
      <label htmlFor={fieldId}>標籤</label>
      <div className="document-tag-input" onClick={event => {
        if (event.target === event.currentTarget) input.current?.focus();
      }}>
        {working.map(tag => <span className="document-tag-chip" key={tag}>
          <span>{tag}</span>
          <button type="button" aria-label={"移除標籤 " + tag} onClick={() => {
            change(working.filter(value => value !== tag)); input.current?.focus();
          }}><X size={14}/></button>
        </span>)}
        <input id={fieldId} ref={input} aria-label="筆記標籤" placeholder="加入標籤" value={text}
          onChange={event => setText(event.target.value)}
          onPaste={event => {
            const value = event.clipboardData.getData("text/plain");
            if (!/[#，,\n]/.test(value)) return;
            event.preventDefault();
            const field = event.currentTarget;
            add(text.slice(0, field.selectionStart ?? text.length) + value + text.slice(field.selectionEnd ?? text.length));
          }}
          onKeyDown={event => {
            if (isComposingKey(event.nativeEvent)) return;
            if (event.key === "Enter" || event.key === "," || event.key === "，") {
              event.preventDefault(); event.stopPropagation(); add();
            } else if (event.key === "Escape") {
              event.preventDefault(); event.stopPropagation(); close();
            } else if (event.key === "Backspace" && !text && working.length) {
              event.preventDefault(); change(working.slice(0, -1));
            } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z" && !text && history.current.length) {
              event.preventDefault(); setWorking(history.current.pop()!);
            }
          }}/>
      </div>
      <div className="document-tag-actions">
        <button type="button" onClick={close}>取消</button>
        <button type="button" className="primary-button" onClick={save}>完成</button>
      </div>
    </div>
  </>;
}
