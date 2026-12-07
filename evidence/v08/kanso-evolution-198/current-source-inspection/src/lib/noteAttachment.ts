import { api } from "./api";

export function uploadNoteAttachment(noteId: string, file: File) {
  const body = new FormData();
  body.append("file", file);
  body.append("note_id", noteId);
  return api<{ name: string; mime: string; url: string }>("/attachments", { method: "POST", body });
}
