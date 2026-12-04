import test from 'node:test';
import assert from 'node:assert/strict';
import { SyncClient } from '../packages/sync/client.ts';
import { IndexedRepository, NativeRepository } from '../packages/storage/repository.ts';
import type { Repository, Pending } from '../packages/storage/repository.ts';
import type { RecordRow } from '../packages/domain/types.ts';
import { id } from '../packages/domain/types.ts';
import { sign } from '../apps/api/src/security.ts';
import { setup } from './helpers.ts';

function deferred<T>() {
    let resolve!: (value: T) => void;
    const promise = new Promise<T>(done => { resolve = done; });
    return { promise, resolve };
}
function repository(overrides: Partial<Repository> = {}): Repository {
    const metadata = new Map<string, any>([['cursor', 'initial-cursor']]);
    return {
        async list() { return []; }, async get() { return undefined; },
        async write() { throw Error('Unused fixture method'); },
        async restoreMemory() { throw Error('Unused fixture method'); },
        async pending() { return []; }, async acknowledge() {}, async apply() {}, async snapshot() {},
        async meta<T>(key: string, value?: T) {
            if (value !== undefined) metadata.set(key, value);
            return metadata.get(key);
        },
        async conflicts() { return []; }, async resolveLocal() {}, async purgeAccount() {}, close() {}, ...overrides
    };
}
const operation = (): Pending => ({ opId: id(), deviceId: id(), schemaVersion: 1, kind: 'sessions', entityId: id(), baseRevision: 0, action: 'put', data: { date: '2026-10-15', status: 'active' }, order: 1 });

test('Stopping sync while reading the old outbox prevents an upload after account switch', async () => {
    const pending = deferred<Pending[]>();
    let requests = 0, changes = 0;
    const statuses: string[] = [];
    const client = new SyncClient(repository({ pending: () => pending.promise }), { async request() { requests++; } }, () => { changes++; }, v => statuses.push(v));
    const sync = client.sync();
    client.stop();
    pending.resolve([operation()]);
    await sync;
    await client.sync();
    assert.equal(requests, 0);
    assert.equal(changes, 0);
    assert.deepEqual(statuses, ['同步中']);
    assert.equal(client.running, false);
});

test('Stopping after an upload preserves its unacknowledged operation for safe replay', async () => {
    const started = deferred<void>(), response = deferred<any>();
    const op = operation();
    let acknowledgements = 0, changes = 0;
    const repo = repository({ async pending() { return [op]; }, async acknowledge() { acknowledgements++; } });
    const client = new SyncClient(repo, { async request() { started.resolve(); return response.promise; } }, () => { changes++; }, () => {});
    const sync = client.sync();
    await started.promise;
    client.stop();
    response.resolve({ receipts: [{ opId: op.opId, status: 'applied' }] });
    await sync;
    assert.equal(acknowledgements, 0);
    assert.equal(changes, 0);
    assert.deepEqual(await repo.pending(), [op]);
});

test('Stopping after a pull ignores its late response and callbacks', async () => {
    const started = deferred<void>(), response = deferred<any>();
    let applications = 0, changes = 0;
    const statuses: string[] = [];
    const client = new SyncClient(repository({ async apply() { applications++; } }), { async request() { started.resolve(); return response.promise; } }, () => { changes++; }, v => statuses.push(v));
    const sync = client.sync();
    await started.promise;
    client.stop();
    response.resolve({ changes: [], cursor: 'late-cursor', hasMore: false });
    await sync;
    assert.equal(applications, 0);
    assert.equal(changes, 0);
    assert.deepEqual(statuses, ['同步中']);
});

