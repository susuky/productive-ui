import { sortByPosition } from './training.ts';
import type { Kind, RecordRow } from '../../../../packages/domain/types.ts';

export type AttachmentTarget = { kind: Kind; id: string };

/** Resolve references inside the active owner; removal never deletes shared bytes. */
export function mediaSelection(rows: readonly RecordRow[], owner: string, options: { target?: AttachmentTarget; draftOnly?: boolean; attachmentIds?: readonly string[] }) {
    const live = rows.filter(row => row.userId === owner && !row.deletedAt);
    const target = options.target && live.find(row => row.kind === options.target!.kind && row.id === options.target!.id);
    const links = target && options.target && !options.draftOnly ? live.filter(row => row.kind === 'media_links' && row.data.targetKind === options.target!.kind && row.data.targetId === options.target!.id) : [];
    const ids = new Set<string>(options.draftOnly ? options.attachmentIds || [] : [...links.map(row => row.data.mediaId), ...(target?.data.attachmentIds || [])]);
    return { target, links, assets: live.filter(row => row.kind === 'media_assets' && ids.has(row.id)) };
}

/** Keep every attachment attached to its actual workout, exercise, or set. */
export function trainingAttachmentTargets(rows: readonly RecordRow[], owner: string, session: RecordRow): RecordRow[] {
    const live = rows.filter(row => row.userId === owner && !row.deletedAt);
    const blocks = live.filter(row => row.kind === 'blocks' && row.data.sessionId === session.id).sort(sortByPosition);
    return [session, ...blocks.flatMap(block => [block, ...live.filter(row => row.kind === 'sets' && row.data.blockId === block.id && row.data.sessionId === session.id).sort(sortByPosition)])];
}
