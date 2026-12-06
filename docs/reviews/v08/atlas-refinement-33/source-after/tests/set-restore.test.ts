import test from 'node:test';
import assert from 'node:assert/strict';
import 'fake-indexeddb/auto';
import { setup, training } from './helpers.ts';
import { IndexedRepository } from '../packages/storage/repository.ts';
import { id } from '../packages/domain/types.ts';
import type { Operation } from '../packages/domain/types.ts';

const note = '第 1 組：保留原文。\nCafé résumé — contrôlé ✅\n次回：同じ可動域。';

test('set delete and explicit restore use the existing outbox, survive sync, and retain native identity and all data', async () => {
    const f = await setup();
    const repo = await IndexedRepository.open(f.u, f.device);
    try {
        const fixture = await training(f);
        const original = await f.put('sets', { ...fixture.set.data, note, tempo: '3-1-2', pauseSeconds: 1, restSeconds: 90, techniqueNote: '肩をすくめない' }, fixture.set.id, fixture.set.revision);
        const snapshot = await f.app.domain.snapshot(f.u, f.device);
        await repo.snapshot(snapshot.records, snapshot.cursor);
        const deleted = await repo.write('sets', {}, original.id, true, original.revision);
        assert(deleted.deletedAt);
        assert.deepEqual(deleted.data, original.data);
        const restored = await repo.restoreSet(original.id, deleted.data, deleted.revision);
        assert.equal(restored.id, original.id);
        assert.equal(restored.createdAt, original.createdAt);
        assert.equal(restored.deletedAt, null);
        assert.deepEqual(restored.data, original.data);
        const operations = (await repo.pending()).map(({ order: _order, ...operation }) => operation);
        assert.deepEqual(operations.map(operation => operation.action), ['delete', 'restore']);
        assert.equal(operations[1].entityId, original.id);
        assert.equal(operations[1].baseRevision, deleted.revision);
        const response = await f.api('/v1/sync/push', 'POST', { cursor: snapshot.cursor, operations });
        assert.equal(response.status, 200, JSON.stringify(response.body));
        assert.deepEqual(response.body.receipts.map((receipt: any) => receipt.status), ['applied', 'applied']);
        await repo.acknowledge(response.body.receipts);
        assert.deepEqual(await repo.pending(), []);
        const fresh = await f.app.domain.snapshot(f.u, id());
        const received = fresh.records.find(row => row.kind === 'sets' && row.id === original.id)!;
        assert.equal(received.deletedAt, null);
        assert.equal(received.createdAt, original.createdAt);
        assert.deepEqual(received.data, original.data);
        assert.equal(received.data.sessionId, fixture.session.id);
        assert.equal(received.data.blockId, fixture.block.id);
        assert.equal(received.data.exerciseId, fixture.ex.id);
        const replay = await f.api('/v1/sync/push', 'POST', { cursor: snapshot.cursor, operations });
        assert.deepEqual(replay.body.receipts, response.body.receipts);
        assert.equal((await f.rows('sets')).length, 1);

        const remove: Operation = { opId: id(), deviceId: f.device, schemaVersion: 1, kind: 'sets', entityId: original.id, baseRevision: received.revision, action: 'delete', data: {} };
        const removal = await f.app.domain.mutate(f.u, remove);
        const ordinaryPut = await f.api('/v1/records/sets', 'POST', { ...remove, opId: id(), baseRevision: removal.row!.revision, action: 'put', data: original.data });
        assert.equal(ordinaryPut.body.status, 'conflict');
        assert.equal(ordinaryPut.body.reason, 'delete-vs-update');
        assert((await f.row('sets', original.id))!.deletedAt);
        const explicit = await f.api('/v1/records/sets', 'POST', { ...remove, opId: id(), baseRevision: removal.row!.revision, action: 'restore', data: original.data });
        assert.equal(explicit.body.status, 'applied');
        assert.deepEqual(explicit.body.row.data, original.data);
    } finally { repo.close(); await f.db.close(); }
});

test('failed set restore keeps the existing tombstone and outbox; retry restores the same row', async () => {
    const f = await setup();
    const repo = await IndexedRepository.open(f.u, f.device);
    const originalPut = IDBObjectStore.prototype.put;
    try {
        const fixture = await training(f);
        const snapshot = await f.app.domain.snapshot(f.u, f.device);
        await repo.snapshot(snapshot.records, snapshot.cursor);
        const deleted = await repo.write('sets', {}, fixture.set.id, true);
        const pending = await repo.pending();
        let rejected = false;
        IDBObjectStore.prototype.put = function (value: any, key?: IDBValidKey) {
            if (!rejected && this.name === 'records' && value?.kind === 'sets' && value.id === deleted.id && value.deletedAt === null) {
                rejected = true;
                throw new DOMException('Synthetic write failure', 'QuotaExceededError');
            }
            return originalPut.call(this, value, key!);
        };
        await assert.rejects(() => repo.restoreSet(deleted.id, deleted.data, deleted.revision), { name: 'QuotaExceededError' });
        assert(rejected);
        assert.deepEqual(await repo.get('sets', deleted.id), deleted);
        assert.deepEqual(await repo.pending(), pending);
        IDBObjectStore.prototype.put = originalPut;
        const restored = await repo.restoreSet(deleted.id, deleted.data, deleted.revision);
        assert.equal(restored.id, fixture.set.id);
        assert.equal(restored.deletedAt, null);
        assert.deepEqual(restored.data, fixture.set.data);
        await assert.rejects(() => repo.restoreSet(restored.id, deleted.data, deleted.revision), { code: 'MEMORY_CHANGED' });
    } finally { IDBObjectStore.prototype.put = originalPut; repo.close(); await f.db.close(); }
});
