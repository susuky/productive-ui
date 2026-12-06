import { CheckSquare, Columns2, Copy, FolderInput, Link2, PanelTopOpen, Pencil, RotateCcw, Star, Trash2, Download, Image, Smile, Tag, Plus, Bookmark } from "lucide-react";
import type { Note } from "../lib/api";
import { ContextMenu, type ContextMenuPoint, type ContextMenuItem } from "./ContextMenu";

export type RowMenuTarget = ContextMenuPoint & { note: Note };

export function NoteRowMenu({ target, count = 1, selected = false, onClose, openTab, openSplit, patch, select, copy, move, rename, editTags, duplicate, createChild, exportNotes, appearance, shortcut }: {
  target: RowMenuTarget;
  count?: number;
  selected?: boolean;
  onClose: () => void;
  openTab: () => void;
  openSplit?: () => void;
  patch: (change: Partial<Note>) => void;
  select?: () => void;
  copy: () => void;
  move: () => void;
  rename: () => void;
  editTags?: () => void;
  duplicate: () => void;
  createChild?: () => void;
  exportNotes?: () => void;
  appearance?: (field: "icon" | "cover") => void;
  shortcut?: () => void;
}) {
  const note = target.note, plural = count > 1;
  const items: ContextMenuItem[] = [
    { id: "open", label: plural ? "在新分頁開啟所選筆記" : "在新分頁開啟", icon: <PanelTopOpen size={16}/>, onSelect: openTab },
    ...(openSplit ? [{id:"split",label:plural ? "並排開啟所選筆記" : "並排開啟",icon:<Columns2 size={16}/>,onSelect:openSplit}] : []),
    ...(!plural ? [{ id: "rename", label: "重新命名", icon: <Pencil size={16}/>, onSelect: rename }] : []),
    ...(!plural && appearance ? [
      { id: "icon", label: "更換圖示", icon: <Smile size={16}/>, onSelect: () => appearance("icon") },
      { id: "cover", label: "更換封面", icon: <Image size={16}/>, onSelect: () => appearance("cover") },
    ] : []),
    ...(!plural && createChild ? [{id:"child",label:"新增子頁面",icon:<Plus size={16}/>,onSelect:createChild}] : []),
    { id: "duplicate", label: plural ? "複製所選筆記" : "複製筆記", icon: <Copy size={16}/>, onSelect: duplicate },
    ...(!plural && shortcut ? [{id:"shortcut",label:"加入捷徑",icon:<Bookmark size={16}/>,onSelect:shortcut}] : []),
    { id: "favorite", label: note.favorite ? "取消收藏" : "加入收藏", icon: <Star size={16}/>, onSelect: () => patch({ favorite: !note.favorite }) },
    { id: "copy", label: "複製連結", icon: <Link2 size={16}/>, onSelect: copy },
    { id: "move", label: "移至…", icon: <FolderInput size={16}/>, onSelect: move },
    ...(!plural && editTags ? [{ id: "tags", label: "編輯標籤", icon: <Tag size={16}/>, onSelect: editTags }] : []),
    ...(exportNotes ? [{ id: "export", label: "匯出", icon: <Download size={16}/>, onSelect: exportNotes }] : []),
    ...(!plural && select ? [{ id: "select", label: selected ? "取消選取" : "選取筆記", icon: <CheckSquare size={16}/>, onSelect: select }] : []),
    { id: "separator", separator: true },
    { id: "trash", label: note.trashed ? "還原筆記" : "移至垃圾桶", danger: !note.trashed, icon: note.trashed ? <RotateCcw size={16}/> : <Trash2 size={16}/>, onSelect: () => patch({ trashed: !note.trashed }) },
  ];
  return <ContextMenu target={target} label={plural ? "已選取 " + count + " 篇筆記" : "筆記操作 " + note.title} items={items} onClose={onClose}/>;
}
