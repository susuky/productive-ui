import { Capacitor, registerPlugin } from '@capacitor/core';
export interface ApiRequestOptions { signal?: AbortSignal; timeoutMs?: number }

export function apiRequestDeadline(path: string, method: string): number {
    if (/\/v1\/(?:exercises\/cover\/generate|nutrition\/recognize)(?:\?|$)/.test(path)) return 150_000;
    if (/\/v1\/(?:sync\/snapshot|backups|exports|imports)(?:\/|\?|$)/.test(path) || /\/chunks\//.test(path) || /\/v1\/media\/[^/?]+\/chunk(?:\?|$)/.test(path)) return 90_000;
    return method.toUpperCase() === 'GET' || method.toUpperCase() === 'HEAD' ? 20_000 : 35_000;
}

// Push receipts are persisted by operation ID. Retrying the identical payload
// after a lost ACK is safe; an arbitrary POST must not be replayed.
export function apiReplayable(path: string, method: string, body: any): boolean {
    if (['GET', 'HEAD'].includes(method.toUpperCase())) return true;
    return method.toUpperCase() === 'POST' && path === '/v1/sync/push' &&
        Array.isArray(body?.operations) && body.operations.length > 0 &&
        body.operations.every((op: any) => typeof op?.opId === 'string' && op.opId.length > 0) &&
        new Set(body.operations.map((op: any) => op.opId)).size === body.operations.length;
}
export class Api {
    csrf = '';
    token = '';
    base = '';
    accountId = '';
    onAccountDeleted?: (userId: string) => Promise<void>;
    private backupSources = new Map<string, number>();
    private backupEchoes = new Map<string, Set<string>>();
    backupSourceVersion(owner: string) { return this.backupSources.get(owner) || 0; }
    private observeBackupSources(owner: string, path: string, method: string, data: any) {
        if (!owner || path === '/v1/account/status') return;
        const rowKey = (row: any) => row && row.kind + ':' + row.id + ':' + row.revision;
        let echoes = this.backupEchoes.get(owner);
        if (!echoes) { echoes = new Set(); this.backupEchoes.set(owner, echoes); }
        if (path === '/v1/sync/push') {
            for (const receipt of data.receipts || []) if (receipt.status === 'applied' && receipt.row) echoes.add(rowKey(receipt.row));
            return;
        }
        let changed = false;
        if (path.startsWith('/v1/sync/pull?')) {
            changed = (data.changes || []).some((change: any) => !echoes!.has(rowKey(change.row)));
            for (const change of data.changes || []) echoes.delete(rowKey(change.row));
            if (!data.hasMore) echoes.clear();
        } else if (path.startsWith('/v1/sync/snapshot')) changed = true;
        else if (!['GET', 'HEAD'].includes(method.toUpperCase()) && !path.startsWith('/v1/sync/') && !path.startsWith('/v1/auth/')) {
            if (path.startsWith('/v1/backups') && !path.includes('/restore')) return;
            if (path.startsWith('/v1/exports') && !path.includes('/restore')) return;
            if (path.startsWith('/v1/imports') && !path.endsWith('/commit')) return;
            if (path.startsWith('/v1/media/') && !path.endsWith('/complete')) return;
            changed = true;
        }
        if (changed) this.backupSources.set(owner, this.backupSourceVersion(owner) + 1);
    }

    private async failure(response: Response, data: any, owner: string, current = () => true): Promise<never> {
        data = data && typeof data === 'object' ? data : {};
        const error: any = new Error(data.message || data.error || '請求失敗');
        error.status = response.status; error.code = data.error; error.userId = data.userId;
        if (response.status === 410 && data.error === 'ACCOUNT_DELETED' && owner && owner === this.accountId && (!data.userId || data.userId === owner) && current()) await this.onAccountDeleted?.(owner);
        throw error;
    }
    async request(path: string, method = 'GET', body?: any, options: ApiRequestOptions = {}) {
        const owner = this.accountId, token = this.token, csrf = this.csrf, base = this.base;
        const timeoutMs = options.timeoutMs ?? apiRequestDeadline(path, method);
        if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 300_000) throw Error('Invalid API timeout');
        const payload = body === undefined ? undefined : JSON.stringify(body);
        const replayable = apiReplayable(path, method, payload === undefined ? undefined : JSON.parse(payload));
        const headers = { ...(owner ? { 'x-atlas-account': owner } : {}), ...(payload === undefined ? {} : { 'content-type': 'application/json' }),
            ...(csrf ? { 'x-csrf-token': csrf } : {}), ...(token ? { authorization: 'Bearer ' + token } : {}) };
        const send = async () => {
            const controller = new AbortController();
            const cancel = () => controller.abort(options.signal?.reason);
            if (options.signal?.aborted) cancel();
            else options.signal?.addEventListener('abort', cancel, { once: true });
            let timedOut = false;
            const timer = setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs);
            try {
                const r = await fetch(base + path, { method, signal: controller.signal, credentials: 'include', headers, ...(payload === undefined ? {} : { body: payload }) });
                let data: any;
                try { data = await r.json(); }
                catch (cause) {
                    if (controller.signal.aborted) throw cause;
                    data = { message: '暫時無法讀取回應，請稍後重試。' };
                    if (r.ok) throw new Error(data.message);
                }
                if (!r.ok) return await this.failure(r, data, owner);
                if (owner === this.accountId) this.observeBackupSources(owner, path, method, data);
                return data;
            } catch (error) {
                if (timedOut && !options.signal?.aborted) throw Object.assign(Error('連線逾時，請稍後重試。'), { code: 'API_TIMEOUT', status: 408, retryable: true });
                throw error;
            } finally {
                clearTimeout(timer);
                options.signal?.removeEventListener('abort', cancel);
            }
        };
        try { return await send(); }
        catch (error: any) {
            if (options.signal?.aborted || owner !== this.accountId || token !== this.token || csrf !== this.csrf || base !== this.base || !replayable ||
                error.code !== 'API_TIMEOUT' && !(error instanceof TypeError)) throw error;
        }
        return send();
    }
    async file(path: string, current: () => boolean): Promise<Blob | null> {
        const owner = this.accountId, active = () => !!owner && owner === this.accountId && current();
        if (!active()) return null;
        const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 120_000);
        let response: Response;
        try {
            response = await fetch(this.base + path, { signal: controller.signal, credentials: 'include', headers: { 'x-atlas-account': owner, ...(this.token ? { authorization: 'Bearer ' + this.token } : {}) } });
        } catch (error) { clearTimeout(timer); throw error; }
        if (!active()) { clearTimeout(timer); await response.body?.cancel().catch(() => {}); return null; }
        if (!response.ok) {
            const data = await response.json().catch(() => ({ message: '暫時無法下載備份，請重試。' }));
            clearTimeout(timer);
            if (!active()) return null;
            return this.failure(response, data, owner, active);
        }
        if (response.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') { clearTimeout(timer); throw Error('暫時無法下載備份，請重試。'); }
        let blob: Blob;
        try { blob = await response.blob(); } catch (cause) { throw new Error('暫時無法下載備份，請重試。', { cause }); }
        finally { clearTimeout(timer); }
        return active() ? blob : null;
    }
    async download(path: string, name: string, current: () => boolean): Promise<boolean> {
        const owner = this.accountId, active = () => !!owner && owner === this.accountId && current();
        const blob = await this.file(path, active);
        if (!blob || !active()) return false;
        const bridge = nativeBridge();
        if (bridge) {
            const text = await blob.text();
            if (!active()) return false;
            const result = await bridge.shareTextFile({ name, text, mime: 'application/json' });
            return !result?.cancelled && active();
        }
        const url = URL.createObjectURL(blob), anchor = document.createElement('a');
        try { anchor.href = url; anchor.download = name; anchor.click(); }
        finally { setTimeout(() => URL.revokeObjectURL(url), 2000); }
        return true;
    }
}
export async function globalMeta(key: string, value?: any) { const native = nativeBridge(); if (native)
    return (await native.deviceMeta({ key, ...(value === undefined ? {} : { value }) })).result; return new Promise<any>((resolve, reject) => { const open = indexedDB.open('atlas-device', 1); open.onupgradeneeded = () => open.result.createObjectStore('meta'); open.onerror = () => reject(open.error); open.onsuccess = () => { const db = open.result; const tx = db.transaction('meta', value === undefined ? 'readonly' : 'readwrite'); const req = value === undefined ? tx.objectStore('meta').get(key) : tx.objectStore('meta').put(value, key); let result: any; req.onsuccess = () => result = req.result; tx.oncomplete = () => { db.close(); resolve(value === undefined ? result : value); }; tx.onerror = () => { db.close(); reject(tx.error); }; }; }); }
