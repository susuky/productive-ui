import { sha256 } from '@noble/hashes/sha256';
import { bytesToHex } from '@noble/hashes/utils';
import { id } from '../../../../packages/domain/types.ts';
import type { Kind, RecordRow } from '../../../../packages/domain/types.ts';
import type { UIContext } from './context.ts';
import { nativeBridge } from './api.ts';
const CHUNK = 1024 * 1024;
export interface MediaSyncState { pending:number; failed:number; auth:boolean; retryable:boolean; }
const activeUploads = new WeakMap<object, Map<string, Promise<void>>>();
const b64 = (bytes: Uint8Array) => { let out = ''; for (let n = 0; n < bytes.length; n += 16384) out += String.fromCharCode(...bytes.subarray(n, n + 16384)); return btoa(out); };
const unb64 = (value: string) => Uint8Array.from(atob(value), c => c.charCodeAt(0));
const key = (mediaId: string, index: number | string) => `media:${mediaId}:${index}`;
export async function cacheMedia(ctx: UIContext, file: File, target?: {kind: Kind; id: string}, progress: (n: number) => void = () => {}, source: 'user_attachment' | 'ai_generated' = 'user_attachment') {
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'video/quicktime'].includes(file.type)) throw Error('請選擇 JPEG、PNG、WebP、GIF、MP4、WebM 或 MOV 檔案。');
    if (!file.size || file.size > 2 * 1024 ** 3) throw Error('附件需小於 2 GiB。');
    if (navigator.storage?.estimate) { const quota=await navigator.storage.estimate();if(quota.quota&&quota.usage!==undefined&&file.size*1.4>quota.quota-quota.usage)throw Error('本機儲存空間不足，請先釋放空間。'); }
    const mediaId = id(), hash = sha256.create(), count = Math.ceil(file.size / CHUNK);
    let committed=false;
    await ctx.repo.meta(key(mediaId, 'state'), { status: 'saving', chunks: count, name: file.name, size: file.size });
    try {
        for (let index = 0; index < count; index++) {
            const bytes = new Uint8Array(await file.slice(index * CHUNK, (index + 1) * CHUNK).arrayBuffer());
            hash.update(bytes); await ctx.repo.meta(key(mediaId, index), b64(bytes)); progress((index + 1) / count);
        }
        const data = { schemaVersion: 1, name: file.name, mimeType: file.type, mediaType: file.type.startsWith('video/') ? 'video' : 'image', byteLength: file.size, sha256: bytesToHex(hash.digest()), status: 'local', timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, source };
        const asset = target && ctx.writeBatch ? (await ctx.writeBatch([{kind:'media_assets',data,entityId:mediaId},{kind:'media_links',data:{schemaVersion:1,mediaId,targetKind:target.kind,targetId:target.id,note:''}}]))[0] : await ctx.write('media_assets',data,mediaId);
        committed=true;
        await ctx.repo.meta(key(mediaId, 'state'), { status: 'queued', chunks: count, savedAt: new Date().toISOString() });
        if (file.type.startsWith('video/') && /^atlas-capture-[0-9a-fA-F-]{36}\.mp4$/.test(file.name)) {
            try { await nativeBridge()?.releaseCapturedVideo?.({ userId: ctx.user.id, name: file.name }); } catch {}
        }
        return asset;
    } catch (error) { if(committed){await ctx.repo.meta(key(mediaId,'state'),{status:'failed',chunks:count});throw error;} for (let index=0;index<count;index++) await ctx.repo.meta(key(mediaId,index),null); await ctx.repo.meta(key(mediaId, 'state'), { status: 'removed', chunks: 0 }); throw error; }
}
async function releaseUploadedVideo(ctx: Pick<UIContext, 'repo'>, asset: RecordRow, current: () => boolean) {
    if (asset.data.mediaType !== 'video' || !current()) return;
    const state = await ctx.repo.meta<any>(key(asset.id, 'state'));
    if (state?.status !== 'uploaded') return;
    for (let index = 0; index < (state.chunks || 0); index++) {
        if (!current()) return;
        await ctx.repo.meta(key(asset.id, index), null);
    }
    if (!current()) return;
    await clearMediaPreview(asset.userId, asset.id);
    await ctx.repo.meta(key(asset.id, 'state'), { ...state, chunks: 0 });
}