test('Invalid, expired and old-epoch cursors recover through a snapshot while keeping blocked edits', async () => {
    for (const code of ['INVALID_CURSOR', 'CURSOR_EXPIRED', 'SNAPSHOT_REQUIRED']) {
        const op = { ...operation(), blocked: 'existing-conflict' };
        const requests: string[] = [], snapshots: any[] = [], statuses: string[] = [];
        const repo = repository({ async pending() { return [op]; }, async snapshot(records, cursor) { snapshots.push({ records, cursor }); } });
        const client = new SyncClient(repo, { async request(path) {
            requests.push(path);
            if (path.startsWith('/v1/sync/pull')) {
                if (!snapshots.length) throw Object.assign(Error(code), { code, status: 410 });
                return { changes: [], cursor: 'fresh-cursor', hasMore: false };
            }
            return { records: [], cursor: 'fresh-cursor' };
        } }, () => {}, v => statuses.push(v));
        await client.sync();
        assert.deepEqual(requests, ['/v1/sync/pull?cursor=initial-cursor', '/v1/sync/snapshot?paged=1', '/v1/sync/pull?cursor=fresh-cursor', '/v1/sync/status']);
        assert.deepEqual(snapshots, [{ records: [], cursor: 'fresh-cursor' }]);
        assert.deepEqual(await repo.pending(), [op]);
        assert.equal(statuses.at(-1), '有衝突');
    }
});

test('Snapshot pages stage separately and catch up from the first watermark after the final page', async () => {
    const requests: string[] = [], pages: any[] = [], applied: any[] = [];
    const local = operation(); local.blocked = 'conflict';
    const repo = repository({ async meta() { return undefined; }, async pending() { return [local]; }, async snapshot(records, cursor, page) { pages.push({ records, cursor, page }); }, async apply(changes, cursor) { applied.push({ changes, cursor }); } });
    const client = new SyncClient(repo, { async request(path) {
        requests.push(path);
        if (path === '/v1/sync/snapshot?paged=1') return { records: ['first'], cursor: 'watermark', snapshotId: 'snapshot-1', hasMore: true, next: 'next/page' };
        if (path.includes('?page=')) return { records: ['second'], cursor: 'watermark', snapshotId: 'snapshot-1', hasMore: false };
        return { changes: ['between-pages'], cursor: 'latest', hasMore: false };
    } }, () => {}, () => {});
    await client.sync();
    assert.deepEqual(requests, ['/v1/sync/snapshot?paged=1', '/v1/sync/snapshot?page=next%2Fpage', '/v1/sync/pull?cursor=watermark', '/v1/sync/status']);
    assert.deepEqual(pages.map(p => p.page), [{ id: 'snapshot-1', reset: true, complete: false }, { id: 'snapshot-1', reset: false, complete: true }]);
    assert.deepEqual(applied, [{ changes: ['between-pages'], cursor: 'latest' }]);
    assert.deepEqual(await repo.pending(), [local]);
});

test('Interrupted and mismatched snapshots never commit an incomplete page', async () => {
    for (const mode of ['stop', 'mismatch', 'failure']) {
        let calls = 0; const pages: any[] = [];
        const repo = repository({ async meta() { return undefined; }, async snapshot(_records, _cursor, page) { pages.push(page); } });
        const client = new SyncClient(repo, { async request() {
            if (++calls === 1) return { records: [], cursor: 'base', snapshotId: 'one', hasMore: true, next: 'two' };
            if (mode === 'stop') client.stop();
            if (mode === 'failure') throw Error('connection lost');
            return { records: [], cursor: 'base', snapshotId: mode === 'mismatch' ? 'other' : 'one', hasMore: false };
        } }, () => {}, () => {});
        await client.sync();
        assert.deepEqual(pages, [{ id: 'one', reset: true, complete: false }]);
    }
});

