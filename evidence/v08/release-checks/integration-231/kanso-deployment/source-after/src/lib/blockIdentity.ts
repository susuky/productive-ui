import { api } from "./api";
import { uuidv4 } from "lib0/random";

/** A block keeps its identity when its owning page changes. */
export async function resolveBlockTarget(noteId: string, blockId?: string) {
  // The existing note remains readable when its optional block lookup is offline.
  if (!blockId || !navigator.onLine) return { noteId, blockId };
  const query = new URLSearchParams({ ids: JSON.stringify([blockId]), note_id: noteId });
  try {
    const { resolved } = await api<{ resolved: { id: string; noteId: string; blockId: string }[] }>("/blocks/resolve?" + query);
    const target = resolved.find(block => block.id === blockId);
    return { noteId: target?.noteId || noteId, blockId: target?.blockId || blockId };
  } catch (error) {
    if (error && typeof error === "object" && "offline" in error && error.offline === true)
      return { noteId, blockId };
    throw error;
  }
}

export function copyBlocksWithNewIds(blocks: any[]): any[] {
  return blocks.map(block => ({
    ...structuredClone(block), id: uuidv4(),
    children: copyBlocksWithNewIds(block.children || []),
  }));
}