export async function uploadPendingMedia(ctx: Pick<UIContext, 'repo' | 'api' | 'user'>, current: () => boolean, mediaIds?: readonly string[], rows?: readonly RecordRow[]) {
    const selected = mediaIds ? new Set(mediaIds) : null;
    const stored = rows ?? (ctx.repo.readScopedView
        ? (await ctx.repo.readScopedView([{ kinds: ['media_assets'], ids: mediaIds }])).rows
        : await ctx.repo.list('media_assets'));
    const assets = stored.filter(asset => asset.kind === 'media_assets' && !asset.deletedAt && (!selected || selected.has(asset.id)));
    let running = activeUploads.get(ctx.repo);
    if (!running) { running = new Map(); activeUploads.set(ctx.repo, running); }
    const upload = async (asset: RecordRow) => {
        const state = await ctx.repo.meta<any>(key(asset.id, 'state'));
        if (!state || ['saving', 'removed'].includes(state.status)) return;
        if (state.status === 'uploaded') { await releaseUploadedVideo(ctx, asset, current); return; }
        try {
            const status = await ctx.api.request(`/v1/media/${asset.id}/status`); if (!current()) return;
            const received = new Set<number>(status.received);
            const missing = Array.from({ length: status.totalChunks }, (_, index) => index).filter(index => !received.has(index));
            if (!status.ready) for (let start = 0; start < missing.length; start += 2) {
                if (!current() || !navigator.onLine) return;
                const results = await Promise.allSettled(missing.slice(start, start + 2).map(async index => {
                    const base64 = await ctx.repo.meta<string>(key(asset.id, index)); if (!base64) throw Error('本機附件區塊不完整，請重新選擇原始檔案。');
                    if (!current()) return;
                    await ctx.api.request(`/v1/media/${asset.id}/chunk`, 'POST', { index, base64, sha256: bytesToHex(sha256(unb64(base64))) });
                    received.add(index);
                }));
                const failed = results.find((result): result is PromiseRejectedResult => result.status === 'rejected');
                if (failed) throw failed.reason;
                if (!current()) return;
                await ctx.repo.meta(key(asset.id, 'state'), { ...state, status: 'uploading', uploadedChunks: received.size });
            }
            if (!current()) return;
            if (!status.ready) {
                const completed = await ctx.api.request(`/v1/media/${asset.id}/complete`, 'POST', {});
                if (!completed.ready) throw Error('附件尚未完成上傳。');
            }
            if (!current()) return;
            await ctx.repo.meta(key(asset.id, 'state'), { ...state, status: 'uploaded', errorStatus: 0, retryable: true, uploadedAt: new Date().toISOString() });
        } catch (error: any) {
            if (!current()) return;
            if (error.code === 'MEDIA_REMOVED' || (await ctx.repo.meta<any>(key(asset.id, 'state')))?.status === 'removed') return;
            await ctx.repo.meta(key(asset.id, 'state'), { ...state, status: 'failed', error: error.message, errorStatus: error.status || 0, retryable: !error.status || error.status >= 500 || [408, 409, 425, 429].includes(error.status), lastAttempt: new Date().toISOString() });
            return;
        }
        await releaseUploadedVideo(ctx, asset, current);
    };
    for (const asset of assets) {
        if (!current() || !navigator.onLine) break;
        const existing = running.get(asset.id);
        if (existing) await existing;
        else {
            const promise = upload(asset).finally(() => running!.delete(asset.id));
            running.set(asset.id, promise); await promise;
        }
    }
    return mediaSyncState(ctx.repo, selected || rows ? assets : undefined);
}
export async function mediaSyncState(repo:UIContext['repo'], rows?:readonly RecordRow[]):Promise<MediaSyncState> {
    if (!rows && repo.readScopedView) return (await repo.readScopedView([], { allMedia: true })).attachments;
    const result:MediaSyncState={pending:0,failed:0,auth:false,retryable:true};
    const assets=(rows||await repo.list('media_assets')).filter(row=>row.kind==='media_assets'&&!row.deletedAt);
    for(let start=0;start<assets.length;start+=32){
        const states=await Promise.all(assets.slice(start,start+32).map(asset=>repo.meta<any>(key(asset.id,'state'))));
        for(const state of states){if(!state||['uploaded','removed'].includes(state.status))continue;result.pending++;
            if(state.status==='failed'){result.failed++;result.auth ||= state.errorStatus===401;if(state.retryable===false)result.retryable=false;}}
    }
    return result;
}
export async function localMediaBlob(ctx: Pick<UIContext, 'repo'>, asset: RecordRow): Promise<Blob | null> {
    const state = await ctx.repo.meta<any>(key(asset.id, 'state')); if (!state || state.status === 'removed' || !state.chunks) return null;
    // OPFS-backed File avoids retaining a large video's decoded base64 chunks in JS memory.
    if (asset.data.byteLength > 16 * 1024 ** 2 && navigator.storage?.getDirectory) {
        const root=await navigator.storage.getDirectory(),directory=await (await root.getDirectoryHandle('atlas-media',{create:true})).getDirectoryHandle(asset.userId,{create:true});
        const handle=await directory.getFileHandle(asset.id,{create:true});
        const existing=await handle.getFile(); if(existing.size===asset.data.byteLength)return existing;
        const output=await (handle as any).createWritable();
        try { for(let index=0;index<state.chunks;index++){const value=await ctx.repo.meta<string>(key(asset.id,index));if(!value){await output.abort();return null;}await output.write(unb64(value));} await output.close(); }
        catch(error){await output.abort().catch(()=>{});throw error;}
        return handle.getFile();
    }
    if(asset.data.byteLength > 32 * 1024 ** 2) return null;
    const chunks: BlobPart[] = [];
    for (let index = 0; index < state.chunks; index++) { const value = await ctx.repo.meta<string>(key(asset.id, index)); if (!value) return null; chunks.push(new Blob([unb64(value) as BlobPart])); }
    return new Blob(chunks, { type: asset.data.mimeType });
}
/** A saved trim replaces only its target; recordings referenced elsewhere keep their original. */
export async function replaceVideoSource(ctx: UIContext, source: RecordRow, created: RecordRow, target?: { kind: Kind; id: string }, sourceWasNew = false) {
    if (!target && !sourceWasNew || source.id === created.id) return;
    const rows = await ctx.repo.list();
    const links = rows.filter(row => row.kind === 'media_links' && row.data.mediaId === source.id && target && row.data.targetKind === target.kind && row.data.targetId === target.id);
    const targetRow = target && rows.find(row => row.kind === target.kind && row.id === target.id);
    const updatedTarget: RecordRow['data'] | undefined = targetRow?.data.attachmentIds?.includes(source.id)
        ? { ...targetRow.data, attachmentIds: [...new Set(targetRow.data.attachmentIds.map((mediaId: string) => mediaId === source.id ? created.id : mediaId))] }
        : undefined;
    const removedLinks = new Set(links.map(row => row.id));
    const stillReferenced = rows.some(row => {
        if (row.id === source.id || removedLinks.has(row.id)) return false;
        const data = row === targetRow && updatedTarget ? updatedTarget : row.data;
        return data.mediaId === source.id || data.attachmentIds?.includes(source.id) ||
            [...(data.sourceRefs || []), ...(data.provenance?.sourceRefs || [])].some(ref => ref.kind === 'media_assets' && ref.id === source.id);
    });
    const entries: { kind: Kind; data: any; entityId: string; remove?: boolean }[] = links.map(row => ({ kind: 'media_links', data: {}, entityId: row.id, remove: true }));
    if (targetRow && updatedTarget) entries.push({ kind: targetRow.kind, data: updatedTarget, entityId: targetRow.id });
    if (!stillReferenced) entries.push({ kind: 'media_assets', data: {}, entityId: source.id, remove: true });
    if (!entries.length) return;
    if (ctx.writeBatch) await ctx.writeBatch(entries);
    else for (const entry of entries) await ctx.write(entry.kind, entry.data, entry.entityId, entry.remove);
    if (!stillReferenced) await clearMediaPreview(source.userId, source.id);
}