test('Snapshot keyset pages include every record, tombstones and cross-page edits through catch-up', async () => {
    const f = await setup();
    try {
        const ids = Array.from({ length: 5 }, (_, i) => '10000000-0000-4000-8000-' + String(i + 1).padStart(12, '0'));
        const rows = [];
        for (const rid of ids) rows.push(await f.put('body_journal', { date: '2026-10-15', note: rid }, rid));
        const first = await f.app.domain.snapshot(f.u, f.device, undefined, 2);
        assert.equal(first.records.length, 2); assert.equal(first.hasMore, true);
        await f.put('body_journal', { date: '2026-10-15', note: 'changed behind boundary' }, ids[0], 1);
        const inserted = await f.put('body_journal', { date: '2026-10-15', note: 'inserted behind boundary' }, '00000000-0000-4000-8000-000000000001');
        const deleted = await f.app.domain.mutate(f.u, { ...operation(), opId: id(), deviceId: f.device, entityId: ids[4], kind: 'body_journal', baseRevision: 1, action: 'delete', data: {} });
        assert.equal(deleted.status, 'applied');
        const found = [...first.records]; let page = first;
        while (page.hasMore) { page = await f.app.domain.snapshot(f.u, f.device, page.next!); assert.ok(page.records.length <= 2); assert.equal(page.cursor, first.cursor); found.push(...page.records); }
        assert.deepEqual(found.map(r => r.id), ids);
        assert.ok(found.find(r => r.id === ids[4])?.deletedAt);
        const caught = await f.app.domain.pull(f.u, f.device, first.cursor);
        assert.deepEqual(caught.changes.map(c => c.row.id), [ids[0], inserted.id, ids[4]]);
        await assert.rejects(() => f.app.domain.snapshot(f.u, id(), first.next!), { code: 'CURSOR_OWNER' });
        const other = await f.app.auth.developer('unit-dev-secret', 'Other snapshot account', id());
        await assert.rejects(() => f.app.domain.snapshot(other.user.id, f.device, first.next!), { code: 'CURSOR_OWNER' });
        await assert.rejects(() => f.app.domain.snapshot(f.u, f.device, 'damaged'), { code: 'INVALID_CURSOR' });
        const expired = sign({ u: f.u, d: f.device, seq: 0, epoch: 1, kind: 0, after: '', snapshotId: id(), limit: 2, exp: Date.now() - 1 }, 'unit-cursor-secret');
        await assert.rejects(() => f.app.domain.snapshot(f.u, f.device, expired), { code: 'INVALID_CURSOR' });
        for (const limit of [0, 501, 1.5, NaN]) await assert.rejects(() => f.app.domain.snapshot(f.u, f.device, undefined, limit), { code: 'INVALID_PAGE_SIZE' });
        const empty = await f.app.domain.snapshot(other.user.id, id());
        assert.deepEqual(empty.records, []); assert.equal(empty.hasMore, false); assert.equal(empty.next, null);
    } finally { await f.db.close(); }
});

test('HTTP snapshot negotiates pagination and rejects a truncated response for legacy clients', async () => {
    const f = await setup();
    try {
        const request = (query: Record<string, string>) => f.app.dispatch({ path: '/v1/sync/snapshot', method: 'GET', headers: { authorization: 'Bearer ' + f.auth.token }, query, body: {}, raw: '' });
        const small = await request({});
        assert.equal(small.status, 200); assert.equal(small.body.hasMore, false);
        await f.db.query(`WITH RECURSIVE n(x) AS (VALUES(1) UNION ALL SELECT x+1 FROM n WHERE x<501)
            INSERT INTO data_body_journal(id,user_id,revision,data,created_at,updated_at)
            SELECT '10000000-0000-4000-8000-' || printf('%012d',x),$1,1,$2,$3,$3 FROM n`, [f.u, JSON.stringify({ date: '2026-10-15' }), '2026-10-15T00:00:00Z']);
        const legacy = await request({});
        assert.equal(legacy.status, 409); assert.equal(legacy.body.error, 'CLIENT_UPGRADE_REQUIRED'); assert.equal(legacy.body.records, undefined);
        const first = await request({ paged: '1' });
        assert.equal(first.status, 200); assert.equal(first.body.records.length, 500); assert.equal(first.body.hasMore, true);
        const last = await request({ page: first.body.next });
        assert.equal(last.status, 200); assert.equal(last.body.records.length, 1); assert.equal(last.body.hasMore, false); assert.equal(last.body.cursor, first.body.cursor);
    } finally { await f.db.close(); }
});

