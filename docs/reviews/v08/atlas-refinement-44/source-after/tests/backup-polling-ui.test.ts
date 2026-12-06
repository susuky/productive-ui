import test from 'node:test';
import assert from 'node:assert/strict';
import { loadUi } from './fixtures/load-ui.ts';
import { hook, nodes, ready } from './fixtures/set-logger.ts';

test('a queued backup becoming ready preserves an active download; leaving the component aborts it', async () => {
    const originals = new Map(['window', 'document', 'navigator', 'fetch'].map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
    let h: ReturnType<typeof hook> | undefined;
    let release!: (response: Response) => void;
    let downloadSignal: AbortSignal | undefined;
    const response = new Promise<Response>(resolve => { release = resolve; });
    const windowFixture = new EventTarget();
    const queued = { id: 'queued', status: 'queued', createdAt: '2026-12-06T10:00:00Z' };
    const saved = { id: 'saved', status: 'ready', createdAt: '2026-12-06T09:00:00Z' };
    let backups = [queued, saved];
    try {
        for (const [key, value] of Object.entries({
            window: windowFixture,
            document: { visibilityState: 'visible', documentElement: { lang: 'zh-Hant' } },
            navigator: { onLine: true },
            fetch: async (_url: string, options: RequestInit) => { downloadSignal = options.signal as AbortSignal; return response; },
        })) Object.defineProperty(globalThis, key, { configurable: true, value });
        const { BackupBundles } = await loadUi("export { BackupBundles } from './apps/web/src/components/BackupBundles.tsx';");
        const ctx: any = {
            user: { id: 'owner' }, repo: {}, privacyGeneration: 0,
            api: { accountId: 'owner', token: 'fixture', base: 'http://fixture',
                request: async (path: string) => path === '/v1/backups' ? { backups } : null },
        };
        h = hook(BackupBundles, { ctx });
        await ready(h);
        nodes(h.render()).find(node => node.props.children === '下載').props.onClick();
        await new Promise<void>(done => setImmediate(done));
        assert(downloadSignal, 'download started');
        assert.equal(downloadSignal.aborted, false);
        backups = [{ ...queued, status: 'ready' }, saved];
        windowFixture.dispatchEvent(new Event('online'));
        await new Promise<void>(done => setImmediate(done));
        h.render();
        assert.equal(downloadSignal.aborted, false, 'queue status must not abort another download');
        h.unmount(); h = undefined;
        assert.equal(downloadSignal.aborted, true, 'unmount still cancels the captured download');
    } finally {
        h?.unmount();
        release(new Response('fixture', { headers: { 'content-type': 'application/octet-stream' } }));
        await new Promise<void>(done => setImmediate(done));
        for (const [key, descriptor] of originals) if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete (globalThis as any)[key];
    }
});