export async function removeLocalMedia(ctx: Pick<UIContext, 'repo'>, asset: RecordRow) {
    const state = await ctx.repo.meta<any>(key(asset.id, 'state'));
    for (let index = 0; index < (state?.chunks || 0); index++) await ctx.repo.meta(key(asset.id, index), null);
    await ctx.repo.meta(key(asset.id, 'state'), { status: 'removed' });
    await clearMediaPreview(asset.userId,asset.id);
}

export async function clearMediaPreview(owner: string, mediaId?: string) {
    if(!navigator.storage?.getDirectory)return;
    try{const root=await navigator.storage.getDirectory(),directory=await root.getDirectoryHandle('atlas-media');if(mediaId){const owned=await directory.getDirectoryHandle(owner);await owned.removeEntry(mediaId);}else await directory.removeEntry(owner,{recursive:true});}catch(error:any){if(error.name!=='NotFoundError')throw error;}
}
export async function mediaThumbnail(ctx: Pick<UIContext,'repo'|'api'>,asset:RecordRow):Promise<string|null>{
    if(asset.data.mediaType!=='image')return null;
    const prior=await ctx.repo.meta<string>(key(asset.id,'thumbnail'));if(prior)return prior;
    let blob:Blob|null=null;
    if(asset.data.byteLength<=25*1024*1024)blob=await localMediaBlob(ctx,asset);
    if(blob&&typeof createImageBitmap==='function'){
        let bitmap:ImageBitmap|undefined;
        try{bitmap=await createImageBitmap(blob,{resizeWidth:384,resizeQuality:'medium'});const canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;canvas.getContext('2d')!.drawImage(bitmap,0,0);const preview=canvas.toDataURL('image/webp',.75);await ctx.repo.meta(key(asset.id,'thumbnail'),preview);return preview;}finally{bitmap?.close();}
    }
    if(navigator.onLine){const result=await ctx.api.request(`/v1/media/${asset.id}/thumbnail`),preview=`data:${result.mimeType};base64,${result.base64}`;await ctx.repo.meta(key(asset.id,'thumbnail'),preview);return preview;}
    return null;
}

export async function pruneMediaPreviews(owner:string,liveIds:Set<string>) {
    if(!navigator.storage?.getDirectory)return;
    try {const root=await navigator.storage.getDirectory(),directory=await (await root.getDirectoryHandle('atlas-media')).getDirectoryHandle(owner);
        for await(const [name,entry] of (directory as any).entries())if(entry.kind==='file'&&!liveIds.has(name))await directory.removeEntry(name);
    } catch(error:any){if(error.name!=='NotFoundError')throw error;}
}