test('Snapshot paging crosses the former 100000-per-kind limit without duplicates', async () => {
    const f = await setup();
    try {
        await f.db.query(`WITH RECURSIVE n(x) AS (VALUES(1) UNION ALL SELECT x+1 FROM n WHERE x<100003)
            INSERT INTO data_body_journal(id,user_id,revision,data,created_at,updated_at)
            SELECT '10000000-0000-4000-8000-' || printf('%012d',x),$1,1,$2,$3,$3 FROM n`, [f.u, JSON.stringify({ date: '2026-10-15', note: 'snapshot scale fixture' }), '2026-10-15T00:00:00Z']);
        const seen = new Set<string>(); let next: string | undefined, pages = 0;
        do {
            const page = await f.app.domain.snapshot(f.u, f.device, next);
            assert.ok(page.records.length <= 500);
            for (const row of page.records) { assert.equal(seen.has(row.id), false); seen.add(row.id); }
            pages++; next = page.next || undefined;
        } while (next);
        assert.equal(pages, 201); assert.equal(seen.size, 100003);
    } finally { await f.db.close(); }
});

test('Authentication failures require login without fetching an unauthenticated snapshot', async () => {
    const requests: string[] = [], statuses: string[] = [];
    let purges = 0;
    const client = new SyncClient(repository({ async purgeAccount() { purges++; } }), { async request(path) { requests.push(path); throw Object.assign(Error('Expired session'), { status: 401, code: 'UNAUTHENTICATED' }); } }, () => {}, v => statuses.push(v));
    await client.sync();
    assert.equal(requests.length, 1);
    assert.equal(statuses.at(-1), '需重新登入');
    assert.equal(purges, 0);
});

test('A stale push snapshots first and replays the same pending IDs using the fresh epoch cursor', async () => {
    const op = operation(), blocked = { ...operation(), blocked: 'keep-conflict' };
    let pending = [op, blocked], cursor = 'old-epoch';
    const uploads: any[] = [], order: string[] = [], statuses: string[] = [];
    const repo = repository({
        async meta<T>(key: string) { return (key === 'cursor' ? cursor : undefined) as T; },
        async pending() { return pending; },
        async snapshot(_rows, value) { order.push('snapshot-commit'); cursor = value; assert.deepEqual(pending, [op, blocked]); },
        async acknowledge(receipts) { assert.equal(receipts[0].opId, op.opId); pending = [blocked]; },
    });
    const client = new SyncClient(repo, { async request(path, _method, body) {
        if (path === '/v1/sync/push') {
            uploads.push(body); order.push('push');
            if (uploads.length === 1) throw Object.assign(Error('stale'), { code: 'SNAPSHOT_REQUIRED', status: 410 });
            return { receipts: [{ opId: op.opId, status: 'applied' }] };
        }
        if (path.startsWith('/v1/sync/snapshot')) { order.push('snapshot'); return { records: [], cursor: 'new-epoch', snapshotId: id(), hasMore: false }; }
        assert.equal(path, '/v1/sync/pull?cursor=new-epoch');
        return { changes: [], cursor: 'new-epoch', hasMore: false };
    } }, () => {}, status => statuses.push(status));
    await client.sync();
    assert.deepEqual(order, ['push', 'snapshot', 'snapshot-commit', 'push']);
    assert.deepEqual(uploads.map(value => value.cursor), ['old-epoch', 'new-epoch']);
    assert.deepEqual(uploads[0].operations, uploads[1].operations);
    assert.equal(statuses.at(-1), '有衝突');
});

test('A verified account-deleted response purges cached records and pending edits and stops future sync', async () => {
    let requests = 0, purges = 0, changes = 0;
    const statuses: string[] = [];
    const client = new SyncClient(repository({ async pending() { return [operation()]; }, async purgeAccount() { purges++; } }), { async request() {
        requests++; throw Object.assign(Error('deleted'), { code: 'ACCOUNT_DELETED', status: 410 });
    } }, () => { changes++; }, status => statuses.push(status));
    await client.sync(); await client.sync();
    assert.equal(requests, 1); assert.equal(purges, 1); assert.equal(changes, 1);
    assert.equal(client.stopped, true); assert.equal(statuses.at(-1), '帳號已刪除');
});

