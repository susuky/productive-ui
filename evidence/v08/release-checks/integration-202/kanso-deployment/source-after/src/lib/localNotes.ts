import { uuidv4 } from "lib0/random";
import type { Note, NoteKind } from "./types";

export type GraphNoteLink = { sourceId: string; type?: string };
export type LocalNote = Note & { localAttachments?: true; attachToParent?: boolean; graphLink?: { id: string; source: string; type: string } };

const key = "kanso-local-notes";
export const localNotesEvent = "kanso:local-notes";
export function localNotes(): LocalNote[] {
  try { return JSON.parse(localStorage.getItem(key) || "[]"); }
  catch { return []; }
}
export function localNote(id: string) {
  return localNotes().find((note) => note.id === id);
}
export function rememberLocalNote(note: LocalNote) {
  const notes = localNotes().filter((item) => item.id !== note.id);
  localStorage.setItem(key, JSON.stringify([note, ...notes]));
  window.dispatchEvent(new Event(localNotesEvent));
}
export function forgetLocalNote(id: string) {
  localStorage.setItem(key, JSON.stringify(localNotes().filter((note) => note.id !== id)));
  window.dispatchEvent(new Event(localNotesEvent));
}
export function newLocalNote(kind: NoteKind, title: string, notebook_id: string, content?: any): LocalNote {
  const now = new Date().toISOString();
  return {
    id: uuidv4(), kind, title, notebook_id, workspace_id: "personal",
    created_at: now, updated_at: now, tags: [], favorite: false, trashed: false, excerpt: "",
    content: content || (kind === "document" ? { blocks: [{ id: uuidv4(), type: "paragraph", content: [] }] }
      : kind === "markdown" ? { markdown: "" }
      : kind === "canvas" ? { elements: [], files: {} }
      : kind === "database" ? { properties: [
        { id: "title", name: "名稱", type: "title" },
        { id: "status", name: "狀態", type: "select", options: ["待整理", "進行中", "完成"] },
      ], rows: [] }
      : { entry: "index.html", files: {
        "index.html": '<!doctype html><html lang="zh-Hant"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="./style.css"></head><body><p></p><script type="module" src="./main.js"></script></body></html>',
        "style.css": "body { font: 17px/1.75 system-ui, sans-serif; max-width: 800px; margin: 0 auto; padding: 32px 24px; overflow-wrap: anywhere; } img, video, svg { max-width: 100%; } p { min-height: 1.75em; }",
        "main.js": "",
      } }),
  };
}
