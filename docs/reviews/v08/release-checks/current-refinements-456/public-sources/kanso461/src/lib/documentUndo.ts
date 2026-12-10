import { TextSelection } from "@tiptap/pm/state";
import { createDeleteSet, createID, getItemCleanStart, Item, type UndoManager } from "yjs";
import { getRelativeSelection, ySyncPluginKey, yUndoPluginKey } from "y-prosemirror";
import type { IndexeddbPersistence } from "y-indexeddb";

type Ranges = [number, { clock: number; len: number }[]][];
type SavedItem = { insertions: Ranges; deletions: Ranges; selection: unknown };
export type SavedDocumentUndo = {
  undo: SavedItem[];
  redo: SavedItem[];
  redone: { client: number; clock: number; toClient: number; toClock: number }[];
};
type NativeItem = UndoManager["undoStack"][number];

// Persist the native Yjs operations and their relative selection. Content and
// collaboration still pass through the original UndoManager.
export function serializeDocumentUndo(manager: UndoManager, binding?: object): SavedDocumentUndo {
  const pack = (item: NativeItem): SavedItem => ({
    insertions: [...item.insertions.clients].map(([client, ranges]) => [client, ranges.map(({clock,len}) => ({clock,len}))]),
    deletions: [...item.deletions.clients].map(([client, ranges]) => [client, ranges.map(({clock,len}) => ({clock,len}))]),
    selection: binding ? item.meta.get(binding) ?? null : null,
  });
  const redone: SavedDocumentUndo["redone"] = [];
  manager.doc.store.clients.forEach(structs => structs.forEach(item => {
    if (item instanceof Item && item.redone) redone.push({ client:item.id.client, clock:item.id.clock, toClient:item.redone.client, toClock:item.redone.clock });
  }));
  return { undo:manager.undoStack.map(pack), redo:manager.redoStack.map(pack), redone };
}

export function restoreDocumentUndo(manager: UndoManager, saved: SavedDocumentUndo, binding?: object) {
  const ranges = (value: Ranges) => { const set=createDeleteSet(); set.clients=new Map(value); return set; };
  const unpack = (item: SavedItem): NativeItem => ({
    insertions:ranges(item.insertions), deletions:ranges(item.deletions),
    meta:new Map(binding && item.selection ? [[binding,item.selection]] : []),
  });
  manager.doc.transact(transaction => {
    for (const item of saved.redone) {
      const native=getItemCleanStart(transaction,createID(item.client,item.clock));
      native.redone=createID(item.toClient,item.toClock);
    }
  }, "restore-document-undo");
  const editedWhileLoading=manager.undoStack.length>0 || manager.redoStack.length>0;
  manager.undoStack.unshift(...saved.undo.map(unpack));
  if (!editedWhileLoading) manager.redoStack.push(...saved.redo.map(unpack));
  manager.stopCapturing();
}

export function retainDocumentUndo(editor: { prosemirrorView: any }, persistence: IndexeddbPersistence) {
  const view=editor.prosemirrorView;
  const manager: UndoManager=yUndoPluginKey.getState(view.state).undoManager;
  const binding=ySyncPluginKey.getState(view.state).binding;
  const key="document-undo";
  let live=true, loaded=false, queued=false, changed=false;
  let writing=Promise.resolve();
  const save=() => {
    changed=true;
    if (!loaded || queued) return;
    queued=true;
    queueMicrotask(() => {
      queued=false;
      if (!live) return;
      const value=serializeDocumentUndo(manager,binding);
      writing=writing.then(() => persistence.set(key,JSON.stringify(value))).then(() => undefined)
        .catch(error => console.error("Document undo could not be saved",error));
    });
  };
  const events=["stack-item-added","stack-item-updated","stack-item-popped","stack-cleared"] as const;
  for (const event of events) manager.on(event,save);
  void persistence.get(key).then((raw: string | undefined) => {
    const saved: SavedDocumentUndo | undefined=raw ? JSON.parse(raw) : undefined;
    if (!live) return;
    if (saved) restoreDocumentUndo(manager,saved,binding);
    loaded=true;
    if (changed) save();
    if (saved && !view.isDestroyed) view.dispatch(view.state.tr.setMeta("addToHistory",false));
  }).catch(error => { loaded=true; console.error("Document undo could not be reopened",error); });
  return () => { live=false; for (const event of events) manager.off(event,save); };
}

type BlockCursor = { id: string; offset: number };
function blockCursor(doc: any, position: number): BlockCursor | null {
  const resolved = doc.resolve(position);
  for (let depth = resolved.depth; depth > 0; depth--) {
    const node = resolved.node(depth);
    if (node.type.name === "blockContainer" && node.attrs.id) {
      return { id: node.attrs.id, offset: position - resolved.start(depth) };
    }
  }
  return null;
}
function blockCursorPosition(doc: any, cursor: BlockCursor): number | null {
  let result: number | null = null;
  doc.descendants((node: any, position: number) => {
    if (node.type.name === "blockContainer" && node.attrs.id === cursor.id) {
      result = position + 1 + cursor.offset;
      return false;
    }
  });
  return result;
}

/** Preserve the native block cursor when Yjs resurrects a deleted text type. */
export function runDocumentHistory(editor: { prosemirrorView: any }, direction: "undo" | "redo") {
  const view = editor.prosemirrorView;
  const manager: UndoManager = yUndoPluginKey.getState(view.state).undoManager;
  const binding = ySyncPluginKey.getState(view.state).binding;
  const current = view.state.selection;
  const anchor = current.toJSON().type === "text" ? blockCursor(view.state.doc, current.anchor) : null;
  const head = current.toJSON().type === "text" ? blockCursor(view.state.doc, current.head) : null;
  const selection = { ...getRelativeSelection(binding, view.state), blockCursor: anchor && head ? { anchor, head } : null };
  const popped = manager[direction]();
  if (popped) {
    const destination = direction === "undo" ? manager.redoStack : manager.undoStack;
    destination.at(-1)?.meta.set(binding, selection);
    const saved = popped.meta.get(binding)?.blockCursor;
    if (saved) {
      const a = blockCursorPosition(view.state.doc, saved.anchor);
      const h = blockCursorPosition(view.state.doc, saved.head);
      if (a !== null && h !== null) view.dispatch(view.state.tr
        .setSelection(TextSelection.between(view.state.doc.resolve(a), view.state.doc.resolve(h)))
        .setMeta("addToHistory", false));
    }
  }
  view.focus();
}