test('The pull safety limit keeps pending status when more pages remain', async () => {
    let pages = 0;
    let report: any;
    const statuses: string[] = [];
    const client = new SyncClient(repository(), { async request(path, _method, body) { if (path === '/v1/sync/status') { report = body; return {}; } pages++; return { changes: [], cursor: String(pages), hasMore: true }; } }, () => {}, v => statuses.push(v));
    await client.sync();
    assert.equal(pages, 200);
    assert.equal(report.complete, false); assert.equal(report.cursor, '200');
    assert.equal(statuses.at(-1), '待同步');
});

test('Sync reports only counts and the applied cursor; unavailable diagnostics do not fail core sync or leak a stopped account', async () => {
    const statuses: string[] = [], reports: any[] = [];
    const client = new SyncClient(repository(), { async request(path, _method, body) {
        if (path === '/v1/sync/status') { reports.push(body); throw Object.assign(Error('Fixture unavailable diagnostics'), { status: 503 }); }
        return { changes: [], cursor: 'applied-cursor', hasMore: false };
    } }, () => {}, state => statuses.push(state));
    await client.sync();
    assert.deepEqual(reports, [{ cursor: 'applied-cursor', pending: 0, blocked: 0, conflicts: 0, complete: true }]);
    assert.equal(statuses.at(-1), '已同步');
    const waiting = deferred<any[]>(); let started!: () => void, stoppedReports = 0;
    const began = new Promise<void>(resolve => { started = resolve; });
    const stopped = new SyncClient(repository({ async conflicts() { started(); return waiting.promise; } }), { async request(path) {
        if (path === '/v1/sync/status') { stoppedReports++; return {}; }
        return { changes: [], cursor: 'applied-cursor', hasMore: false };
    } }, () => {}, () => {});
    const sync = stopped.sync(); await began; stopped.stop(); waiting.resolve([]); await sync;
    assert.equal(stoppedReports, 0);
});

test('Repository acknowledgements and conflict resolution reject rows belonging to another account', async () => {
    let bridgeCalls = 0;
    const row: RecordRow = { id: id(), userId: 'other-account', kind: 'sessions', revision: 1, createdAt: '', updatedAt: '', deletedAt: null, data: {} };
    const repos = [new IndexedRepository({} as IDBDatabase, 'current-account', id()), new NativeRepository({ async repository() { bridgeCalls++; return {}; } }, 'current-account', id())];
    for (const repo of repos) {
        for (const status of ['applied', 'conflict', 'rejected'] as const)
            await assert.rejects(() => repo.acknowledge([{ opId: id(), status, row }]), /跨帳號/);
        await assert.rejects(() => repo.resolveLocal(id(), row), /跨帳號/);
    }
    assert.equal(bridgeCalls, 0);
});

test('Server cursor errors are recoverable sync errors and preserve account/device binding', async () => {
    const f = await setup();
    try {
        const data = { u: f.u, d: f.device, seq: 0, epoch: 1 };
        const secret = 'unit-cursor-secret';
        for (const cursor of ['damaged-cursor', sign(null, secret), sign({ ...data, seq: -1 }, secret), sign({ ...data, seq: 0.5 }, secret), sign({ ...data, seq: '0' }, secret)])
            await assert.rejects(() => f.app.domain.pull(f.u, f.device, cursor), { code: 'INVALID_CURSOR', status: 410 });
        await assert.rejects(() => f.app.domain.pull(f.u, f.device, sign({ ...data, exp: Date.now() - 1000 }, secret)), { code: 'CURSOR_EXPIRED', status: 410 });
        await assert.rejects(() => f.app.domain.pull(f.u, f.device, sign({ ...data, epoch: 0 }, secret)), { code: 'SNAPSHOT_REQUIRED', status: 410 });
        await assert.rejects(() => f.app.domain.pull(f.u, id(), sign(data, secret)), { code: 'CURSOR_OWNER', status: 403 });
        const snapshot = await f.app.domain.snapshot(f.u, f.device);
        assert.deepEqual((await f.app.domain.pull(f.u, f.device, snapshot.cursor)).changes, []);
    }
    finally { await f.db.close(); }
});