export async function clearAccountMetadata(userId: string) {
    // Native purge performs this comparison under its account lifecycle lock.
    if (nativeBridge()) return;
    return new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('atlas-device', 1); open.onupgradeneeded = () => open.result.createObjectStore('meta'); open.onerror = () => reject(open.error);
        open.onsuccess = () => { const db = open.result, tx = db.transaction('meta', 'readwrite'), store = tx.objectStore('meta'), read = store.get('lastUser');
            read.onsuccess = () => { if (read.result?.id === userId) store.delete('lastUser'); store.delete('accountCleanupToken:' + userId); };
            tx.oncomplete = () => { db.close(); resolve(); }; tx.onerror = () => { db.close(); reject(tx.error); };
        };
    });
}
export async function downloadText(text: string, name: string, mime = 'text/plain') { if (nativeBridge()) {
    await nativeBridge().shareTextFile({ name, text, mime });
    return;
} const blob = new Blob([text], { type: mime }); const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); }
export function downloadJSON(data: any, name: string) { return downloadText(JSON.stringify(data, null, 2), name, 'application/json'); }
export const formData = (form: HTMLFormElement) => Object.fromEntries(new FormData(form));
export const numberOrNull = (v: any) => v === '' || v == null ? null : Number(v);
let native: any;
export function nativeBridge(): any { if (!Capacitor.isNativePlatform())
    return undefined; return native || (native = registerPlugin('AtlasNative')); }
export const fmt = (v: any, unit = '') => v == null ? '—' : `${typeof v === 'number' ? Number(v.toFixed(2)) : v}${unit ? ' ' + unit : ''}`;
export function dayMove(date: string, n: number) { const d = new Date(date + 'T12:00:00'); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
export function monday(date: string) { const d = new Date(date + 'T12:00:00'); return dayMove(date, -((d.getDay() + 6) % 7)); }
