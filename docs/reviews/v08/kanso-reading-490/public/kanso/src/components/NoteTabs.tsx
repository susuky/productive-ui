import { t as uiText, useLocale } from "../lib/i18n";
import { useEffect, useId, useRef, type KeyboardEvent } from "react";
import { ChevronDown, Copy, Folder, Link2, MoreHorizontal, Pencil, Plus, PanelsTopLeft, X } from "lucide-react";
import { ContextMenu, useContextMenu } from "./ContextMenu";
import NoteIcon from "./NoteIcon";
import { useAnchoredPopover } from "../lib/useAnchoredPopover";
import { kindIcons, type NoteTab } from "../lib/workspaceNotes";

export function NoteTabs({
  tabs,
  location = [],
  current,
  onOpen,
  onClose,
  onCloseMany,
  onCopy,
  onRename,
  onDuplicate,
  onMove,
  onAdd,
}: {
  tabs: NoteTab[];
  location?: {id:string;title:string;open:()=>void}[];
  current: string;
  onOpen: (id: string) => void;
  onClose: (id: string) => void;
  onCloseMany: (ids: string[]) => void;
  onCopy: (id: string) => void;
  onRename: (tab: NoteTab) => void;
  onDuplicate: (id: string) => void;
  onMove: (id: string) => void;
  onAdd: () => void;
}) {
  useLocale();
  const currentTab = tabs.find(tab => tab.id === current);
  const currentLocation = location.map(item => item.title).join(" / ");
  const currentTitle = currentTab?.title || uiText("未命名");
  const strip = useRef<HTMLDivElement>(null);
  const menu = useContextMenu<NoteTab>();
  const mobileId = useId(), mobileTrigger = useRef<HTMLButtonElement>(null), mobilePanel = useRef<HTMLDivElement>(null);
  const mobilePopover = useAnchoredPopover(mobileTrigger, mobilePanel, 340);
  useEffect(() => {
    const node = strip.current;
    if (!node) return;
    const reveal = () => {
      const selected = node.querySelector<HTMLElement>(".note-tab.selected");
      if (!selected) return;
      const item = selected.getBoundingClientRect(), bounds = node.getBoundingClientRect();
      if (item.left < bounds.left) node.scrollLeft -= bounds.left - item.left;
      else if (item.right > bounds.right) node.scrollLeft += item.right - bounds.right;
    };
    // The observer also reports the initial layout, after editor requests can start.
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(reveal);
    });
    observer.observe(node);
    node.querySelectorAll<HTMLElement>(".note-tab").forEach(tab => observer.observe(tab));
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [current, tabs.length]);

  function handleKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const buttons =
      strip.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    if (!buttons?.length) return;
    const last = buttons.length - 1;
    const position =
      event.key === "ArrowRight"
        ? (index + 1) % buttons.length
        : event.key === "ArrowLeft"
          ? (index + last) % buttons.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : -1;
    if (position >= 0) {
      event.preventDefault();
      buttons[position].focus();
    } else if (event.key === "Delete" && tabs.length > 1) {
      event.preventDefault();
      buttons[index < last ? index + 1 : index - 1].focus();
      onClose(tabs[index].id);
    }
  }

  return (
    <div className={"tab-area" + (currentTab ? " has-current-note" : "")}>
      <button type="button" className="mobile-tabs-trigger icon-button" ref={mobileTrigger} popoverTarget={mobileId}
        aria-label={uiText("已開啟的筆記，") + tabs.length + uiText(" 篇") + (currentTab ? "，" + (currentTab.title || uiText("未命名")) : "") + (currentLocation ? "，" + currentLocation : "")} title={currentTab ? (currentTab.title || uiText("未命名")) + (currentLocation ? " · " + currentLocation : "") : uiText("已開啟的筆記")}><PanelsTopLeft size={18}/>{currentTab ? <span className="mobile-current-identity"><span className="mobile-current-title">{currentTitle}</span></span> : <span className="open-notes-label">{uiText("筆記")}</span>}<ChevronDown size={12} className="location-chevron" aria-hidden="true"/>{!currentTab && tabs.length > 0 && <span className="mobile-tab-count">{tabs.length}</span>}</button>
      <div id={mobileId} ref={mobilePanel} className="mobile-tabs-panel" popover="auto" onToggle={mobilePopover.onToggle}>
        {location.map(item => <button type="button" className="open-notes-location" key={item.id} onClick={() => { mobilePanel.current?.hidePopover(); item.open(); }}><Folder size={16}/><span>{item.title}</span></button>)}
        {tabs.map(tab => <div key={tab.id} className={"mobile-tab-item" + (tab.id === current ? " selected" : "")}>
          <button type="button" onClick={() => { mobilePanel.current?.hidePopover(); onOpen(tab.id); }} aria-current={tab.id === current ? "page" : undefined}>{tab.title || uiText("未命名")}</button>
          <button type="button" className="icon-button" aria-label={uiText("分頁操作 ") + tab.title} title={uiText("分頁操作：筆記與關閉選項")} onClick={event => {
            const box = event.currentTarget.getBoundingClientRect(); mobilePanel.current?.hidePopover(); menu.open(tab, { x:box.left, y:box.bottom, trigger:mobileTrigger.current || event.currentTarget });
          }}><MoreHorizontal size={16}/></button>
          {tabs.length > 1 && <button type="button" className="icon-button" aria-label={uiText("關閉分頁 ") + tab.title} onClick={() => onClose(tab.id)}><X size={16}/></button>}
        </div>)}
        <button type="button" className="mobile-tab-add" onClick={() => { mobilePanel.current?.hidePopover(); onAdd(); }}><Plus size={16}/>{uiText("開啟另一篇筆記")}</button>
      </div>
      <div
        className="note-tabs"
        role="tablist"
        aria-label={uiText("已開啟的筆記")}
        ref={strip}
      >
        {tabs.map((tab, index) => {
          const Icon = kindIcons[tab.kind];
          const selected = current === tab.id;
          return (
            <div
              className={"note-tab" + (selected ? " selected" : "")}
              role="presentation"
              key={tab.id}
              {...menu.bind(tab)}
            >
              <button
                type="button"
                role="tab"
                id={"note-tab-" + tab.id}
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                title={tab.title || uiText("未命名")}
                onClick={() => onOpen(tab.id)}
                onKeyDown={(e) => handleKey(e, index)}
                onAuxClick={(e) => {
                  if (e.button === 1) {
                    e.preventDefault();
                    onClose(tab.id);
                  }
                }}
              >
                <NoteIcon icon={tab.icon} fallback={<Icon size={14} aria-hidden="true" />} />
                <span>{tab.title || uiText("未命名")}</span>
              </button>
              <button type="button" className="tab-more" aria-label={uiText("分頁操作 ") + tab.title} title={uiText("分頁操作：筆記與關閉選項")} aria-haspopup="menu"
                onClick={event => {
                  const box = event.currentTarget.getBoundingClientRect();
                  menu.open(tab, { x: box.left, y: box.bottom, trigger: event.currentTarget });
                }}><MoreHorizontal size={13}/></button>
              {tabs.length > 1 && (
                <button
                  type="button"
                  className="tab-close"
                  aria-label={uiText("關閉分頁 ") + tab.title}
                  title={uiText("關閉分頁")}
                  tabIndex={-1}
                  onClick={() => onClose(tab.id)}
                >
                  <X size={12} />
                </button>
              )}
            </div>
          );
        })}
      </div>
      {menu.target && <ContextMenu target={menu.target} label={uiText("分頁操作 ") + menu.target.value.title} onClose={menu.close} items={[
        { id: "rename", label: uiText("重新命名"), icon: <Pencil size={16}/>, onSelect: () => onRename(menu.target!.value) },
        { id: "move", label: uiText("移至…"), icon: <Folder size={16}/>, onSelect: () => onMove(menu.target!.value.id) },
        { id: "copy", label: uiText("複製連結"), icon: <Link2 size={16}/>, onSelect: () => onCopy(menu.target!.value.id) },
        { id: "duplicate", label: uiText("複製筆記"), icon: <Copy size={16}/>, onSelect: () => onDuplicate(menu.target!.value.id) },
        { id: "separator", separator: true },
        { id: "close", label: uiText("關閉分頁"), icon: <X size={16}/>, disabled: tabs.length < 2, onSelect: () => onClose(menu.target!.value.id) },
        { id: "others", label: uiText("關閉其他分頁"), disabled: tabs.length < 2, onSelect: () => onCloseMany(tabs.filter(tab => tab.id !== menu.target!.value.id).map(tab => tab.id)) },
        { id: "right", label: uiText("關閉右側分頁"), disabled: tabs.at(-1)?.id === menu.target.value.id, onSelect: () => onCloseMany(tabs.slice(tabs.findIndex(tab => tab.id === menu.target!.value.id) + 1).map(tab => tab.id)) },
      ]}/>}
      <button
        className="icon-button tab-add"
        aria-label={uiText("開啟另一篇筆記")}
        title={uiText("開啟另一篇筆記")}
        onClick={onAdd}
      >
        <Plus size={16} />
      </button>
    </div>
  );
}
